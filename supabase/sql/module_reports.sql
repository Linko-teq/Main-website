create table public.module_reports (
 reporter uuid references auth.users(id) on delete cascade,
 slug text check(slug ~ '^[a-z0-9-]{1,100}$'),
 kind text check(kind in ('Link','Calculation','Interface','AI answer')),
 note text not null check(length(trim(note)) between 4 and 800),
 updated_at timestamptz not null default now(),
 primary key(reporter,slug,kind)
);
alter table public.module_reports enable row level security;
revoke all on public.module_reports from public, anon, authenticated;
create function public.report_module_issue(module_slug text, issue_kind text, details text)
returns void language sql security definer set search_path='' as $$
 insert into public.module_reports(reporter,slug,kind,note)
 values(auth.uid(),module_slug,issue_kind,details)
 on conflict(reporter,slug,kind) do update set note=excluded.note,updated_at=now();
$$;
revoke all on function public.report_module_issue(text,text,text) from public,anon;
grant execute on function public.report_module_issue(text,text,text) to authenticated;
create view public.module_report_priority with (security_invoker=true) as
 select slug,kind,count(*) as reporters,max(updated_at) as latest
 from public.module_reports group by slug,kind order by reporters desc,latest desc;
revoke all on public.module_report_priority from public,anon,authenticated;
grant select on public.module_reports, public.module_report_priority to service_role;
