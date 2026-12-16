-- GS Agateko: update 2. Adds school programs and events (replaces testimonials).
-- Already ran schema.sql before? Run THIS file once in Supabase > SQL Editor. Do not run schema.sql again.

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
