# Deployment preparation

## Supabase catalog

1. Apply `supabase/migrations/202611240001_catalog.sql` to the owner's Supabase project using the SQL editor or the Supabase CLI. This creates the catalog tables, version-checked save function, Row Level Security policies and two private Storage buckets.
2. Disable public sign-ups in Supabase Auth and create the owner user. Add that user's Auth UUID to `public.catalog_owners` from the SQL editor. Use the actual UUID returned by Supabase.

   ```sql
   insert into public.catalog_owners (user_id) values ('REPLACE_WITH_OWNER_UUID');
   ```

3. Set `CATALOG_BACKEND=supabase`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Use the publishable key with the `sb_publishable_` prefix. A service-role key is unnecessary. The local preview uses SQLite by default.
4. Verify owner login and sign-out. Create a draft product with a photo, check its URL and image in a signed-out window, then publish and archive it. Test a second Auth account without an owner row.
5. Before switching the storefront to cloud data, run `pnpm.cmd admin:import` against the local directory to preview counts. To transfer the actual records, run `pnpm.cmd admin:import --apply` and enter the Supabase owner credentials at the interactive prompt. The command opens SQLite read-only and skips existing cloud records. It transfers saved overrides, photos and settings. Built-in demo merchandise stays in the local mode unless previously saved as an override.

The cloud application authenticates with Supabase Auth and checks the owner allowlist. Product photos upload to a staging bucket using time-limited signed upload URLs, which keeps file bytes out of the Vercel action request. The server decodes JPEG, PNG and WebP and saves normalized WebP copies to the private catalog bucket. A version-checked database transaction changes the product and the published media references together. A failed or abandoned upload can leave private unreferenced files. Clear these through Supabase Storage after checking references and active uploads.

## Vercel preview

1. Run `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm test:e2e`.
2. Push the source to the owner's Git service and import it into the intended Vercel project with the Next.js preset. Use supported Node.js 22.13 or later and the pnpm version in `package.json`.
3. Configure `NEXT_PUBLIC_SITE_URL` with the real preview origin. Add the three Supabase settings above to enable editing on Vercel. Without them, the Vercel preview serves the built-in demo catalog with owner login disabled. SQLite is for local or single-host usage with a writable persistent disk.
4. Confirm the real storefront name, product imagery, contacts and policies before a public launch. The site keeps `noindex` enabled during preview.
5. Repeat mobile performance, accessibility and owner's media checks at the deployed URL. Build artifacts and local database files stay outside version control.

Checkout, order persistence, payment and WhatsApp ordering are reserved for the purchase-flow decision.
