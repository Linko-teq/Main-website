create table public.news_image_replacement_history (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.ai_news_social_assets(id),
 destination text not null,
 old_post_url text not null,
 deletion_method text not null check(deletion_method in ('direct','owner_confirmed')),
 receipt jsonb not null,
 removed_at timestamptz not null default now()
);
alter table public.news_image_replacement_history enable row level security;
revoke all on public.news_image_replacement_history from public,anon,authenticated;
grant select,insert on public.news_image_replacement_history to service_role;
create function public.news_reset_deleted_image(p_asset uuid,p_destination text,p_old_url text,p_method text)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare prior jsonb;
begin
 if p_destination is null or p_destination not in ('facebook','instagram','linkedin') or p_method is null or p_method not in ('direct','owner_confirmed') or p_old_url is null or p_old_url !~ '^https://' then raise exception 'invalid_deletion_confirmation'; end if;
 select to_jsonb(d) into prior from news_manual_dispatches d where asset_id=p_asset and platform=p_destination and kind='image' and status in ('published','submitted') and external_post_url=p_old_url for update;
 if prior is null then raise exception 'publication_changed'; end if;
 insert into news_image_replacement_history(asset_id,destination,old_post_url,deletion_method,receipt) values(p_asset,p_destination,p_old_url,p_method,prior);
 delete from news_manual_dispatches where id=(prior->>'id')::uuid;
 update ai_news_website_feed set social_links=coalesce(social_links,'{}'::jsonb)-p_destination where asset_id=p_asset and social_links->>p_destination=p_old_url;
end $$;
revoke all on function public.news_reset_deleted_image(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.news_reset_deleted_image(uuid,text,text,text) to service_role;
