# PROJECT_SPEC.md
# Premium Women's Fashion E-Commerce

## 1. Project Overview

Build a modern, elegant, high-performance, mobile-first e-commerce website for a premium women's clothing boutique.

The store sells premium clothing, fashionable outfits, shoes, and accessories for women.

### Reference website
https://dressbystesha.ru/

Use the reference only for general inspiration:
- Editorial fashion photography
- Minimalist luxury aesthetics
- Large campaign banners
- Elegant typography
- Collection-based navigation
- Spacious product grids
- Clean product detail pages
- Smooth transitions

DO NOT reproduce the original website exactly. Create an independent design system, original layouts, and a distinctive brand identity.

### Primary goals
1. Create a visually sophisticated premium fashion website.
2. Deliver an exceptional mobile shopping experience.
3. Build a functional product catalog and shopping cart.
4. Enable customers to order via WhatsApp.
5. Provide a secure admin dashboard to manage inventory.
6. Make the architecture ready for online payment integration.

### Target audience
Women interested in fashionable, premium clothing.

Primary market: Bishkek, Kyrgyzstan.

Primary device: mobile phones.

Primary language: Russian.

Default currency: Kyrgyz som (KGS).

Brand name, logo, social links, contact numbers, and boutique address must be configurable.

---

## 2. Technology Stack

### Frontend
- Next.js 16, App Router
- React
- TypeScript (strict mode)
- Tailwind CSS 4
- shadcn/ui and Radix primitives
- Motion for React
- Lucide Icons

### Backend
- Next.js Server Components
- Server Actions
- Route Handlers where appropriate
- Supabase PostgreSQL
- Supabase Auth
- Supabase Storage

### Additional
- Zod for schema validation
- React Hook Form
- Zustand for local cart and wishlist state
- pnpm as package manager
- ESLint and Prettier
- Vitest and React Testing Library
- Playwright for end-to-end tests
- Vercel for deployment

Use stable and compatible package releases. Avoid deprecated APIs and experimental dependencies unless justified.

Use Server Components by default. Client Components should only be used where interactivity is necessary.

---

## 3. Design System

### Design philosophy

Create a premium editorial fashion aesthetic.

Keywords:
- Elegant
- Timeless
- Feminine
- Minimalist
- Refined
- Editorial
- Modern luxury

The design should feel like a real premium fashion brand, not a generic Shopify template or standard AI-generated landing page.

### Color palette

Use the following initial palette as configurable design tokens:

- Background: #FAF9F6
- Surface: #FFFFFF
- Primary text: #24211F
- Secondary text: #77716C
- Accent: #806B5A
- Muted surface: #F0ECE7
- Borders: #E7E2DC

Avoid excessive gradients, bright colors, and unnecessary shadows.

### Typography

Use a combination of:
- Elegant serif typography for editorial headings.
- Clean sans-serif typography for navigation, descriptions, and product details.

Recommended fonts:
- Cormorant Garamond for editorial titles.
- Manrope for UI elements and body text.

Both fonts must support the required Cyrillic characters. Provide fallbacks.

### Spacing and layout

- Generous whitespace.
- Consistent spacing system.
- Large editorial photography.
- Clean typography hierarchy.
- Subtle separators.
- Consistent image aspect ratios.
- Minimal border radii.
- No unnecessarily decorative components.

### Animations

Use Motion for React where animations improve the experience.

Implement:
- Subtle fade-in and translate animations.
- Smooth mobile menu transitions.
- Animated cart drawer.
- Product image crossfades.
- Hover effects on desktop.
- Smooth gallery interactions.
- Subtle staggered section reveals.

Rules:
- Prefer CSS transitions for simple interactions.
- Animate transforms and opacity.
- Avoid unnecessary scroll listeners.
- Respect prefers-reduced-motion.
- No intrusive animations.
- No heavy parallax effects.
- Keep animations subtle, ideally around 150–350 ms.

---

## 4. Mobile-First Requirements

The mobile experience is the highest priority.

