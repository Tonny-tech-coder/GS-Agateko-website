# GS Agateko Frontend - Project Key Points

## Project Info
- **Name:** GS_Agateko_fronted
- **Status:** Forms and admin area built. Needs a Supabase project to go live (see `SETUP-ADMIN.md`). Without one it runs in browser-only demo mode.
- **Last updated:** 11 December 2026 (Phase 2 + gallery and admissions)

## Tech Stack
- **Framework:** Vue 3.5 (stable, `^3.5.13`)
- **Bundler:** Vite 8
- **CSS:** Tailwind CSS 3.4 (`^3.4.19`)
- **i18n:** vue-i18n 9 (English, French, Kinyarwanda)
- **Backend:** Supabase (Postgres, Auth, Storage) via `@supabase/supabase-js`, loaded on demand
- **Node Version:** 22.18+ or 24.12+

## Commands
- Install: `npm install`
- Start: `npm run dev`
- Build: `npm run build`
- Preview: `npm run preview`

## Key Files
- `src/App.vue` - Main component (navbar, router view, footer)
- `src/router/index.js` - public routes plus `/news/:id` and the lazy-loaded `/admin/*` routes (guarded)
- `src/locales/{en,fr,rw}.js` - Translation files (70 keys each)
- `src/assets/main.css` - Tailwind CSS directives
- `tailwind.config.js` - Tailwind config with content array
- `postcss.config.js` - PostCSS config
- `src/main.js` - Entry point (Vue, vue-i18n, router)

## Known Solutions
- Tailwind content array must include:
  - `"./index.html"`
  - `"./src/**/*.{vue,js,ts,jsx,tsx}"`
- Static images live in `public/images/` and are referenced as `/images/<name>.webp`.
  Do not use `/src/assets/...` URLs in templates: they work in dev but 404 after build.
- `vue` is pinned to a stable release. Do not reintroduce the `overrides` block with
  `beta` versions.
- The app uses `createWebHistory`, so the host needs a "redirect all routes to
  index.html" rule or deep links return 404.

## Phase 1 Changes (done)
- Cleaned merge-conflict markers out of `.gitignore`.
- Pinned Vue to stable `^3.5.13` and removed the beta `overrides` block.
- Deleted unused files: `new long.png`, the empty `srclocalesen.js`, the duplicate
  copies of `new home pic.png` / `new.png`, and the unused Vue scaffold files
  (`src/components/icons/*`, `src/assets/logo.svg`, `src/assets/base.css`).
- Converted the large PNGs to WebP (`public/images/hero.webp`, `campus.webp`,
  `logo.webp`): about 3.3 MB per image down to about 350 KB.
- Fixed the `#about`, `#programs` and `#contact` links in the hero and footer to use
  `router-link`, since those are separate routes.
- Removed news card links that pointed at non-existent `.vue` files; the news cards
  are now plain previews until real news pages exist (Phase 3).
- Set `<html lang="en">`; the language switcher still updates `lang` at runtime.
- Updated this file to match the real stack.

## Kept for Phase 3
- `src/assets/G1.jfif` to `G5.jfif` are unused today but are the starting point for
  the photo gallery, so they were not deleted.

## Phase 2 Changes (done)
- Admin area at `/admin` (button with a shield icon in the navbar): Dashboard, Applications,
  Messages, News, Announcements, Site settings. English only. Code in `src/admin/`.
- Data layer in `src/services/`: `api.js` picks `supabaseAdapter.js` (real) or `localAdapter.js`
  (demo, browser only). A live build with no Supabase keys refuses to save forms instead of
  pretending to (unless `VITE_ALLOW_DEMO=true`).
- Database, security rules and storage buckets: `supabase/schema.sql`. Setup: `SETUP-ADMIN.md`.
- Contact form and registration form now save through the API (hidden trap field against bots,
  5 MB PDF/image limit on the report upload, errors keep the typed data).
- Home page news cards come from the admin; new `/news/:id` page. Announcements show as a
  dismissible notice at the bottom of public pages.
- Contact details (footer, contact page) and the school figures (home, stats) come from
  Site settings. Defaults are the old hardcoded values, which are still unverified placeholders.
- Shared i18n instance moved to `src/i18n.js`; saved theme is applied in `main.js`.

## Update 5 Changes (done)
- Registration form fits any screen: fixed header and footer, only the middle scrolls, compact
  fields, closes with X / Esc / clicking outside, page behind does not scroll. All labels are now
  linked to their fields (accessibility). Tested at 360x640 up to 1920x1080.
- Hero button "Get Started" is now "Register Now" (EN/FR/RW). "Learn More" goes to `/about#history`.
- New `HistorySection.vue` (About page): history intro, timeline, photo, and the current school
  leader card. All admin-editable under Admin > School story (stored in `site_settings` keys
  `leader` and `history`).
- Programs page is now database driven (`programs` table) and managed in Admin > Programs.
- Testimonials page and nav link removed (old `/testimonials` redirects home). Replaced by
  Events & Calendar: `/events`, `events` table, Admin > Events.
- SQL: `supabase/migration-002-programs-events.sql` for projects that already ran the old
  `schema.sql`; `schema.sql` includes everything for new projects.

## Update 6 Changes (done)
- New public pages: `/gallery` (grid, album filter chips, keyboard-accessible photo viewer with
  arrows/Esc and focus return) and `/admissions` (intro, deadline, numbered steps, documents,
  fees, Register Now button). Both are admin-managed: Admin > Gallery (multi-upload, captions in
  3 languages, albums, hide/delete) and Admin > Admissions (stored in `site_settings` key
  `admissions`). Documents and fees default to empty and stay hidden, so nothing is invented.
- Registration form moved to `src/components/RegistrationModal.vue`, mounted once in `App.vue`
  and opened through `src/services/registration.js` (`openRegistration()`), so any page can open it.
- Navbar now has 7 links. The full menu shows from 1280px up; below that the hamburger menu is
  used (checked in EN/FR/RW). The logo no longer wraps; the word "Admin" next to the shield was
  removed to save space (the shield button keeps its tooltip and screen-reader label).
- Admin form fields (language tabs) are now linked to their labels.
- SQL: `supabase/migration-003-gallery.sql` (gallery table). `schema.sql` has everything.

## What's Working
- Vue 3 + Vite + Tailwind CSS
- 6 routed pages, 3 languages, dark mode, mobile menu
- Development server on http://localhost:5173 with hot reload
- Production build

## Not Working Yet (next phases)
- Supabase project not created yet, so nothing is live. `schema.sql` was checked against a local
  Postgres but not against a real Supabase project.
- Real testimonials could return later as an admin-managed section if the school collects genuine quotes.
- Real photos, fees, documents and the leader details still need to be entered by the school.
- The registration form labels and admin screens are English only.
- Open Graph image and URL still point at `gsagateko.rw`; verify before launch.

## Current Focus / Next Goal
Create the Supabase project, run `schema.sql`, add the first admin, set the two env vars, and
test both forms end to end on the deployed site. Then enter real content in the admin. Later ideas: staff/teachers page, downloadable forms, school map.

## Handoff Message (Copy this for new chats)
=== START HANDOFF ===
Project: GS_Agateko_fronted
Stack: Vue 3.5 + Vite 8 + Tailwind CSS 3.4 + vue-i18n 9
Status: Admin area and API layer built; demo mode works offline; Supabase project not created yet.
Phase 1 (clean-up) is done: stable Vue, clean .gitignore, WebP images, router links fixed.
Phase 2 code is done (see SETUP-ADMIN.md). Next Goal: connect Supabase, test live, then Phase 3 content.
=== END HANDOFF ===
