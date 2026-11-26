# MVP implementation

## Scope

The first assignment covered phases 1–2. On 2026-11-24 the owner approved the remaining catalog and storefront work and deferred checkout, order creation, payment and WhatsApp ordering until the purchase flow is decided. ÉDIT remains the working title. The catalog labels seed merchandise as demonstration content.

## Phase 1 — Foundation

- [x] Inspect workspace (initially empty) and read the complete supplied specification.
- [x] Establish scope, architecture, design tokens and implementation documentation.
- [x] Initialize Next.js 16, strict TypeScript, Tailwind 4, pnpm, linting and formatting; commit-ready lockfile generated.
- [x] Implement and verify shared primitives and responsive, keyboard-accessible navigation.
- [x] Verify foundation with type checking, linting, peer compatibility, 12 unit tests and Webpack production compilation.

## Phase 2 — Visual storefront

- [x] Add reproducible typed demonstration products, categories, collections and local placeholder photography, local Cyrillic/Latin WOFF2 fonts and font licenses.
- [x] Build editorial homepage: campaign, new arrivals, categories, featured collection, featured products, story, inspiration and footer. No sales-popularity claims are invented.
- [x] Build catalog/category interfaces, URL-backed demo browsing and empty/loading states.
- [x] Build product interface: responsive gallery, zoom, variant selection, unavailable-stock state, size guide, accordions and related products.
- [x] Build collections and editorial collection detail pages.
- [x] Build informational pages, clearly labeled business/policy drafts, and honest cart/wishlist/checkout previews.
- [x] Add metadata, demonstration Product structured data without fictitious offers, sitemap and robots/noindex.
- [x] Verify mobile/desktop layouts, keyboard interactions and reduced motion.
- [x] Pass typecheck, lint, tests and production build; document outstanding limitations.

## Verification — 2026-11-19

- Host: Windows, Node 26.13.0, pnpm 11.25.0. Installed Next.js 16.4.6, React 19.3.1 and Tailwind CSS 4.3.5; dependency graph pinned in pnpm-lock.yaml.
- `pnpm typecheck`: passed. `pnpm lint`: passed with zero warnings. `pnpm format:check`: passed. `pnpm peers check`: no peer conflicts.
- `pnpm test`: 12 unit tests passed, including exact integer pricing, combined variant availability, filters, sorting, URL preservation and pagination.
- `pnpm test:e2e`: all 7 browser tests passed against the production build in installed Google Chrome. Checks cover 33 public endpoints, unknown routes returning HTTP 404, search/filter/sort/pagination, menu focus containment and Escape, gallery/zoom, unavailable variants, transparent cart/checkout previews and no browser runtime errors.
- Layouts checked at 320, 360, 375, 390, 430, 768, 1024 and 1440px across six representative page templates (48 combinations); no document horizontal overflow.
- `pnpm build`: passed with Webpack, generating 36 pages/metadata endpoints; catalog queries render on the server. Both `pnpm start` and `pnpm dev` were launched successfully; development homepage returned HTTP 200.
- Desktop homepage and mobile product screenshots visually reviewed. Preview saved in `docs/storefront-preview.png`; full QA screenshots are in ignored `test-results/`.
- A catalog loading boundary originally caused streamed HTTP 200 for unknown categories. Category validation now precedes the results Suspense boundary; the HTTP 404 regression is covered by E2E.

## Local owner catalog milestone

- [x] Add a separate mobile-first product dashboard and owner login.
- [x] Save products, prices, variants, stock, publishing state and uploaded photos in a local SQLite database.
- [x] Connect published cards to the catalog, collection pages, product galleries and sitemap. Preserve the demo label on seed products.
- [x] Restrict draft and archived uploads to the owner. Rotate credentials through a local setup command.
- [x] Verify type checking, lint, the production build, 12 unit tests and 10 browser scenarios. The owner scenario at 320px covered photo upload, cover selection, draft privacy, publication, price editing, archive and logout. Verify the interactive setup command with a disposable account.

## Deliberate limits and outstanding work

### Editorial storefront update