Design and test the interface for:
- 320px
- 360px
- 375px
- 390px
- 430px
- 768px
- 1024px
- 1440px

### Mobile header

The header should contain:
- Hamburger menu
- Centered brand logo
- Shopping bag icon
- Cart item counter

A search function must also be easily accessible.

The header may become sticky on scroll, but must not occupy excessive screen space.

### Mobile navigation

Build an elegant full-screen or slide-out navigation panel.

Include:
- New arrivals
- Clothing
- Dresses
- Suits
- Outerwear
- Accessories
- Collections
- About
- Contacts

Use nested navigation where appropriate.

The menu must support touch gestures, keyboard navigation, and proper focus handling.

### Mobile catalog

- Two-column product grid by default.
- Consistent product image aspect ratio of 3:4.
- Clear product names and prices.
- Compact category navigation.
- Filter and sorting controls.
- Comfortable tap targets.
- No horizontal overflow.
- Smooth image loading.

### Mobile product page

- Large swipeable product gallery.
- Clear product information.
- Easy-to-select sizes and colors.
- Prominent Add to Cart button.
- Optional sticky purchase action.
- Expandable product information sections.
- Easy access to WhatsApp.

Do not allow sticky elements to overlap content or system safe areas.

---

## 5. Website Structure

### 5.1 Home Page — /

Create a premium editorial homepage with the following sections.

#### Section 1: Header
Clean navigation with logo and shopping tools.

#### Section 2: Hero Campaign
Large full-width campaign photography.

Include:
- Campaign title
- Short editorial description
- CTA: "Смотреть коллекцию"

Use a mobile-specific image crop when necessary.

The hero should feel immersive while maintaining fast loading performance.

#### Section 3: New Arrivals
Display 4–8 recently added products.

Use a horizontal product carousel on mobile where appropriate.

CTA: "Все новинки"

#### Section 4: Shop by Category
Display visually rich category tiles:
- Платья
- Костюмы
- Верхняя одежда
- Трикотаж
- Аксессуары

Each tile should include a photograph and category title.

#### Section 5: Featured Collection
Create an editorial collection banner with a strong visual hierarchy.

Include:
- Collection name
- Campaign image
- Short description
- Collection CTA

#### Section 6: Bestsellers
Display popular or featured products.

#### Section 7: Brand Story
A small editorial section introducing the boutique.

#### Section 8: Instagram / Social
Display a curated grid of boutique photos with a link to Instagram.

Do not require live Instagram API integration for MVP.

#### Section 9: Footer
Include:
- Catalog
- About
- Delivery information
- Returns
- Contacts
- WhatsApp
- Instagram
- Privacy policy

---

### 5.2 Catalog — /catalog

Display all active products.

Features:
- Category filtering
- Size filtering
- Color filtering
- Price range filtering
- Availability filtering
- Sorting by newest, price, and popularity where data exists
- Product count
- Clear/reset filters
- Loading and empty states

Filters must be reflected in URL query parameters when practical.

Use server-side pagination or a well-designed load-more interaction.

Do not fetch the entire catalog on the client.

---

### 5.3 Category — /catalog/[category]

Each category page should contain:
- Category title
- Optional category banner
- Short description
- Product grid
- Filters
- Sorting
- Pagination

Use SEO-friendly URLs and metadata.

---

### 5.4 Product Details — /product/[slug]

Each product page must contain:

#### Product gallery
- 4–6 photographs when available
- Main image
- Swipeable mobile gallery
- Thumbnail navigation on desktop
- Image zoom
- Image loading placeholders

#### Product information
- Product name
- Price in KGS
- Optional previous price
- Product description
- Available colors
- Available sizes
- Material
- Care instructions
- Availability status

#### Purchase interactions
- Select size
- Select color where applicable
- Quantity controls
- Add to cart
- Add to wishlist
- Contact via WhatsApp

Prevent purchasing unavailable variants.

#### Additional information
Collapsible sections:
- Описание
- Состав и уход
- Размерная сетка
- Доставка и возврат

#### Recommendations
Display related products from the same category or collection.

