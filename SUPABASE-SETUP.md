# Supabase setup guide (one-time, ~10 minutes)

This connects the website to its product database. Do this once; after
that, staff manage everything from the website's `/admin` page.

> **Who does this:** the team lead (you). Staff never need this guide.

## 1. Create the free project

1. Go to <https://supabase.com> and click **Start your project**.
2. Sign in with GitHub (easiest) or email.
3. Click **New project**.
4. Name it `beauteeq` (anything works).
5. Generate a database password — save it somewhere safe (a password
   manager). You rarely need it again.
6. Pick the region closest to Malaysia: **Southeast Asia (Singapore)**.
7. Click **Create new project** and wait ~2 minutes.

## 2. Run the database setup SQL

1. In the left sidebar of your project, click the **SQL Editor** icon
   (it looks like `>_`).
2. Click **New query**.
3. Open the file `supabase/schema.sql` from this project, copy ALL of it,
   and paste it into the editor.
4. Click **Run** (bottom right). You should see "Success. No rows
   returned" — that's good. It created:
   - the `products` table
   - security rules (public read, staff-only writes)
   - the `product-images` photo bucket

## 3. Create the staff login (shared account)

1. In the sidebar, click **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter the shared email, e.g. `staff@beauteeq.com` (it doesn't have to
   be a real inbox — it's just a username), and a strong password.
   Share these with your mother's staff.
4. Make sure **Auto Confirm User** is ON, then click **Create user**.

## 4. Connect the website

1. In the sidebar, click the gear icon (**Project Settings**) → **API**.
2. Copy the **Project URL** and the **anon public** key.
3. In the project folder, copy `.env.local.example` to `.env.local`
   and fill in the two values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

4. Restart the dev server (`Ctrl+C`, then `npm run dev`) so it picks up
   the new file.

## 5. Test it

1. Open <http://localhost:3000/admin>.
2. Log in with the staff email + password from step 3.
3. Click **+ Add product**, fill in one product (try discount 20% — watch
   the "Customers pay" preview), upload a photo, save.
4. Open <http://localhost:3000/makeup> — your product is there.
5. Mark a product **Best Seller** in the admin → it appears on the
   homepage row.

## 6. When you deploy to Vercel

Add the same two values in the Vercel dashboard:
**Project → Settings → Environment Variables**, one named
`NEXT_PUBLIC_SUPABASE_URL`, the other `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
then redeploy. (`.env.local` stays on your laptop only — never commit it.)

## Troubleshooting

- **"Supabase is not configured" warning in the console** —
  `.env.local` missing/empty, or dev server not restarted after creating it.
- **Login says wrong email/password** — check Authentication → Users; the
  user must exist and be confirmed.
- **Saving fails in the admin** — you probably skipped running
  `supabase/schema.sql` (step 2); the table or permissions are missing.
- **Uploaded photos don't show** — run the storage part of schema.sql
  (it's included in the same file; running it twice is safe).

## Is this secure?

- The two values in `.env.local` are *public by design* — Supabase's
  security is the row-level rules we set up: anyone can read products,
  but only a logged-in staff user can change them. Never put the
  `service_role` key in the website — that one IS secret.
- Passwords are checked by Supabase, never stored in our code.
