-- Narrowly scoped read-only runtime acceptance RPCs for Supabase project xssiwlwlsyxrwdbninqe.
-- Review-only migration: do NOT apply to production without explicit owner approval.
-- Exposes zero response bodies, headers, Vault secrets, SQL, or user PII.

create or replace function public.linkoteq_latest_pg_net_health(p_max_age_minutes integer default 1440)
returns table (
  request_id bigint,
  status_code integer,
  observed_at timestamptz
)
language sql
security definer
set search_path = public, net
as $$
  select
    r.id as request_id,
    r.status_code,
    r.created as observed_at
  from net._http_response r
  where r.status_code = 200
    and r.error_msg is null
    and r.created >= now() - make_interval(mins => greatest(1, least(coalesce(p_max_age_minutes, 1440), 1440)))
    and (
      coalesce(r.headers->>'x-linkoteq-command-center-route', '') like '/api/admin/access-manager/%'
      or coalesce(r.headers->>'content-type', '') like 'application/json%'
    )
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
security definer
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