---

### 5.5 Collections

Routes:
- /collections
- /collections/[slug]

Create editorial collection landing pages.

Each collection should have:
- Cover image
- Title
- Optional description
- Associated products
- Collection-specific photography

---

### 5.6 Shopping Cart — /cart

Implement a functional shopping cart.

Features:
- Add products
- Remove products
- Update quantities
- Display selected size and color
- Calculate subtotal
- Show item count
- Preserve cart across page reloads
- Validate prices and stock server-side before order submission

Also implement a responsive cart drawer for quick access.

---

### 5.7 Checkout — /checkout

Initial checkout method: WhatsApp.

Customer fields:
- Full name
- Phone number
- Preferred delivery method
- Delivery address if required
- Optional comment

Display a complete order summary.

#### WhatsApp flow

1. Customer adds products to cart.
2. Customer opens checkout.
3. Customer fills required information.
4. Application validates products, variants, prices, and stock on the server.
5. Application creates an order in Supabase with a unique order number.
6. Order receives status `pending_contact`.
7. Application generates a prefilled WhatsApp message.
8. Customer is redirected to WhatsApp using the configured business number.

The message must contain:
- Order number
- Product names
- Selected variants and quantities
- Total price
- Customer details
- Delivery preference

Use the format:
https://wa.me/PHONE_NUMBER?text=ENCODED_MESSAGE

Use proper URL encoding.

Important: Opening WhatsApp does not confirm that the customer sent the message. Do not mark an order as confirmed or paid automatically.

Provide a fallback allowing customers to copy the order details if WhatsApp cannot be opened.

### Future payment support

Design checkout around a payment provider abstraction.

Future payment integration must support:
- Provider selection
- Payment session creation
- Server-side verification
- Webhook validation
- Idempotency
- Payment status tracking

Do not implement a fake payment flow or store credit card details.

---

### 5.8 Additional Pages

Create:
- /about
- /contact
- /delivery
- /returns
- /size-guide
- /privacy
- /terms
- /wishlist

All pages must use consistent layouts and typography.

Do not invent legal policies or unsupported business claims. Use clearly labeled editable draft content where required.

---

## 6. Admin Dashboard

Route: /admin

The admin dashboard must be separate from the public storefront and protected by authentication and authorization.

### Admin features

#### Overview
- Total products
- Active products
- New orders
- Recent orders
- Low-stock items
- Basic sales/order statistics based on real data

#### Product management
- Create product
- Edit product
- Delete/archive product
- Upload multiple images
- Reorder images
- Set main image
- Change price
- Configure sizes and colors
- Manage stock per variant
- Assign categories
- Assign collections
- Mark products as featured
- Publish/unpublish products

#### Category management
- Create categories
- Edit categories
- Upload category images
- Change display order

#### Collection management
- Create collections
- Edit collection descriptions
- Upload campaign banners
- Assign products to collections

#### Order management
- View orders
- View customer details
- Update order status
- Filter orders by status and date

Supported order statuses:
- pending_contact
- contacted
- confirmed
- processing
- completed
- cancelled

#### Store settings
Admin must be able to configure:
- Store name
- Logo
- WhatsApp number
- Instagram URL
- Contact information
- Homepage banners
- Featured collections
- Delivery information

### Admin design
Create a clean, functional dashboard with clear forms and tables.

The admin interface should also work on mobile devices, but prioritize efficiency and clarity over decorative animations.

---

## 7. Database Design

Use Supabase PostgreSQL.

Create appropriate relational schemas and migrations.

### Core tables

#### categories
- id
- name
- slug
- description
- image_path
- sort_order
- is_active
- created_at

#### products
- id
- name
- slug
- description
- price
- compare_at_price
- category_id
- material
- care_instructions
- is_active
- is_featured
- created_at
- updated_at

Store prices as integer amounts in KGS or using an appropriate exact numeric representation. Never use floating-point calculations for money.

#### product_images
- id
- product_id
- storage_path
- alt_text
- sort_order

#### product_variants
- id
- product_id
- sku
- size
- color
- stock_quantity
- is_active

