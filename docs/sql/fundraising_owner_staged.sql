-- Staged only. Apply separately after approval. No anonymous or direct client grants.
begin;
create table public.fundraising_prospects (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id),
 firm text not null check(length(firm) between 1 and 100),
 stage text not null check(stage in ('research','qualified','contacted','meeting','diligence','terms','closed','declined')),
 action text not null check(length(action) between 1 and 300), due date not null,
 updated_at timestamptz not null default now()
);
create unique index fundraising_unique_firm on public.fundraising_prospects(owner_id,lower(trim(firm)));
create table public.fundraising_weekly_reviews (
 owner_id uuid not null references auth.users(id), week date not null check(extract(isodow from week)=1),
 reviewed_at timestamptz not null default now(), report jsonb not null,
 open_count integer not null, overdue_count integer not null,
 primary key(owner_id,week)
);
alter table public.fundraising_prospects enable row level security;
alter table public.fundraising_weekly_reviews enable row level security;
revoke all on public.fundraising_prospects,public.fundraising_weekly_reviews from public,anon,authenticated,service_role;
grant select,insert,update on public.fundraising_prospects to service_role;
grant select,insert on public.fundraising_weekly_reviews to service_role;
commit;
