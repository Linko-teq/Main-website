-- CAT-001 REVIEW ONLY. Do not apply to production before explicit release authorization.
-- This table is scoped to sanitized module metadata only, never credentials, private workbook content or queues.
create table if not exists public.catalog_source_snapshots (
  source text primary key check (source = 'modules'),
  source_revision text not null check (source_revision ~ '^[a-f0-9]{40}$'),
  observed_at timestamptz not null,
  source_rows jsonb not null check (jsonb_typeof(source_rows) = 'array' and jsonb_array_length(source_rows) between 1 and 2000 and octet_length(source_rows::text) <= 1000000)
);
alter table public.catalog_source_snapshots enable row level security;
revoke all on public.catalog_source_snapshots from public, anon, authenticated, service_role;
grant select, insert, update on public.catalog_source_snapshots to service_role;

-- Enforce validation on direct privileged table writes as well as the RPC.
create or replace function public.linkoteq_validate_catalog_source_snapshot()
returns trigger
language plpgsql security invoker set search_path = public
as $$
begin
  if new.observed_at is null or new.observed_at > now() + interval '60 seconds' then
    raise exception 'invalid_source_observation_time';
  end if;
  if tg_op='UPDATE' and new.observed_at <= old.observed_at then
    raise exception 'nonmonotonic_source_observation';
  end if;
  if jsonb_typeof(new.source_rows) is distinct from 'array' then raise exception 'invalid_source_rows'; end if;
  if exists (
    select 1 from jsonb_array_elements(new.source_rows) as r
    where jsonb_typeof(r) <> 'object'
      or jsonb_typeof(r->'slug') is distinct from 'string'
      or jsonb_typeof(r->'title') is distinct from 'string'
      or jsonb_typeof(r->'category') is distinct from 'string'
      or r->>'status' is distinct from 'preview'
      or length(r->>'slug') > 100
      or (r->>'slug') !~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)?$'
      or (r->>'path') is distinct from ('/knowledge/linkoteq-modules/' || (r->>'slug'))
      or length(r->>'title') not between 1 and 150
      or length(r->>'category') not between 1 and 150
      or ((r->>'title') || (r->>'category')) ~* '[<>@]|https?:|private|secret|token|confidential'
      or (r - array['slug','title','category','status','path']) <> '{}'::jsonb
  ) or (select count(distinct r->>'slug') from jsonb_array_elements(new.source_rows) as r) <> jsonb_array_length(new.source_rows) then
    raise exception 'invalid_source_rows';
  end if;
  return new;
end;
$$;
revoke all on function public.linkoteq_validate_catalog_source_snapshot() from public, anon, authenticated, service_role;
drop trigger if exists catalog_source_snapshot_validation on public.catalog_source_snapshots;
create trigger catalog_source_snapshot_validation before insert or update on public.catalog_source_snapshots
for each row execute function public.linkoteq_validate_catalog_source_snapshot();

-- Invoker + explicit grants. The server validates source and allowlist before calling.
-- Prevent a delayed older observation from overwriting a newer shared LKG.
create or replace function public.linkoteq_record_catalog_source_snapshot(
  p_revision text, p_observed_at timestamptz, p_rows jsonb
) returns void
language plpgsql security invoker set search_path = public
as $$
begin
  if p_observed_at > now() + interval '60 seconds' or p_observed_at is null then
    raise exception 'invalid_source_observation_time';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_rows) as r
    where jsonb_typeof(r) <> 'object' or r->>'status' is distinct from 'preview'
      or (r->>'slug') is null or (r->>'slug') !~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)?$'
      or (r->>'path') is distinct from ('/knowledge/linkoteq-modules/' || (r->>'slug'))
      or coalesce(length(r->>'title'),0) not between 1 and 150
      or coalesce(length(r->>'category'),0) not between 1 and 150
      or ((r->>'title') || (r->>'category')) ~* '[<>@]|https?:|private|secret|token|confidential'
      or (r - array['slug','title','category','status','path']) <> '{}'::jsonb
  ) or (select count(distinct r->>'slug') from jsonb_array_elements(p_rows) as r) <> jsonb_array_length(p_rows) then
    raise exception 'invalid_source_rows';
  end if;
  insert into public.catalog_source_snapshots(source,source_revision,observed_at,source_rows)
  values ('modules',p_revision,p_observed_at,p_rows)
  on conflict (source) do update set source_revision=excluded.source_revision,
    observed_at=excluded.observed_at,source_rows=excluded.source_rows
  where public.catalog_source_snapshots.observed_at < excluded.observed_at;
end;
$$;
revoke all on function public.linkoteq_record_catalog_source_snapshot(text,timestamptz,jsonb) from public, anon, authenticated, service_role;
grant execute on function public.linkoteq_record_catalog_source_snapshot(text,timestamptz,jsonb) to service_role;