#### collections
- id
- title
- slug
- description
- cover_image_path
- is_active
- sort_order

#### collection_products
- collection_id
- product_id
- sort_order

#### orders
- id
- order_number
- customer_name
- customer_phone
- delivery_method
- delivery_address
- comment
- subtotal
- total
- currency
- status
- payment_status
- created_at

#### order_items
- id
- order_id
- product_id
- variant_id
- product_name_snapshot
- variant_snapshot
- unit_price_snapshot
- quantity
- line_total

Order snapshots must preserve historical product information even if products are later edited.

#### store_settings
- key
- value
- updated_at

Create appropriate indexes, unique constraints, foreign keys, and timestamps.

Protect private customer data with Row Level Security.

---

## 8. Architecture and Security

### Security requirements
- Protect admin routes on the server.
- Never rely only on hidden navigation for authorization.
- Use Supabase Auth for admin login.
- Allow admin access only to explicitly authorized accounts.
- Enforce RLS for exposed database tables.
- Do not expose service-role credentials to the browser.
- Validate every server mutation with Zod.
- Restrict uploaded file types and sizes.
- Sanitize and validate user input.
- Apply reasonable rate limiting to public order creation.
- Never trust client-submitted prices, totals, or stock information.
- Do not publish private customer information.

### Inventory behavior

For MVP:
- Stock must be tracked per product variant.
- Cart quantity must not exceed available stock.
- Stock should be revalidated before order creation.
- A WhatsApp order must not automatically deduct inventory.
- Stock adjustment should happen through an explicit fulfillment or reservation policy.

### Data and configuration
- Use environment variables for secrets.
- Provide .env.example.
- Keep business configuration separate from code.
- Use database migrations.
- Include reproducible seed data.

---

## 9. Performance and SEO

### Performance
Target:
- Lighthouse Performance: 90+ on representative mobile tests where practical.
- LCP: 2.5 seconds or less.
- CLS: 0.1 or less.
- INP: 200 ms or less.

Evaluate with realistic network/device conditions.

Implement:
- next/image
- Responsive image sizes
- WebP/AVIF when supported
- Lazy loading below the fold
- Priority loading for the hero image
- Optimized fonts
- Minimal client-side JavaScript
- Appropriate caching and revalidation
- Accessible loading states

### SEO
- Semantic HTML
- Metadata per page
- Open Graph tags
- Product structured data
- Sitemap
- robots.txt
- Canonical URLs
- Clean slugs
- Descriptive image alt text

### Accessibility
- Keyboard navigation
- Focus states
- Accessible dialogs and menus
- Sufficient text contrast
- Reduced-motion support
- Proper form labels
- Appropriate touch target sizes

---

## 10. Project Folder Structure

Use a clear feature-oriented structure.

```text
src/
├── app/
│   ├── (store)/
│   │   ├── page.tsx
│   │   ├── catalog/
│   │   ├── product/[slug]/
│   │   ├── collections/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── wishlist/
│   │   ├── about/
│   │   ├── contact/
│   │   ├── delivery/
│   │   ├── returns/
│   │   ├── size-guide/
│   │   ├── privacy/
│   │   └── terms/
│   ├── admin/
│   │   ├── login/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── collections/
│   │   ├── orders/
│   │   └── settings/
│   ├── api/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── home/
│   ├── catalog/
│   ├── product/
│   ├── cart/
│   └── admin/
│
├── features/
│   ├── products/
│   ├── categories/
│   ├── collections/
│   ├── orders/
│   └── checkout/
│
├── lib/
│   ├── supabase/
│   ├── validations/
│   ├── utils/
│   └── config/
│
├── hooks/
├── stores/
├── types/
└── data/
    └── mock/

public/
├── images/
└── icons/

supabase/
├── migrations/
└── seed.sql

tests/
├── unit/
└── e2e/

docs/
├── DESIGN_SYSTEM.md
├── ARCHITECTURE.md
└── DEPLOYMENT.md

PROJECT_SPEC.md
AGENTS.md
TASKS.md
README.md
.env.example
```

