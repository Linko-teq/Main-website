create table public.module_requests (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 email text not null check(length(email) between 3 and 254),
 details text not null check(length(details) between 8 and 1200),
 extension text not null check(extension in ('xlsx','xls','xlsm','mcdx','xmcd','mcd','pdf')),
 client_hash text not null, status text not null default 'uploading'
 check(status in ('uploading','received','reviewing','closed','failed'))
);
alter table public.module_requests enable row level security;
revoke all on public.module_requests from anon,authenticated,public;
grant select,insert,update on public.module_requests to service_role;
create index module_requests_recent on public.module_requests(created_at);
create function public.check_module_intake() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(462713102);
 if (select count(*) from public.module_requests where created_at>now()-interval '1 hour' and (client_hash=new.client_hash or email=new.email))>=3
 or (select count(*) from public.module_requests where created_at>now()-interval '1 day')>=30
 then raise exception 'intake limit' using errcode='P0429'; end if;
 return new;
end; $$;
revoke execute on function public.check_module_intake() from public,anon,authenticated;
create trigger module_request_limits before insert on public.module_requests for each row execute function public.check_module_intake();
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('module-request-samples','module-request-samples',false,3145728,array['application/octet-stream']);
create policy module_sample_isolation on storage.objects as restrictive for all to anon,authenticated using (bucket_id <> 'module-request-samples') with check (bucket_id <> 'module-request-samples');