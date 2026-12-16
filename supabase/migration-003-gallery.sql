-- GS Agateko: update 3. Adds the photo gallery. (The admissions page needs no new table.)
-- Already ran schema.sql / migration-002 before? Run THIS file once in Supabase > SQL Editor.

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
