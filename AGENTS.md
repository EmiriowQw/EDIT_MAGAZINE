# Project instructions

- Read PROJECT_SPEC.md and TASKS.md before changing the project.
- Current scope includes the responsive storefront, persistent selections, catalog and owner administration, and cloud deployment preparation. Keep checkout, orders, payments and WhatsApp ordering deferred until the owner selects the purchase flow.
- Use Next.js App Router, strict TypeScript, Tailwind CSS 4 and pnpm. Prefer Server Components.
- Keep reusable business settings in src/lib/config/store.ts and typed mock content in src/data/mock.
- Never invent boutique contacts, business policies or real inventory. Clearly identify demo products and policy drafts.
- Preserve semantic HTML, visible keyboard focus, accessible dialogs, 44px touch targets and reduced motion.
- Use integer KGS amounts; never accept client prices as authoritative in later checkout work.
- Update TASKS.md after each milestone. Run typecheck, lint, tests and production build before reporting completion.
- Never commit credentials or generated build output.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