- [x] Add three seasonal campaign images, manual campaign navigation and a lookbook with selectable garments.
- [x] Add quick view and campaign frames to product browsing, with accessible controls and reduced motion support.
- [x] Verify the new flows against the production build. Nine Playwright tests cover the campaign controls, lookbook links, quick view focus restoration, and layouts from 320 to 1440px. Twelve unit tests cover catalog behavior.
- [x] Space and balance the campaign copy, center the three campaign selectors, and remove the extra arrow buttons. Verify stable text and button positions across campaigns at 320, 768 and 1920px and touch swiping at 320px.
- [x] Add photo navigation and a frame counter inside the product zoom dialog. Keep the selected frame when closing the dialog. Verify swipe, keyboard navigation, focus return, and visible controls in a short landscape viewport.

### PowerShell setup fix

Installed the pinned pnpm 11.25.0 in the existing user npm PATH directory (`%APPDATA%/npm`). Fresh npm-generated `pnpm.ps1` and `pnpx.ps1` wrappers were renamed to `.ps1.disabled` so unqualified commands resolve to the vendor-provided `.cmd` launchers under Windows PowerShell's script restrictions. No execution-policy or machine PATH changes were made. Verified in a separate Windows PowerShell process with only persistent machine/user PATH entries: pnpm 11.25.0, frozen-lockfile offline installation (already up to date), and Next.js 16.4.6. README now documents initial pnpm installation and uses explicit `.cmd` commands for Windows; package upgrades may recreate the `.ps1` wrappers, so the documented `.cmd` commands are the durable fallback.

### Verification on the new Windows computer — 2026-11-22

- Installed Node.js 24.22.3 and pnpm 11.25.0 for the Windows user. Verified both tools using only persistent machine and user PATH entries. Installed project dependencies with `pnpm.cmd install --frozen-lockfile`.
- Type checking, lint, the production build, 12 unit tests and 10 Playwright scenarios passed. The build and browser checks used temporary SQLite directories.

### Remaining scope

- The local owner catalog and the Supabase adapter are available. A live Supabase project and Vercel target are needed for integration verification and publication.
- Boutique name/logo, real products/photos, contact details, delivery conditions and legal policies need owner approval. The working title and all mock data are labeled; drafts do not establish real business policies.
- One stock photo per demonstration product is available; the second gallery view is explicitly a crop of that same photo. Replace with actual multi-photo product galleries before launch.
- The local Lighthouse audit used simulated mobile throttling. A physical-device audit and measurements on the deployed origin remain open.
- Webpack is selected because Turbopack's PostCSS worker fails on this host. ESLint 9 is retained for official plugin peer compatibility despite its registry support warning; details and upgrade rationale are in `docs/ARCHITECTURE.md`.

## Shopping, catalog and admin — 2026-11-24

- [x] Save cart variants, quantities and favorites in the browser. Resolve listings, prices and stock against the current published catalog.
- [x] Add the protected category, collection and storefront settings editor, cover uploads, live public routes and the low-stock filter.
- [x] Add the Supabase catalog migration, allowlisted owner authentication, private media policies, cloud image upload and a read-only SQLite migration workflow before explicit import.
- [x] Verify the PostgreSQL migration against an isolated PostgreSQL engine with fixture Auth and Storage schemas. Check anonymous visibility, owner permissions, publication and concurrent version rejection.
- [x] Pass frozen dependency installation, formatting, type checking, lint, production build, 12 unit tests and 13 browser scenarios. Exercise the cloud catalog and media adapter against a local fixture API.
- [x] Audit the local production build with Lighthouse mobile simulation. Final performance scores were 85 for the homepage and 99 for the product page, with accessibility scores of 100 for both. The high-priority first product image reduced product LCP to 2.1 s. Homepage LCP remained 4.2 s and needs further measurement and tuning.
- [ ] Apply the migration to the owner's Supabase project. Verify live Auth and Storage, then import approved catalog records and deploy a Vercel preview.
- [ ] Confirm actual merchant information and run a final production-domain audit before enabling indexing.
- [ ] Decide the purchase flow and implement checkout, orders and payments as a separate milestone.
