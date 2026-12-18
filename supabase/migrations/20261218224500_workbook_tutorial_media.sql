-- Owner-only tutorial media attempts. Each upload has a new immutable URL.
-- Apply before deploying the related Command Center UI/API. No backfill of legacy unverified URLs.
create table if not exists public.workbook_tutorial_media (
 id uuid primary key default gen_random_uuid(),
 tutorial_id uuid not null references public.workbook_tutorial_drafts(id) on delete restrict,
 kind text not null check (kind in ('video','thumbnail')),
 status text not null default 'uploading' check (status in ('uploading','ready','removed')),
 storage_path text not null unique check (storage_path ~ '^workbook-tutorials/[0-9a-f-]{36}/[0-9a-f-]{36}[.](mp4|jpg)$'),
 public_url text not null check (length(public_url)<=1200),
 filename text not null check (length(filename)<=180),
 byte_size bigint not null check (byte_size between 1 and 83886080),
 created_at timestamptz not null default now()
);
create index if not exists workbook_tutorial_media_latest on public.workbook_tutorial_media(tutorial_id,kind,created_at desc,id desc);
alter table public.workbook_tutorial_media enable row level security;
revoke all on public.workbook_tutorial_media from public,anon,authenticated;
grant select,insert,update,delete on public.workbook_tutorial_media to service_role;
