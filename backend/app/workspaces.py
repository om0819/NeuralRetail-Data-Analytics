import re
from typing import Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator

from app.identity import Context

router = APIRouter(prefix="/api/v1")
Business = Literal[
    "retail", "wholesale", "ecommerce", "restaurant", "distribution", "other"
]
MemberRole = Literal["admin", "analyst", "viewer"]


class Payload(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Profile(Payload):
    full_name: str | None = Field(None, max_length=100, min_length=1)
    avatar_url: HttpUrl | None = None

    @field_validator("avatar_url")
    @classmethod
    def secure_image(cls, url):
        if url and (url.scheme != "https" or url.username or url.password):
            raise ValueError("HTTPS image required")
        return url


class Workspace(Payload):
    name: str = Field(min_length=1, max_length=100)
    description: str = Field(default="", max_length=500)
    business_type: Business


class Changes(Payload):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    business_type: Business | None = None


class Role(Payload):
    role: MemberRole


class AddMember(Role):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class Confirm(Payload):
    name: str = Field(min_length=1, max_length=100)


def ok(data):
    return {"success": True, "data": data}


@router.get("/users/me")
def profile(ctx: Context):
    row = (
        ctx.execute("select * from public.profiles where id=:uid", uid=ctx.uid)
        .mappings()
        .one()
    )
    return ok({**row, "email": ctx.email})


@router.patch("/users/me")
def update_profile(body: Profile, ctx: Context):
    ctx.execute(
        """update public.profiles set
        full_name=case when :change_name then :name else full_name end,
        avatar_url=case when :change_image then :image else avatar_url end,
        updated_at=now() where id=:uid""",
        change_name="full_name" in body.model_fields_set,
        change_image="avatar_url" in body.model_fields_set,
        name=body.full_name,
        image=str(body.avatar_url) if body.avatar_url else None,
        uid=ctx.uid,
    )
    ctx.audit("profile.updated", ctx.uid)
    return profile(ctx)


READ = "select w.*,nr_private.my_role(w.id) as role from public.workspaces w"


@router.get("/users/me/workspaces")
@router.get("/workspaces")
def workspaces(ctx: Context):
    return ok(ctx.execute(READ + " order by created_at,id").mappings().all())


def workspace(ctx: Context, wid: UUID, *, write=False, owner=False):
    if write:
        # Serialize membership revocation and settings updates. Visibility is rechecked after the lock.
        ctx.execute(
            "select pg_advisory_xact_lock(hashtextextended(:key,0))", key=str(wid)
        )
    row = ctx.execute(READ + " where w.id=:wid", wid=wid).mappings().first()
    if not row:
        raise HTTPException(404, "Workspace unavailable")
    if (write and row["role"] not in ("admin", "owner")) or (
        owner and row["role"] != "owner"
    ):
        raise HTTPException(403, "Insufficient workspace permissions")
    return row


@router.post("/workspaces", status_code=201)
def create(body: Workspace, ctx: Context):
    wid = uuid4()
    prefix = re.sub("[^a-z0-9]+", "-", body.name.lower()).strip("-") or "workspace"
    ctx.execute(
        """insert into public.workspaces(id,owner_id,slug,name,description,business_type)
        values(:wid,:uid,:slug,:name,:description,:business_type)""",
        wid=wid,
        uid=ctx.uid,
        slug=f"{prefix}-{wid.hex[:10]}",
        **body.model_dump(),
    )
    ctx.audit("workspace.created", wid, wid)
    return ok(workspace(ctx, wid))


@router.get("/workspaces/{wid}")
def detail(wid: UUID, ctx: Context):
    return ok(workspace(ctx, wid))


@router.patch("/workspaces/{wid}")
def update(wid: UUID, body: Changes, ctx: Context):
    workspace(ctx, wid, write=True)
    ctx.execute(
        """update public.workspaces set name=coalesce(:name,name),description=coalesce(:description,description),
        business_type=coalesce(:business_type,business_type),updated_at=now() where id=:wid""",
        wid=wid,
        **body.model_dump(),
    )
    ctx.audit("workspace.updated", wid, wid)
    return detail(wid, ctx)


@router.delete("/workspaces/{wid}", status_code=202)
def request_deletion(wid: UUID, body: Confirm, ctx: Context):
    row = workspace(ctx, wid, write=True, owner=True)
    if row["name"] != body.name:
        raise HTTPException(409, "Enter the current workspace name")
    ctx.audit("workspace.deletion_requested", wid, wid)
    if not ctx.execute(
        "select nr_private.request_deletion(:wid,:confirmation)",
        wid=wid,
        confirmation=body.name,
    ).scalar_one():
        raise HTTPException(409, "Workspace changed")
    return ok({"status": "pending_deletion"})


@router.get("/workspaces/{wid}/members")
def members(wid: UUID, ctx: Context):
    workspace(ctx, wid)
    return ok(
        ctx.execute(
            """select *,nr_private.member_name(workspace_id,id) as full_name from public.workspace_members where workspace_id=:wid order by joined_at""",
            wid=wid,
        )
        .mappings()
        .all()
    )


@router.post("/workspaces/{wid}/members", status_code=201)
def add(wid: UUID, body: AddMember, ctx: Context):
    workspace(ctx, wid, write=True)
    target = ctx.execute(
        "select nr_private.find_member(:wid,:mail)", wid=wid, mail=body.email
    ).scalar_one()
    if not target:
        raise HTTPException(422, "Use an existing verified account")
    row = (
        ctx.execute(
            """insert into public.workspace_members(workspace_id,user_id,role,invited_by)
        values(:wid,:target,:role,:actor) on conflict do nothing returning *""",
            wid=wid,
            target=target,
            role=body.role,
            actor=ctx.uid,
        )
        .mappings()
        .first()
    )
    if not row:
        raise HTTPException(409, "Account already belongs to this workspace")
    ctx.audit("member.added", row["id"], wid)
    return ok(row)


def managed_member(ctx: Context, wid: UUID, mid: UUID):
    workspace(ctx, wid, write=True)
    row = (
        ctx.execute(
            "select * from public.workspace_members where workspace_id=:wid and id=:mid",
            wid=wid,
            mid=mid,
        )
        .mappings()
        .first()
    )
    if not row:
        raise HTTPException(404, "Member unavailable")
    if row["role"] == "owner" or row["user_id"] == ctx.uid:
        raise HTTPException(403, "Cannot modify this membership")


@router.patch("/workspaces/{wid}/members/{mid}")
def change_role(wid: UUID, mid: UUID, body: Role, ctx: Context):
    managed_member(ctx, wid, mid)
    row = (
        ctx.execute(
            """update public.workspace_members set role=:role where workspace_id=:wid and id=:mid returning *""",
            wid=wid,
            mid=mid,
            role=body.role,
        )
        .mappings()
        .one()
    )
    ctx.audit("member.role_updated", mid, wid)
    return ok(row)


@router.delete("/workspaces/{wid}/members/{mid}")
def remove(wid: UUID, mid: UUID, ctx: Context):
    managed_member(ctx, wid, mid)
    ctx.execute(
        "delete from public.workspace_members where workspace_id=:wid and id=:mid",
        wid=wid,
        mid=mid,
    )
    ctx.audit("member.removed", mid, wid)
    return ok({"removed": True})
