# Bloomie

Mobile-first handmade bouquet storefront with a persistent cart, WhatsApp order handoff, and a private Supabase product admin.

## Run locally

```powershell
npm install
npm run images:optimize
npm run dev
```

Open the local URL printed by Next.js. The public shop runs from its four sample products without Supabase configuration. The admin route is `/admin` and remains disabled until its private Supabase project is configured.

## Connect Supabase for product management

1. Create a Supabase project and open its SQL Editor.
2. Run [`supabase/schema.sql`](supabase/schema.sql). This creates the products table, admin allowlist, row-level security policies, and public product-image bucket; it also seeds the four launch products.
3. In Supabase Authentication, create the owner's user with the owner's email and a strong password. Keep public sign-up disabled.
4. Add that user's UUID to `public.admin_users` using the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'OWNER_EMAIL';
   ```

5. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable/anon key. Keep the WhatsApp number in international format without punctuation. The supplied Instagram, TikTok, and Facebook URLs are already used as footer defaults; add the matching variables only if those URLs need to be overridden. Never add a service-role key to the browser or commit real environment files.
6. Restart the dev server and sign in at `/admin` with the authorized owner email and password.
7. In Vercel, add the same public Supabase URL/key and WhatsApp number as project environment variables before deployment. Add social profile URL variables only to override the supplied defaults. Keep any future server-only secrets in Vercel's encrypted environment settings.

The SQL uses RLS so public visitors can read published products, while only a user explicitly added to `admin_users` can change products or upload images. The website does not persist WhatsApp orders or delivery addresses. Product images are public because they appear in the storefront; uploading, replacing, and deleting them requires admin authorization.

## Image files

`npm run images:optimize` generates responsive WebP copies in `public/products` and a smaller logo copy in `public/brand`. It reads the supplied source images and does not modify them. Run it again if the source images change.

## Before launch

- Confirm the suggested product names and descriptions.
- Confirm delivery fees and preparation-time wording for the WhatsApp message.
- Add the Supabase settings to Vercel and verify the owner account and policies.
- Check the WhatsApp order on both a phone and desktop browser.
- Review Vercel/Supabase plan limits and backups for the selected plans.
