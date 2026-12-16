# Admin area: setup guide

The admin lives at `/admin`. Visitors reach the sign-in page through the **shield button** in the navbar.

## Try it now (demo mode, no setup)

```sh
npm install
npm run dev
```

Open the site, click the shield button, and sign in with the password `agateko-demo`.
In demo mode all data is saved **only in your own browser**. Applications that parents send from their phones will not reach you. Use it to explore, not to run the school.

## Go live with Supabase (free plan is enough)

1. Create a project at https://supabase.com.
2. **SQL Editor > New query**: paste all of `supabase/schema.sql` and press **Run**. This creates the tables, the file storage, and the security rules.
3. **Authentication > Users > Add user**: create the administrator (email and a strong password).
4. **Authentication > Sign In / Providers**: turn **off** "Allow new users to sign up".
5. Back in the SQL Editor, make that user an admin (use their real email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@yourschool.rw';
   ```
6. **Project Settings > API**: copy the Project URL and the `anon` public key into a file named `.env` (copy `.env.example`):
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   Remove the two demo lines. When deploying (Cloudflare Pages, Netlify), add the same two variables in the host's settings.
7. `npm run build`, deploy, then sign in at `/admin/login` with the email and password from step 3.

## What the admin can do

| Section | What it does |
|---|---|
| Dashboard | Counts of new applications and unread messages, latest items |
| Applications | Search, filter, read the full form, open the uploaded report, mark Reviewing / Accepted / Rejected, private notes, email or call the guardian, export to a spreadsheet, delete |
| Messages | Read contact-form messages, reply by email, mark read, delete |
| News | Write stories in English, French and Kinyarwanda, add a photo, save as draft or publish, set the date |
| Admissions | Edit the Admissions page: welcome text, deadline, numbered “how to apply” steps, what to prepare, and fees. Documents and fees stay hidden until you add them. Parents open the registration form from this page |
| Gallery | Upload many photos at once, add captions (3 languages) and an optional album name so visitors can filter, hide or delete photos |
| Events | The school calendar on the Events page: exam dates, holidays, meetings. Past events hide themselves |
| Programs | Add, edit, reorder, hide or delete the programs on the Programs page, with an icon and optional photo |
| School story | The current school leader (name, role, photo, message) and the school history with its timeline, shown on the About page |
| Announcements | Short notices shown at the bottom of every page, optional end date, Information or Urgent |
| Site settings | School email, phone, address and the four figures (students, graduation rate, years, awards) |

## Already ran `schema.sql` earlier? Add the newer tables

Run each file you have not run yet, in order. In Supabase open **SQL Editor > New query**, paste
the whole file, and press **Run**. Each is safe to run twice.

1. `supabase/migration-002-programs-events.sql` (Programs and Events)
2. `supabase/migration-003-gallery.sql` (Gallery). The Admissions page needs no new table.

New projects only run `schema.sql`, which already includes everything.

## How the data is protected

- Visitors can only **send** an application or message. The database refuses to let them read, change or delete anything.
- Uploaded report cards go in a **private** storage bucket. Only a signed-in admin can open them, through a link that expires after 5 minutes.
- Only users listed in the `admins` table count as admins. Even if someone creates another account, they see nothing.
- Hiding the admin screens in the browser is only for convenience. The real protection is the database rules in `schema.sql`.

## Things to decide or do before launch

- **Leader and history.** Nothing is invented: the leader card stays hidden until you enter a name in *School story*, and the history timeline starts with generic wording and no dates. Enter only facts you can confirm. French and Kinyarwanda text is optional, and visitors see English where a translation is missing.
- **Privacy notice.** The form collects children's names, dates of birth, phone numbers and health information. Add a short notice explaining who sees this and for how long, and check the school's obligations under Rwanda's data protection law.
- **Photos.** Resize large phone photos before uploading when you can. Gallery and news photos are stored in the public `news-images` bucket and are limited to 5 MB each. The free Supabase plan has a storage limit, so check it now and then.
- **Spam.** Both forms have a hidden trap field, which stops simple bots. If spam still arrives, add Cloudflare Turnstile.
- **Backups.** The free Supabase plan has no automatic backups. Export applications to a spreadsheet regularly.
- **More than one admin.** Create each user in step 3 and run the `insert into public.admins` query for each.
