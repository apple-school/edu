create table if not exists public.site_pages (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique,
 title text not null,
 blocks jsonb not null default '[]'::jsonb,
 is_published boolean not null default false,
 replace_home_content boolean not null default false,
 show_in_navigation boolean not null default false,
 sort_order integer not null default 0,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint site_pages_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
 constraint site_pages_blocks_array check (jsonb_typeof(blocks) = 'array')
);
alter table public.site_pages enable row level security;
grant select on public.site_pages to anon, authenticated;
grant insert, update, delete on public.site_pages to authenticated;
drop policy if exists "public read published site pages" on public.site_pages;
drop policy if exists "owners admins insert site pages" on public.site_pages;
drop policy if exists "owners admins update site pages" on public.site_pages;
drop policy if exists "owners admins delete site pages" on public.site_pages;
create policy "public read published site pages" on public.site_pages for select to anon, authenticated using (is_published or (select private.has_role(ARRAY['owner'::app_role,'admin'::app_role])));
create policy "owners admins insert site pages" on public.site_pages for insert to authenticated with check ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role])));
create policy "owners admins update site pages" on public.site_pages for update to authenticated using ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role]))) with check ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role])));
create policy "owners admins delete site pages" on public.site_pages for delete to authenticated using ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role])));
insert into public.site_pages(slug,title,blocks,is_published,replace_home_content,sort_order) values ('home','Home page','[]'::jsonb,false,false,0) on conflict(slug) do nothing;
do $$ begin if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='site_pages') then alter publication supabase_realtime add table public.site_pages; end if; end $$;