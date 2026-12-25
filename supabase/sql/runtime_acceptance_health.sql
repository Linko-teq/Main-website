-- Narrowly scoped SECURITY INVOKER runtime acceptance migration for Supabase project xssiwlwlsyxrwdbninqe.
-- Review-only migration: do NOT apply to production without explicit owner approval.
-- Exposes zero response bodies, headers, Vault secrets, SQL, or user PII.

create table if not exists public.catalog_sync_observations (
  id bigint generated always as identity primary key,
  canonical_revision text not null,
  deployed_revision text not null,
  business_agent_revision text not null,
  producer text not null,
  observed_at timestamptz not null default now()
);

alter table public.catalog_sync_observations enable row level security;
revoke all on public.catalog_sync_observations from public, anon, authenticated;
grant select, insert on public.catalog_sync_observations to service_role;

create or replace function public.linkoteq_latest_pg_net_health(p_max_age_minutes integer default 1440)
returns table (
  request_id bigint,
  status_code integer,
  destination_route text,
  executor_id text,
  observed_at timestamptz
)
language sql
security invoker
set search_path = public, net
as $$
  select
    r.id as request_id,
    r.status_code,
    r.headers->>'x-linkoteq-command-center-route' as destination_route,
    r.headers->>'x-linkoteq-executor' as executor_id,
    r.created as observed_at
  from net._http_response r
  where r.status_code = 200
    and r.error_msg is null
    and r.created >= now() - make_interval(mins => greatest(1, least(coalesce(p_max_age_minutes, 1440), 1440)))
    and coalesce(r.headers->>'x-linkoteq-command-center-route', '') like '/api/admin/access-manager/%'
    and coalesce(r.headers->>'x-linkoteq-executor', '') = 'marketing_pg_net_runner'
  order by r.created desc, r.id desc
  limit 1;
$$;

revoke all on function public.linkoteq_latest_pg_net_health(integer) from public, anon, authenticated;
grant execute on function public.linkoteq_latest_pg_net_health(integer) to service_role;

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
