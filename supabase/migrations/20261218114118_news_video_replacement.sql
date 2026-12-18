-- Audit history of deleted published videos. Only server-side service_role can access it.
create table public.news_video_replacement_history (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.ai_news_social_assets(id),
 destination text not null,
 old_post_url text not null,
 deletion_method text not null check(deletion_method in ('direct','owner_confirmed')),
 receipt jsonb not null,
 removed_at timestamptz not null default now()
);
alter table public.news_video_replacement_history enable row level security;
revoke all on public.news_video_replacement_history from public,anon,authenticated;
grant select,insert on public.news_video_replacement_history to service_role;
grant delete on public.news_video_destinations to service_role;

-- In one transaction, archive the exact old receipt, remove only its active claim,
-- and clear the matching website video link. A new dispatch gets a new ID.
create or replace function public.news_reset_deleted_video(p_asset uuid,p_destination text,p_old_url text,p_method text)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare prior jsonb; link_key text; alternative_url text;
begin
 if p_method is null or p_method not in ('direct','owner_confirmed') or p_old_url is null or p_old_url !~ '^https://' then
  raise exception 'invalid_deletion_confirmation';
 end if;
 if p_destination in ('facebook','instagram','linkedin') then
  select to_jsonb(d) into prior from news_manual_dispatches d
   where asset_id=p_asset and platform=p_destination and kind='video'
     and status in ('published','submitted') and external_post_url=p_old_url for update;
  if prior is null then raise exception 'publication_changed'; end if;
  insert into news_video_replacement_history(asset_id,destination,old_post_url,deletion_method,receipt)
   values(p_asset,p_destination,p_old_url,p_method,prior);
  delete from news_manual_dispatches where id=(prior->>'id')::uuid;
  link_key:=p_destination;
 elsif p_destination='youtube' or p_destination ~ '^r/[a-z0-9_]{2,21}$' then
  select to_jsonb(d) into prior from news_video_destinations d
   where asset_id=p_asset and destination=p_destination and status='submitted' and post_url=p_old_url for update;
  if prior is null then raise exception 'publication_changed'; end if;
  insert into news_video_replacement_history(asset_id,destination,old_post_url,deletion_method,receipt)
   values(p_asset,p_destination,p_old_url,p_method,prior);
  delete from news_video_destinations where asset_id=p_asset and destination=p_destination;
  link_key:=case when p_destination='youtube' then 'youtube' else 'reddit' end;
  if link_key='reddit' then
   select post_url into alternative_url from news_video_destinations where asset_id=p_asset and destination like 'r/%' and status='submitted' and post_url is not null order by destination limit 1;
  end if;
 else raise exception 'invalid_destination';
 end if;
 update ai_news_website_feed set video_links=case when alternative_url is not null
   then jsonb_set(coalesce(video_links,'{}'::jsonb),array[link_key],to_jsonb(alternative_url))
   else coalesce(video_links,'{}'::jsonb)-link_key end
 where asset_id=p_asset and video_links->>link_key=p_old_url;
end $$;
revoke all on function public.news_reset_deleted_video(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.news_reset_deleted_video(uuid,text,text,text) to service_role;

-- An extra-network receipt may update its own link without touching other links or dates.
create or replace function public.news_record_extra_video_link(p_asset uuid,p_destination text,p_post_url text)
returns boolean language plpgsql security invoker set search_path=public,pg_temp as $$
declare link_key text; affected integer;
begin
 if p_destination='youtube' then link_key:='youtube';
 elsif p_destination ~ '^r/[a-z0-9_]{2,21}$' then link_key:='reddit';
 else raise exception 'invalid_destination'; end if;
 if p_post_url is null or p_post_url !~ '^https://' then raise exception 'invalid_publication_url'; end if;
 -- Lock receipt to serialize with deletion and prevent a stale link being restored.
 perform 1 from news_video_destinations where asset_id=p_asset and destination=p_destination and status='submitted' and post_url=p_post_url for update;
 if not found then return false; end if;
 update ai_news_website_feed set video_links=coalesce(video_links,'{}'::jsonb)||jsonb_build_object(link_key,p_post_url)
  where asset_id=p_asset and (link_key='youtube' or coalesce(video_links->>link_key,'')='');
 get diagnostics affected=row_count;
 return affected>0;
end $$;
revoke all on function public.news_record_extra_video_link(uuid,text,text) from public,anon,authenticated;
grant execute on function public.news_record_extra_video_link(uuid,text,text) to service_role;
