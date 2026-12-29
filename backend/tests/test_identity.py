"""Failure cases independent of the local Supabase integration fixture."""

import base64
import json
import time
from uuid import uuid4

import httpx
import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from app.identity import verify
from app.workspaces import AddMember, Profile, Workspace


@pytest.mark.parametrize(
    "field,value",
    [
        ("exp", 0),
        ("iss", "wrong"),
        ("aud", "wrong"),
        ("role", "anon"),
        ("sub", str(uuid4())),
        ("session_id", "invalid"),
        ("is_anonymous", True),
    ],
)
def test_invalid_claims(monkeypatch, field, value):
    uid = str(uuid4())
    claims = {
        "exp": time.time() + 60,
        "iss": "https://test.invalid/auth/v1",
        "aud": "authenticated",
        "sub": uid,
        "session_id": str(uuid4()),
        "role": "authenticated",
    }
    monkeypatch.setenv("SUPABASE_AUTH_URL", claims["iss"])
    monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY", "fixture")
    claims[field] = value

    def user(url, **kwargs):
        return httpx.Response(
            200,
            request=httpx.Request("GET", url),
            json={
                "id": uid,
                "email": "dev@example.com",
                "email_confirmed_at": "confirmed",
            },
        )

    monkeypatch.setattr(httpx, "get", user)
    payload = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode()
    with pytest.raises(HTTPException) as exc:
        verify(f"test.{payload}.fixture")
    assert exc.value.status_code == 401


def test_provider_rejection(monkeypatch):
    monkeypatch.setenv("SUPABASE_AUTH_URL", "https://test.invalid/auth/v1")
    monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY", "fixture")
    monkeypatch.setattr(httpx, "get", lambda *a, **k: httpx.Response(401))
    with pytest.raises(HTTPException) as exc:
        verify("test.rejected.fixture")
    assert exc.value.status_code == 401


@pytest.mark.parametrize(
    "model,values",
    [
        (AddMember, dict(email="dev@example.com", role="owner")),
        (Workspace, dict(name="  ", business_type="other")),
        (Workspace, dict(name="Test", business_type="other", owner_id=str(uuid4()))),
        (Profile, dict(avatar_url="http://example.com/image.png")),
    ],
)
def test_rejected_input(model, values):
    with pytest.raises(ValidationError):
        model.model_validate(values)
