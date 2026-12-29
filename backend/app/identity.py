import base64
import json
import os
import time
from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated, Iterator
from uuid import UUID

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import Connection, create_engine, text


@lru_cache
def database():
    return create_engine(
        os.environ["DATABASE_URL"], pool_pre_ping=True, hide_parameters=True
    )


@dataclass
class RequestContext:
    db: Connection
    uid: UUID
    email: str

    def execute(self, sql: str, **params):
        return self.db.execute(text(sql), params)

    def audit(self, action: str, resource: UUID, workspace: UUID | None = None):
        self.execute(
            """insert into public.audit_logs(workspace_id,actor_user_id,action,resource_type,resource_id)
        values(:wid,:uid,:action,:kind,:id)""",
            wid=workspace,
            uid=self.uid,
            action=action,
            kind=action.split(".")[0],
            id=resource,
        )


def verify(token: str) -> tuple[UUID, UUID, str]:
    issuer = os.environ["SUPABASE_AUTH_URL"].rstrip("/")
    try:
        if len(token) > 16384 or token.count(".") != 2:
            raise ValueError
        # Supabase validates the signature against the configured project. Never trust a decoded JWT alone.
        response = httpx.get(
            issuer + "/user",
            headers={
                "apikey": os.environ["SUPABASE_PUBLISHABLE_KEY"],
                "Authorization": "Bearer " + token,
            },
            timeout=6,
        )
        if response.status_code in (401, 403, 400, 422):
            raise ValueError
        response.raise_for_status()
        user = response.json()
        claims = json.loads(base64.urlsafe_b64decode(token.split(".")[1] + "==="))
        if (
            claims["iss"] != issuer
            or claims["aud"] != "authenticated"
            or claims["role"] != "authenticated"
            or claims["exp"] <= time.time()
            or claims["sub"] != user["id"]
            or not user.get("email_confirmed_at")
            or claims.get("is_anonymous")
        ):
            raise ValueError
        return UUID(user["id"]), UUID(claims["session_id"]), user["email"]
    except httpx.HTTPError:
        raise HTTPException(503, "Identity provider unavailable") from None
    except (KeyError, ValueError, TypeError, AttributeError):
        raise HTTPException(401, "Invalid or expired session") from None


def authorize(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))
    ],
) -> Iterator[RequestContext]:
    if not credentials:
        raise HTTPException(401, "Sign in required")
    if not configured():
        raise HTTPException(503, "Identity service is not configured")
    uid, sid, email = verify(credentials.credentials)
    with database().begin() as conn:
        conn.exec_driver_sql("SET LOCAL ROLE nr_api")
        ctx = RequestContext(conn, uid, email)
        ctx.execute(
            "select set_config('request.jwt.claim.sub',:uid,true)", uid=str(uid)
        )
        if not ctx.execute(
            "select nr_private.active_session(:sid)", sid=sid
        ).scalar_one():
            raise HTTPException(401, "Session revoked")
        yield ctx


def configured() -> bool:
    return all(
        os.getenv(k)
        for k in ("SUPABASE_AUTH_URL", "SUPABASE_PUBLISHABLE_KEY", "DATABASE_URL")
    )


Context = Annotated[RequestContext, Depends(authorize, scope="function")]
