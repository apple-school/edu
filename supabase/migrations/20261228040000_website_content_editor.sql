-- Website content editor and owner-controlled visual settings.
create table if not exists public.site_content (
  content_key text primary key,
  page text not null default 'home',
  label text not null,
  value text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.site_content add column if not exists id uuid default gen_random_uuid();
alter table public.site_content add column if not exists link_url text;
update public.site_content set id=gen_random_uuid() where id is null;
alter table public.site_content alter column id set not null;
create unique index if not exists site_content_id_uidx on public.site_content(id);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
drop policy if exists "public read active site content" on public.site_content;
create policy "public read active site content" on public.site_content
  for select to anon, authenticated using (is_active or (select private.has_role(ARRAY['owner'::app_role, 'admin'::app_role])));
drop policy if exists "owners and admins manage site content" on public.site_content;
create policy "owners and admins manage site content" on public.site_content
  for all to authenticated
  using ((select private.has_role(ARRAY['owner'::app_role, 'admin'::app_role])))
  with check ((select private.has_role(ARRAY['owner'::app_role, 'admin'::app_role])));
alter table public.site_settings add column if not exists font_family text not null default 'modern';
alter table public.site_settings add column if not exists button_style text not null default 'rounded';
alter table public.site_settings add column if not exists header_style text not null default 'classic';
insert into public.site_content(content_key,page,label,value,sort_order,link_url) values
('home.hero.eyebrow','home','Hero eyebrow','LEARN • GROW • DISCOVER',10,null),
('home.hero.title','home','Hero headline','A brighter future begins at Apple.',20,null),
('home.hero.description','home','Hero description','Where curiosity is nurtured, confidence grows, and every learner finds room to shine.',30,null),
('home.hero.primary_button','home','Hero primary button','Apply for Admission',40,'/admissions'),
('home.hero.secondary_button','home','Hero secondary button','Explore our wings',50,'#wings'),
('home.wings.eyebrow','home','Wings eyebrow','OUR LEARNING PATHWAYS',60,null),
('home.wings.title','home','Wings heading','One family. Two unique wings.',70,null),
('home.wings.description','home','Wings description','Choose the learning environment that matches your child’s stage of growth.',80,null),
('home.values.learning_title','home','Value: meaningful learning title','Meaningful learning',90,null),
('home.values.learning_description','home','Value: meaningful learning description','Strong foundations and learning that connects with life.',100,null),
('home.values.activities_title','home','Value: beyond academics title','Beyond academics',110,null),
('home.values.activities_description','home','Value: beyond academics description','Sports, arts, culture and practical life skills.',120,null),
('home.values.care_title','home','Value: care title','Care & belonging',130,null),
('home.values.care_description','home','Value: care description','A supportive school community where every learner matters.',140,null),
('home.values.future_title','home','Value: future title','Future ready',150,null),
('home.values.future_description','home','Value: future description','Confidence, character and curiosity for tomorrow.',160,null),
('home.notices.eyebrow','home','Notices eyebrow','STAY CONNECTED',170,null),
('home.notices.button','home','Notices button','View all notices',180,'/notices'),
('home.campus.eyebrow','home','Campus eyebrow','LIFE AT APPLE',190,null),
('home.campus.button','home','Campus button','Explore campus life',200,'/campus-life'),
('home.events.eyebrow','home','Events eyebrow','WHAT’S HAPPENING',210,null),
('home.events.button','home','Events button','View full BS calendar →',220,'/calendar'),
('home.admission.button','global','Admission button label','Apply for Admission',230,'/admissions'),
('about.hero.eyebrow','about','About page eyebrow','ABOUT OUR SCHOOL',10,null),
('about.values.purpose_title','about','About purpose heading','Learning with meaning.',20,null),
('about.values.purpose_text','about','About purpose text','Strong foundations, curiosity and confidence at every stage.',30,null),
('about.values.belonging_title','about','About belonging heading','Every child matters.',40,null),
('about.values.belonging_text','about','About belonging text','A caring partnership between students, families and educators.',50,null),
('about.values.future_title','about','About future heading','Ready for tomorrow.',60,null),
('about.values.future_text','about','About future text','Character, creativity and practical skills for life.',70,null),
('about.foundation.eyebrow','about','Foundation eyebrow','OUR FOUNDATION',80,null),
('about.foundation.title','about','Foundation heading','What guides us every day',90,null),
('about.mission.title','about','Mission heading','Our mission',100,null),
('about.vision.title','about','Vision heading','Our vision',110,null),
('about.leadership.eyebrow','about','Leadership eyebrow','A MESSAGE TO OUR COMMUNITY',120,null),
('about.leadership.title','about','Leadership heading','Leadership that puts learners first',130,null),
('about.chairman.label','about','Chairman message label','CHAIRMAN’S MESSAGE',140,null),
('about.principal.label','about','Principal message label','PRINCIPAL’S MESSAGE',150,null),
('about.values.label','about','Core values label','OUR CORE VALUES',160,null),
('about.values.heading','about','Core values heading','Values that shape character',170,null),
('about.affiliations.label','about','Affiliations label','AFFILIATIONS',180,null),
('about.affiliations.heading','about','Affiliations heading','Our school community',190,null),
('facilities.eyebrow','facilities','Facilities eyebrow','CAMPUS & LEARNING ENVIRONMENT',10,null),
('facilities.title','facilities','Facilities page title','Facilities at Apple',20,null),
('gallery.eyebrow','gallery','Gallery eyebrow','MOMENTS AT APPLE',10,null),
('gallery.title','gallery','Gallery page title','Photo & video gallery',20,null),
('home.nav.our_school','navigation','Main menu: Our School','Our School',300,null),
('home.nav.news_events','navigation','Main menu: News & Events','News & Events',310,null),
('home.nav.resources','navigation','Main menu: Resources','Resources',320,null),
('home.nav.about','navigation','Menu item: About','About',330,null),
('home.nav.wings','navigation','Menu item: Our Wings','Our Wings',340,null),
('home.nav.staff','navigation','Menu item: Staff','Staff',350,null),
('home.nav.facilities','navigation','Menu item: Facilities','Facilities',360,null),
('home.nav.stories','navigation','Menu item: Stories','Stories',370,null),
('home.nav.campus','navigation','Menu item: Campus Life','Campus Life',380,null),
('home.nav.notices','navigation','Menu item: Notices','Notices',390,null),
('home.nav.calendar','navigation','Menu item: BS Calendar','BS Calendar',400,null),
('home.nav.gallery','navigation','Menu item: Gallery','Gallery',410,null),
('home.nav.downloads','navigation','Menu item: Downloads','Downloads',420,null),
('home.nav.fees','navigation','Menu item: Fees','Fees',430,null),
('home.nav.careers','navigation','Menu item: Careers','Careers',440,null),
('home.nav.contact','navigation','Menu item: Contact','Contact',450,null),
('home.footer.visit','footer','Footer heading: Visit us','Visit us',500,null),
('home.footer.explore','footer','Footer heading: Explore','Explore',510,null),
('home.footer.contact','footer','Footer heading: Get in touch','Get in touch',520,null),
('home.footer.contact_button','footer','Footer contact button','Send an inquiry',530,'/contact'),
('home.footer.admin','footer','Footer admin link','Admin access',540,'/admin')
on conflict(content_key) do nothing;
