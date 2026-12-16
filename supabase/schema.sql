-- GS Agateko: database setup for Supabase.
-- Run this whole file once in Supabase > SQL Editor > New query > Run.

-- ---------------------------------------------------------------- admins
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- True only for signed-in users listed in public.admins.
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ------------------------------------------------------------------ news
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null check (title ? 'en'),
  summary jsonb not null default '{}',
  body jsonb not null default '{}',
  image_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.news enable row level security;
create policy "public reads published news" on public.news for select
  using (status = 'published' and published_at <= now());
create policy "admin manages news" on public.news for all
  using (public.is_admin()) with check (public.is_admin());

-- --------------------------------------------------------- announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message jsonb not null check (message ? 'en'),
  level text not null default 'info' check (level in ('info','urgent')),
  active boolean not null default true,
  expires_at date,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
create policy "public reads active announcements" on public.announcements for select
  using (active and (expires_at is null or expires_at >= current_date));
create policy "admin manages announcements" on public.announcements for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------- applications
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','reviewing','accepted','rejected')),
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  dob date not null,
  gender text not null check (gender in ('Male','Female')),
  applying_class text not null check (char_length(applying_class) between 1 and 50),
  guardian_name text not null check (char_length(guardian_name) between 1 and 150),
  guardian_relation text not null check (char_length(guardian_relation) between 1 and 50),
  guardian_phone text not null check (char_length(guardian_phone) between 5 and 30),
  guardian_email text check (char_length(guardian_email) <= 200),
  previous_school text check (char_length(previous_school) <= 200),
  report_type text not null,
  report_file_path text,
  health_reasons text check (char_length(health_reasons) <= 2000),
  admin_notes text not null default ''
);
alter table public.applications enable row level security;
-- Visitors may only INSERT a new application as "new". They can never read, change or delete any.
create policy "anyone can apply" on public.applications for insert
  with check (status = 'new' and admin_notes = '');
create policy "admin manages applications" on public.applications for all
  using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------- messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','read','replied')),
  name text not null check (char_length(name) between 1 and 150),
  email text not null check (char_length(email) between 3 and 200),
  message text not null check (char_length(message) between 1 and 5000)
);
alter table public.messages enable row level security;
create policy "anyone can send a message" on public.messages for insert
  with check (status = 'new');
create policy "admin manages messages" on public.messages for all
  using (public.is_admin()) with check (public.is_admin());

-- --------------------------------------------------------- site settings
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null
);
alter table public.site_settings enable row level security;
create policy "public reads settings" on public.site_settings for select using (true);
create policy "admin manages settings" on public.site_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------ programs and events
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null check (title ? 'en'),
  summary jsonb not null default '{}',
  details jsonb not null default '{}',
  image_url text,
  icon text not null default 'book',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.programs enable row level security;
drop policy if exists "public reads active programs" on public.programs;
create policy "public reads active programs" on public.programs for select using (active);
drop policy if exists "admin manages programs" on public.programs;
create policy "admin manages programs" on public.programs for all
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null check (title ? 'en'),
  description jsonb not null default '{}',
  starts_on date not null,
  time_text text check (char_length(time_text) <= 60),
  location text check (char_length(location) <= 150),
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "public reads published events" on public.events;
create policy "public reads published events" on public.events for select using (published);
drop policy if exists "admin manages events" on public.events;
create policy "admin manages events" on public.events for all
  using (public.is_admin()) with check (public.is_admin());

-- Starting programs (only when the table is empty). Edit or delete them in the admin area.
insert into public.programs (title, summary, details, icon, sort_order)
select * from (values
  ('{"en":"Academic Excellence"}'::jsonb,
   '{"en":"Rigorous curriculum designed to challenge and inspire students to reach their full potential under O level and primary level."}'::jsonb,
   '{"en":"Our teachers use modern teaching methods and continuous assessment to ensure every student succeeds. We offer a wide range of subjects, extracurricular activities, and dedicated mentoring to prepare students for national exams and beyond."}'::jsonb,
   'cap', 1),
  ('{"en":"Arts & Basic ICT"}'::jsonb,
   '{"en":"Creative programs in music, drama, visual arts and technology that foster self-expression and cultural appreciation."}'::jsonb,
   '{"en":"Our arts and ICT programs give students the tools to express themselves creatively while learning essential digital skills. From traditional dance and painting to basic coding and computer literacy, we prepare students for a modern, digital world."}'::jsonb,
   'palette', 2),
  ('{"en":"Sports & Athletics"}'::jsonb,
   '{"en":"Comprehensive athletic programs that build teamwork, discipline, and physical fitness."}'::jsonb,
   '{"en":"Our students participate in football, basketball, volleyball, and track events. We believe that physical education is just as important as academics, helping students develop leadership skills and healthy habits that last a lifetime."}'::jsonb,
   'sports', 3)
) as v(title, summary, details, icon, sort_order)
where not exists (select 1 from public.programs);

-- ------------------------------------------------------------- gallery
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption jsonb not null default '{}',
  album text check (char_length(album) <= 60),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.gallery enable row level security;
drop policy if exists "public reads active photos" on public.gallery;
create policy "public reads active photos" on public.gallery for select using (active);
drop policy if exists "admin manages gallery" on public.gallery;
create policy "admin manages gallery" on public.gallery for all
  using (public.is_admin()) with check (public.is_admin());

-- --------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('news-images', 'news-images', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('application-files', 'application-files', false, 5242880, array['application/pdf','image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

create policy "public reads news images" on storage.objects for select
  using (bucket_id = 'news-images');
create policy "admin writes news images" on storage.objects for all
  using (bucket_id = 'news-images' and public.is_admin())
  with check (bucket_id = 'news-images' and public.is_admin());
create policy "anyone uploads application files" on storage.objects for insert
  with check (bucket_id = 'application-files');
create policy "admin reads application files" on storage.objects for select
  using (bucket_id = 'application-files' and public.is_admin());
create policy "admin deletes application files" on storage.objects for delete
  using (bucket_id = 'application-files' and public.is_admin());

-- ------------------------------------------------- make yourself an admin
-- 1. Supabase > Authentication > Users > Add user (email + password).
-- 2. Supabase > Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".
-- 3. Run this with the admin's email:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'admin@yourschool.rw';
