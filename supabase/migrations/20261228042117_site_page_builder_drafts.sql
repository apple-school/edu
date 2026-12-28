create table if not exists public.site_page_drafts (
 page_id uuid primary key references public.site_pages(id) on delete cascade,
 content jsonb not null,
 updated_at timestamptz not null default now(),
 constraint site_page_drafts_content_object check (jsonb_typeof(content) = 'object')
);
alter table public.site_page_drafts enable row level security;
grant select, insert, update, delete on public.site_page_drafts to authenticated;
drop policy if exists "owners admins manage site page drafts" on public.site_page_drafts;
create policy "owners admins manage site page drafts" on public.site_page_drafts for all to authenticated using ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role]))) with check ((select private.has_role(ARRAY['owner'::app_role,'admin'::app_role])));