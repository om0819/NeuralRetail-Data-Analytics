"""Scope name lookup to a shared workspace and authorize the deletion transition."""

from alembic import op

revision = "002_members"
down_revision = "001_identity"


def upgrade() -> None:
    op.execute("""
    revoke update(deletion_requested_at) on public.workspaces from nr_api;
    create function nr_private.request_deletion(wid uuid, confirmation text) returns boolean
    language plpgsql security definer set search_path='' as $$
    begin
        update public.workspaces set deletion_requested_at=now(), updated_at=now()
         where id=wid and owner_id=nr_private.uid() and name=confirmation and deletion_requested_at is null
           and nr_private.my_role(wid)='owner';
        return found;
    end $$;
    create function nr_private.member_name(wid uuid, member uuid) returns text
    language sql stable security definer set search_path='' as $$
        select p.full_name from public.profiles p join public.workspace_members m on p.id=m.user_id
        where m.workspace_id=wid and m.id=member and nr_private.my_role(wid) is not null
    $$;
    revoke all on function nr_private.request_deletion(uuid,text),nr_private.member_name(uuid,uuid) from public;
    grant execute on function nr_private.request_deletion(uuid,text),nr_private.member_name(uuid,uuid) to nr_api;
    """)


def downgrade() -> None:
    raise RuntimeError("Review retention requirements before rollback.")
