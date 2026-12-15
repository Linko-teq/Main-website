-- Staged only; requires owner approval before live migration.
create table public.youtube_oauth_attempts (
 state_hash text primary key check (state_hash ~ '^[a-f0-9]{64}$'),
 owner_id uuid not null,
 browser_hash text not null check (browser_hash ~ '^[a-f0-9]{64}$'),
 verifier_ciphertext text not null,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
alter table public.youtube_oauth_attempts enable row level security;
revoke all on public.youtube_oauth_attempts from public, anon, authenticated, service_role;
grant select, insert, delete on public.youtube_oauth_attempts to service_role;
create table public.youtube_oauth_credentials (
 slot text primary key check (slot = 'youtube'),
 refresh_ciphertext text not null,
 channel_id text not null,
 updated_at timestamptz not null default now()
);
alter table public.youtube_oauth_credentials enable row level security;
revoke all on public.youtube_oauth_credentials from public, anon, authenticated, service_role;
grant select, insert, update on public.youtube_oauth_credentials to service_role;
-- DELETE ... RETURNING is atomic; no read-then-delete replay window.
create function public.consume_youtube_oauth_attempt(p_state_hash text,p_browser_hash text)
returns table(owner_id uuid,verifier_ciphertext text)
language sql security invoker set search_path = ''
as $$
 delete from public.youtube_oauth_attempts a
 where a.state_hash=p_state_hash and a.browser_hash=p_browser_hash
 and a.expires_at>now()
 returning a.owner_id,a.verifier_ciphertext;
$$;
revoke all on function public.consume_youtube_oauth_attempt(text,text) from public, anon, authenticated;
grant execute on function public.consume_youtube_oauth_attempt(text,text) to service_role;
