-- Narrowly scoped SECURITY INVOKER runtime acceptance migration for Supabase project xssiwlwlsyxrwdbninqe.
-- Review-only migration: do NOT apply to production without explicit owner approval.
-- Exposes zero response bodies, headers, Vault secrets, SQL, or user PII.

-- 1. Register 'Module Queue' in existing command_center_resources (operations scope requires integer level = 1).
insert into public.command_center_resources (scope, resource)
values ('operations', 'Module Queue')
on conflict (scope, resource) do nothing;

-- 3. Separately authorized Role 5 aggregate queue freshness snapshots.
create table if not exists public.module_queue_freshness_snapshots (
  id bigint generated always as identity primary key,
  queue_count bigint not null check (queue_count >= 0),
  latest_approved_at timestamptz,
  latest_revision integer,
  producer text not null check (producer = 'linkoteq_record_queue_freshness_snapshot'),
  observed_at timestamptz not null default now()
);

alter table public.module_queue_freshness_snapshots enable row level security;
revoke all on public.module_queue_freshness_snapshots from public, anon, authenticated, service_role;
grant select on public.module_queue_freshness_snapshots to service_role;

-- 4. Automated catalog synchronization observations (canonical, deployed, and Business Agent revisions).
create table if not exists public.catalog_sync_observations (
  id bigint generated always as identity primary key,
  canonical_revision text not null,
  deployed_revision text not null,
  business_agent_revision text not null,
  source_provenance text not null,
  producer text not null,
  observed_at timestamptz not null default now()
);

alter table public.catalog_sync_observations enable row level security;
revoke all on public.catalog_sync_observations from public, anon, authenticated, service_role;
grant select on public.catalog_sync_observations to service_role;

-- 6. SECURITY INVOKER producer: record a verified module_queue_freshness_snapshot from public.gpt10_module_queue.
create or replace function public.linkoteq_record_queue_freshness_snapshot()
returns table (
  queue_count bigint,
  latest_approved_at timestamptz,
  latest_revision integer,
  observed_at timestamptz
)
language sql
security invoker
set search_path = public
as $$
  insert into public.module_queue_freshness_snapshots (queue_count, latest_approved_at, latest_revision, producer)
  select
    count(*)::bigint,
    max(approved_at),
    max(revision)::integer,
    'linkoteq_record_queue_freshness_snapshot'
  from public.gpt10_module_queue
  returning queue_count, latest_approved_at, latest_revision, observed_at;
$$;

revoke all on function public.linkoteq_record_queue_freshness_snapshot() from public, anon, authenticated;
revoke execute on function public.linkoteq_record_queue_freshness_snapshot() from service_role;

-- 8. SECURITY INVOKER Role 4 aggregate queue observation RPC.
create or replace function public.linkoteq_module_queue_aggregate()
returns table (
  queue_count bigint,
  latest_approved_at timestamptz,
  latest_revision integer
)
language sql
security invoker
set search_path = public
as $$
  select
    count(*)::bigint as queue_count,
    max(approved_at) as latest_approved_at,
    max(revision)::integer as latest_revision
  from public.gpt10_module_queue;
$$;

revoke all on function public.linkoteq_module_queue_aggregate() from public, anon, authenticated;
grant execute on function public.linkoteq_module_queue_aggregate() to service_role;

-- 9. Atomic singleton Command Center owner runtime authorization (owner-JWT RLS only; service_role cannot write/fabricate).
create table if not exists public.owner_runtime_authorizations (
  id integer primary key default 1 check (id = 1),
  status text not null check (status in ('AUTHORIZED', 'NOT_AUTHORIZED')),
  authorized_by text not null check (lower(authorized_by) = 'dehghani.pmp@gmail.com'),
  consolidated_policy_digest text not null,
  revoked_roles integer[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.owner_runtime_authorizations enable row level security;
revoke all on public.owner_runtime_authorizations from public, anon, authenticated, service_role;
grant select on public.owner_runtime_authorizations to service_role;
grant select, insert, update on public.owner_runtime_authorizations to authenticated;

drop policy if exists owner_only_runtime_auth_write on public.owner_runtime_authorizations;
create policy owner_only_runtime_auth_write on public.owner_runtime_authorizations
  for all to authenticated
  using (lower(coalesce(auth.jwt()->>'email', '')) = 'dehghani.pmp@gmail.com')
  with check (lower(coalesce(auth.jwt()->>'email', '')) = 'dehghani.pmp@gmail.com');

create or replace function public.linkoteq_owner_revoke_role(p_role integer)
returns integer[]
language sql
security invoker
set search_path = public
as $$
  update public.owner_runtime_authorizations
  set revoked_roles = (
        select array_agg(distinct r order by r)
        from unnest(array_append(revoked_roles, p_role)) as r
      ),
      updated_at = now()
  where id = 1
  returning revoked_roles;
$$;

revoke all on function public.linkoteq_owner_revoke_role(integer) from public, anon, service_role;
grant execute on function public.linkoteq_owner_revoke_role(integer) to authenticated;