Avoid unnecessary abstraction and deep folder nesting.

---

## 11. Development Phases

Work in sequential phases. Do not implement the entire project in one uncontrolled pass.

### Phase 1 — Foundation
- Initialize Next.js project.
- Configure TypeScript, Tailwind, linting and formatting.
- Establish design tokens.
- Create project layout.
- Build reusable UI primitives.
- Prepare responsive navigation.

### Phase 2 — Visual Storefront
- Implement homepage.
- Implement catalog layout.
- Implement product cards.
- Implement product detail layout.
- Implement collections.
- Add subtle animations.
- Polish mobile responsiveness.

Use realistic local mock data for this phase.

Do not block UI development on Supabase credentials.

### Phase 3 — Functional Store
- Add filters and sorting.
- Implement product variants.
- Implement wishlist.
- Implement persistent cart.
- Implement checkout form.
- Implement WhatsApp order flow.

### Phase 4 — Backend
- Configure Supabase.
- Create database migrations and RLS policies.
- Implement secure server operations.
- Connect products and orders.
- Implement image upload.
- Build admin authentication.

### Phase 5 — Admin Panel
- Product CRUD.
- Variant management.
- Categories and collections.
- Order management.
- Store settings.
- Campaign management.

### Phase 6 — Quality and Deployment
- Responsive testing.
- Functional testing.
- Accessibility checks.
- Performance optimization.
- SEO setup.
- Production build verification.
- Deployment preparation.

---

## 12. Testing and Acceptance Criteria

The MVP is complete when:

- All public pages are functional.
- The mobile design works correctly from 320px and above.
- No horizontal overflow exists.
- All navigation links work.
- The product catalog displays real or clearly identified mock data.
- Filters and sorting behave correctly.
- Product variants can be selected.
- Cart persists after reload.
- Order totals are validated on the server.
- WhatsApp ordering generates correct messages.
- Submitted orders are stored when the backend is configured.
- Admin authentication is secure.
- Unauthorized users cannot modify products or orders.
- Admin can create, update, and publish products.
- Image uploads work.
- Empty, loading, and error states are handled.
- Keyboard navigation and reduced motion are supported.
- Type checking, linting, tests, and production build pass.

Never claim a feature is complete unless it has been implemented and verified.

---

## 13. Instructions for Codex

You are the lead full-stack developer and UI engineer.

Your primary responsibility is to create a real, maintainable, premium e-commerce application with exceptional visual quality and mobile usability.

Rules:

1. Read PROJECT_SPEC.md before implementation.
2. Inspect the existing repository before making changes.
3. Create AGENTS.md, TASKS.md, DESIGN_SYSTEM.md, and ARCHITECTURE.md.
4. Establish the architecture before adding complex functionality.
5. Break each development phase into small, verifiable tasks.
6. Implement one phase at a time.
7. Prioritize mobile layouts before desktop layouts.
8. Use reusable components and strongly typed code.
9. Avoid unnecessary dependencies.
10. Never introduce fake functionality disguised as real functionality.
11. Use mock data only where explicitly appropriate.
12. Never commit secrets or credentials.
13. Verify functionality through tests and builds.
14. Update TASKS.md after each completed task.
15. Keep the project runnable after each development phase.
16. Do not invent customer contact details, legal information, branding assets, or payment credentials.
17. Do not directly copy original website assets, code, or distinctive branding.

### First assignment

Start with Phase 1 and Phase 2 only.

First:
- Inspect the repository.
- Establish project architecture.
- Create design documentation.
- Implement the mobile-first design system.
- Build the homepage, navigation, catalog, and product detail interface using realistic mock products and placeholder images.
- Ensure polished responsive behavior.
- Run lint, type checks, and build.
- Report completed tasks and remaining issues.

Do not start Supabase integration or the admin dashboard until the initial storefront design has been implemented and reviewed.

The storefront should look like a thoughtfully art-directed luxury fashion boutique, rather than a generic e-commerce starter template.
