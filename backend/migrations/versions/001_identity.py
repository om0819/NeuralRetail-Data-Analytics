"""Workspace tenancy. Run as a trusted migration owner with access to auth."""

from alembic import op

revision = "001_identity"
down_revision = None


def upgrade() -> None:
    op.execute("""
    create role nr_api nologin nobypassrls;
    grant nr_api to current_user;
    create schema nr_private;
    revoke all on schema nr_private from public;
    grant usage on schema public,nr_private to nr_api;

    create table public.profiles(
      id uuid primary key references auth.users on delete cascade,
      full_name text check(length(full_name)<=100), avatar_url text,
      created_at timestamptz not null default now(), updated_at timestamptz not null default now());
    create table public.workspaces(
      id uuid primary key, name text not null check(length(trim(name)) between 1 and 100),
      description text, slug text unique not null,
      business_type text not null check(business_type in ('retail','wholesale','ecommerce','restaurant','distribution','other')),
      owner_id uuid not null references public.profiles, deletion_requested_at timestamptz,
      created_at timestamptz not null default now(), updated_at timestamptz not null default now());
    create table public.workspace_members(
      id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces,
      user_id uuid not null references public.profiles on delete cascade,
      role text not null check(role in ('owner','admin','analyst','viewer')),
      invited_by uuid references public.profiles on delete set null,
      joined_at timestamptz not null default now(), unique(workspace_id,user_id));
    create unique index one_owner on public.workspace_members(workspace_id) where role='owner';
    create index by_user on public.workspace_members(user_id);
    create table public.audit_logs(
      id uuid primary key default gen_random_uuid(), workspace_id uuid references public.workspaces,
      actor_user_id uuid references public.profiles on delete set null, action text not null,
      resource_type text not null, resource_id uuid, metadata jsonb not null default '{}',
      created_at timestamptz not null default now());
    create index workspace_activity on public.audit_logs(workspace_id,created_at desc);

    create function nr_private.uid() returns uuid language sql stable set search_path='' as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    create function nr_private.active_session(sid uuid) returns boolean
    language sql stable security definer set search_path='' as $$
      select exists(select 1 from auth.sessions where id=sid and user_id=nr_private.uid()
        and (not_after is null or not_after>now())) $$;
    create function nr_private.my_role(wid uuid) returns text
    language sql stable security definer set search_path='' as $$
      select m.role from public.workspace_members m join public.workspaces w on w.id=m.workspace_id
      where w.id=wid and w.deletion_requested_at is null and m.user_id=nr_private.uid() $$;
    create function nr_private.find_member(wid uuid, mail text) returns uuid
    language sql stable security definer set search_path='' as $$
      select id from auth.users where lower(email)=lower(mail) and email_confirmed_at is not null
      and deleted_at is null and nr_private.my_role(wid) in ('owner','admin') $$;
    create function nr_private.sync_profile() returns trigger
    language plpgsql security definer set search_path='' as $$
    begin
      insert into public.profiles(id,full_name) values(new.id,left(new.raw_user_meta_data->>'full_name',100))
        on conflict do nothing;
      return new;
    end $$;
    create trigger nr_profile after insert on auth.users for each row execute function nr_private.sync_profile();
    insert into public.profiles(id,full_name) select id,left(raw_user_meta_data->>'full_name',100) from auth.users on conflict do nothing;

    create function nr_private.add_owner() returns trigger
    language plpgsql security definer set search_path='' as $$
    begin
      insert into public.workspace_members(workspace_id,user_id,role) values(new.id,new.owner_id,'owner');
      return new;
    end $$;
    create trigger nr_owner after insert on public.workspaces for each row execute function nr_private.add_owner();
    revoke all on all functions in schema nr_private from public;
    grant execute on function nr_private.uid(), nr_private.active_session(uuid),nr_private.my_role(uuid),
      nr_private.find_member(uuid,text) to nr_api;

    alter table public.profiles enable row level security;
    alter table public.workspaces enable row level security;
    alter table public.workspace_members enable row level security;
    alter table public.audit_logs enable row level security;
    revoke all on public.profiles,public.workspaces,public.workspace_members,public.audit_logs from public;
    grant select,update(full_name,avatar_url,updated_at) on public.profiles to nr_api;
    grant select,insert,update(name,description,business_type,updated_at,deletion_requested_at) on public.workspaces to nr_api;
    grant select,insert,update(role),delete on public.workspace_members to nr_api;
    grant insert on public.audit_logs to nr_api;
    create policy own_profile on public.profiles to nr_api using(id=nr_private.uid()) with check(id=nr_private.uid());
    create policy visible on public.workspaces for select to nr_api using(deletion_requested_at is null and nr_private.my_role(id) is not null);
    create policy creation on public.workspaces for insert to nr_api with check(owner_id=nr_private.uid() and deletion_requested_at is null);
    create policy manage on public.workspaces for update to nr_api using(nr_private.my_role(id) in ('owner','admin'))
      with check(deletion_requested_at is null or owner_id=nr_private.uid());
    create policy membership on public.workspace_members for select to nr_api using(nr_private.my_role(workspace_id) is not null);
    create policy new_member on public.workspace_members for insert to nr_api with check(
      role<>'owner' and invited_by=nr_private.uid() and nr_private.my_role(workspace_id) in ('owner','admin'));
    create policy role_change on public.workspace_members for update to nr_api
      using(role<>'owner' and nr_private.my_role(workspace_id) in ('owner','admin'))
      with check(role<>'owner' and nr_private.my_role(workspace_id) in ('owner','admin'));
    create policy removal on public.workspace_members for delete to nr_api
      using(role<>'owner' and nr_private.my_role(workspace_id) in ('owner','admin'));
    create policy audit on public.audit_logs for insert to nr_api with check(actor_user_id=nr_private.uid()
      and (workspace_id is null or nr_private.my_role(workspace_id) in ('owner','admin')));
    """)


def downgrade() -> None:
    raise RuntimeError(
        "Identity records require a reviewed rollback and retention plan."
    )
