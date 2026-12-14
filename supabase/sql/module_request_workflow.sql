alter table public.module_requests drop constraint module_requests_status_check,
 add column revision integer not null default 0,
 add column updated_at timestamptz not null default now(),
 add column approved_at timestamptz,
 add column review_note text,
 add column release_path text,
 add constraint module_requests_status_check check(status in ('uploading','failed','received','reviewing','approved','queued','in_progress','validation','ready','released','rejected','closed'));
create table public.module_request_events (
 request_id uuid references public.module_requests(id) on delete cascade,
 revision int not null, status text not null, recorded_at timestamptz not null default now(),
 owner_mail text default 'pending', customer_mail text default 'pending',
 primary key(request_id,revision)
);
alter table public.module_request_events enable row level security;
revoke all on public.module_request_events from public,anon,authenticated;
grant select,update on public.module_request_events to service_role;
create function public.module_request_transition() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.status=old.status then return new; end if;
 if not (case old.status
 when 'uploading' then new.status in ('received','failed')
 when 'received' then new.status in ('reviewing','approved','rejected')
 when 'reviewing' then new.status in ('approved','rejected')
 when 'queued' then new.status in ('in_progress','rejected')
 when 'in_progress' then new.status in ('validation','rejected')
 when 'validation' then new.status in ('ready','in_progress','rejected')
 when 'ready' then new.status in ('released','in_progress','rejected')
 else false end) then raise exception 'invalid transition'; end if;
 if new.status='rejected' and nullif(trim(new.review_note),'') is null then raise exception 'reason required'; end if;
 if new.status='released' and coalesce(new.release_path,'') !~ '^/knowledge/linkoteq-modules/[a-z0-9-]+$' then raise exception 'invalid release'; end if;
 new.updated_at=clock_timestamp();
 new.revision=old.revision+1;
 if new.status='approved' then
 new.approved_at=new.updated_at;
 insert into public.module_request_events values(new.id,new.revision,'approved',new.updated_at,'internal','internal');
 new.status='queued'; new.revision=new.revision+1;
 end if;
 if new.status<>'failed' then
 insert into public.module_request_events(request_id,revision,status,recorded_at) values(new.id,new.revision,new.status,new.updated_at);
 end if;
 return new;
end $$;
revoke all on function public.module_request_transition() from public,anon,authenticated;
create trigger module_transition before update of status on public.module_requests for each row execute function public.module_request_transition();
insert into public.module_request_events(request_id,revision,status,recorded_at,owner_mail,customer_mail)
select id,revision,status,created_at,'legacy','legacy' from public.module_requests where status in ('received','reviewing');
create view public.gpt10_module_queue with (security_invoker=true) as
select id,revision,approved_at,1 as priority,details,extension from public.module_requests where status='queued' and approved_at is not null order by approved_at,id;
revoke all on public.gpt10_module_queue from public,anon,authenticated;
grant select on public.gpt10_module_queue to service_role;