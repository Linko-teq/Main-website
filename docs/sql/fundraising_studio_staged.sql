-- Apply only after owner approval. Studio history is immutable to application roles.
begin;
create table public.fundraising_studio_versions (
 owner_id uuid not null references auth.users(id),
 revision integer not null check(revision>0),
 saved_at timestamptz not null default now(),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=800000),
 primary key(owner_id,revision)
);
alter table public.fundraising_studio_versions enable row level security;
revoke all on public.fundraising_studio_versions from public,anon,authenticated,service_role;
grant select,insert on public.fundraising_studio_versions to service_role;
commit;
