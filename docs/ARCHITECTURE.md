# Architecture

## Local owner dashboard

`/admin` uses the same Next.js server as the storefront. The local owner profile is configured by `pnpm admin:setup`. SQLite stores a hash of each revocable session token, login attempt counts, catalog edits and normalized WebP images. The browser receives an HTTP-only session cookie. Each server action checks the session and validates the data before writing. A product edit and its photo changes share one transaction. A version check prevents a stale tab from overwriting newer data.

The local published catalog merges the demo fixtures with SQLite overrides. Draft and archived records are excluded from public HTML and the sitemap. The media route checks the publication status or the owner's session before returning an image. SQLite requires a persistent writable directory on a single Node.js host.

## Current milestone

Next.js App Router renders a catalog with a persistent browser cart and wishlist, a protected product editor and a storefront content editor. The default local mode requires no backend credentials. The separate Supabase mode provides shared catalog, Auth and Storage for the planned Vercel preview.

## Boundaries

- `src/app/(store)`: public routes and metadata; async route parameters use Next.js 16 conventions.
- `src/components/layout`: header, mobile navigation, search dialog and footer.
- `src/components/ui`: shared accessible primitives, Radix dialog and subtle Motion reveals.
- `src/components/catalog`: reusable product cards, grids and GET filter form.
- `src/components/product`: interactive gallery and cart variant selection.
- `src/features/products`: catalog query, sorting and pagination over the selected server repository.
- `src/features/shopping`: browser storage for product and variant IDs and requested quantities. The saved-products endpoint resolves current price and stock from published products only.
- `src/data/mock`: clearly labeled demonstration merchandise and editorial collections.
- `src/lib/config`: configurable display name, campaign and optional real business contacts.
- `src/types`: domain types with integer prices in whole KGS.

Server Components are the default. Client islands are limited to dialogs, gallery, variant selection, mobile filters and reveals. Simple effects use CSS; Motion respects the user's reduced-motion preference. Images and fonts are served locally, with next/image responsive optimization and stable aspect ratios.

The catalog's loading skeleton is scoped to the results Suspense boundary, after category validation. A route-level catalog loading boundary flushes headers before an unknown category can call notFound(), causing a streamed HTTP 200. Validating before the results boundary preserves a real HTTP 404 while retaining accessible loading feedback for valid catalog queries.

## Cloud catalog and content

Public collection and category routes resolve live records before rendering. The catalog repository supports SQLite locally and Supabase in cloud mode. Postgres stores validated product documents, separate photo references, presentation content and an explicit owner allowlist. The catalog currently stores variant combinations inside the versioned product document, so one save updates inventory, price and presentation atomically. Draft and archived rows are filtered with RLS whenever an anonymous caller queries Supabase.

Signed uploads enter a private staging bucket. The server verifies and normalizes the images before writing immutable WebP objects. A database transaction then publishes product and media references with a version check. Public media access follows publication state. Saved selections are per browser and do not reserve inventory. Checkout and order design are deferred until the purchase channel is selected.

## Configuration

The default display name is an explicitly documented working title. Missing contacts are never replaced with invented telephone numbers, addresses or social accounts. Legal and operational pages are labeled editorial drafts. NEXT_PUBLIC_SITE_URL is optional for local use and required for accurate production canonical URLs.

## Verification

Development and production scripts explicitly select Next.js's supported Webpack bundler. Next.js 16.4.6 Turbopack's PostCSS worker exits before its handshake on this Windows/Node 26 host, including outside the sandbox. The same application compiles successfully with Webpack; no framework or CSS features are removed. Restricted execution also needs permission to create some generated `.next` directories. These are tooling/host constraints, not application runtime requirements.

ESLint is held at 9.39.x because the React, import and accessibility plugins used by eslint-config-next 16.4.6 declare ESLint 9 peer compatibility, not ESLint 10. The registry marks ESLint 9 as out of support; this development-tool exception avoids overriding upstream peer contracts. Revisit when those plugins officially support ESLint 10. Runtime dependencies stay on supported stable major versions. The lockfile pins the tested dependency graph.

Use TypeScript and ESLint for correctness, Vitest for meaningful catalog-query invariants, and Playwright for mobile overflow, navigation, gallery, filters and keyboard behavior. `pnpm build` verifies static route generation and production bundling. Browser results and any infrastructure limits must be recorded in TASKS.md.
