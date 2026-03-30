# Resellability Audit and Roadmap
Date: 2026-03-18

Goal: turn this car rental website into a reusable white-label product that can be sold to multiple clients by changing admin settings, uploads, and content instead of editing code.

## Progress log

2026-03-18
- Added a reusable `settings` model to the stored site data and sanitization layer. `backend/site-store.cjs`, `src/siteSettings.ts`, `src/constants.ts`
- Added an Admin `Settings` section for brand identity, SEO defaults, logo upload, and hero image upload. `src/Admin.tsx`
- Wired the public site, fleet page, contact page, and blog to runtime brand, logo, hero, and location values. `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`, `src/Blog.tsx`, `website-server.cjs`
- Fixed blog SEO/runtime metadata and added `SITE_URL` to `.env.example`. `src/Blog.tsx`, `website-server.cjs`, `.env.example`
- Added dirty-state tracking, reset-to-default content, top-level payload sanitization, login throttling, and safer upload types. `src/Admin.tsx`, `backend/site-store.cjs`, `admin-server.cjs`, `backend/server-common.cjs`
- Added an Admin `Media Library` with upload listing, copyable URLs, delete flow, and automatic refresh after new uploads. `src/Admin.tsx`, `admin-server.cjs`, `backend/site-store.cjs`
- Added stronger settings validation plus basic blog HTML sanitization on write. `backend/site-store.cjs`
- Added settings-driven map support and removed client-specific social fallbacks from the contact page. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/ContactPage.tsx`
- Started UI-1 design foundation by consolidating shared tokens and centralizing the main font system in the global stylesheet. `src/index.css`, `src/constants.ts`, `src/ContactPage.tsx`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`
- Continued UI-1 inside the admin by unifying the header, KPI cards, settings/media panels, and shared form styling patterns. `src/Admin.tsx`
- Continued UI-2 on the public site by moving the main routes onto shared public shells/footer patterns and removing hardcoded social fallbacks from fleet/home. `src/index.css`, `src/ContactPage.tsx`, `src/FleetPage.tsx`, `src/NourCoches.tsx`
- Polished the fleet cards toward the shared premium dark visual system so the inventory view feels closer to the reusable brand direction. `src/FleetPage.tsx`
- Finished the fleet page heading/section cleanup so inventory and sale sections now follow the shared public section rhythm more closely. `src/FleetPage.tsx`
- Started the mobile polish pass by turning floating social actions into a tighter bottom action bar on phones across the main public routes. `src/ContactPage.tsx`, `src/FleetPage.tsx`, `src/NourCoches.tsx`
- Tightened mobile nav and menu-drawer spacing across the main public routes to reduce crowding at the top of the screen on smaller devices. `src/ContactPage.tsx`, `src/FleetPage.tsx`, `src/NourCoches.tsx`
- Wired the homepage hero into the existing mobile responsive system so hero spacing, search fields, CTA grouping, and stats compress more cleanly on phones. `src/NourCoches.tsx`
- Tightened the lower homepage sections for mobile so the why-us block, service/review cards, process steps, FAQ accordion, CTA buttons, and blog teaser stack more cleanly on phones. `src/NourCoches.tsx`
- Brought the `/luxury` route closer to the shared responsive design system with mobile improvements for the nav, hero, collection cards, CTA, and detail modal. `src/LuxuryCollection.tsx`
- Wired the `/luxury` route to runtime settings and admin-managed contact data so branding, hero media, and WhatsApp actions no longer depend on hardcoded values. `src/LuxuryCollection.tsx`
- Added a settings-driven luxury-module toggle so `/luxury` can be included or hidden per client package from admin. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`
- Added luxury-specific settings for hero text and CTA copy so the premium route can be branded and packaged differently for each client without code edits. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`
- Added editable luxury hero stats so the premium route top section is now mostly admin-driven rather than fixed in code. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`
- Wired the luxury inventory to reuse admin-managed promo cars when available, so premium showcases can start from real content instead of only hardcoded examples. `src/LuxuryCollection.tsx`
- Added a dedicated `luxuryCars` content source so `/luxury` can be curated independently from promos in admin and storage. `src/constants.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`
- Split the frontend into lazy route chunks plus shared vendor bundles so the initial entry dropped from one large app bundle to smaller route-specific files. `src/main.tsx`, `vite.config.ts`
- Verification: `vite build` now outputs route chunks like `NourCoches`, `FleetPage`, `Admin`, `Blog`, and `LuxuryCollection` separately, with shared `react-vendor` and `motion-vendor` bundles instead of one ~645 kB application chunk.
- Replaced the bundled database with neutral starter inventory, starter blog content, generic contact details, and white-label defaults so fresh installs begin from a reusable baseline. `backend/db.json`
- Cleared bundled uploaded screenshots and client-specific media from the starter package, leaving an empty `public/uploads` directory with `.gitkeep`. `public/uploads`
- Added separate `Demo Starter` and `Blank Starter` reset flows in admin so onboarding can begin from either sample content or a nearly empty package. `src/Admin.tsx`, `admin-server.cjs`, `backend/site-store.cjs`
- Added an onboarding checklist in admin so new client setup is guided instead of relying on memory after a reset. `src/Admin.tsx`
- Added luxury-specific SEO fields and server-side metadata injection so `/luxury` is more packaging-ready for search and social sharing. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/LuxuryCollection.tsx`, `website-server.cjs`
- Added an isolated admin smoke test that boots the admin server against temporary storage and verifies login, session, save, reset, and logout flows. `scripts/admin-smoke-test.cjs`, `package.json`
- Added a platform smoke test that verifies uploads, media listing, public file serving, `robots.txt`, `sitemap.xml`, and key public routes plus blog/luxury metadata against temporary storage. `scripts/platform-smoke-test.cjs`, `package.json`
- Extended the platform smoke test to cover SVG upload rejection, auth-protected media endpoints, and the luxury-disabled path so sitemap and server metadata stay consistent when the premium module is turned off. `scripts/platform-smoke-test.cjs`, `website-server.cjs`
- Replaced the in-memory session map with a storage-backed session file so admin logins survive an admin-server restart within the shared storage volume. `backend/server-common.cjs`
- Extended the admin smoke test to verify session persistence across a real admin-server restart. `scripts/admin-smoke-test.cjs`
- Added a storage-backed admin audit log for login/logout/save/reset/upload/delete activity plus rejected auth events. `backend/server-common.cjs`, `admin-server.cjs`
- Extended the admin smoke test to verify that the audit log is actually written with the expected action trail. `scripts/admin-smoke-test.cjs`
- Added an authenticated audit-log API and a new admin audit viewer/export section so recent activity can be reviewed directly from the dashboard. `admin-server.cjs`, `src/Admin.tsx`
- Extended the admin smoke test to cover upload delete conflicts for in-use assets and malformed save payloads, confirming that sanitization stays safe under messy input. `scripts/admin-smoke-test.cjs`
- Extended the admin smoke test again to cover forced session expiry and oversized upload rejection, so auth timeout behavior and upload limits are now verified too. `scripts/admin-smoke-test.cjs`
- Added a launch-readiness checklist in admin plus a dedicated launch audit document to support a faster go-live decision. `src/Admin.tsx`, `LAUNCH_AUDIT.md`
- Added server-side metadata coverage for home, fleet, contact, and car-detail pages, and expanded the platform smoke test to verify those launch-critical routes. `website-server.cjs`, `scripts/platform-smoke-test.cjs`
- Replaced the old one-shot booking modal on the main reservation surfaces with a multi-step reservation wizard that collects duration, dates, pickup mode, address, and lead info before opening WhatsApp. `src/BookingFlow.tsx`, `src/NourCoches.tsx`, `src/FleetPage.tsx`
- Refined the new reservation wizard UI so it feels closer to a premium app-style flow, with stronger stepper hierarchy, card-based selections, and a more intentional WhatsApp confirmation footer. `src/BookingFlow.tsx`
- Extended the new reservation wizard to `ContactPage` and removed leftover legacy booking state there, so the main public reservation surfaces now share the same lead flow. `src/ContactPage.tsx`
- Added admin-managed booking configuration for delivery enable/disable and multi-agency pickup options, then wired those settings into the shared reservation wizard across the public routes. `src/siteSettings.ts`, `backend/site-store.cjs`, `src/Admin.tsx`, `src/BookingFlow.tsx`, `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`
- Added client-info validation inside the shared reservation wizard so weak names and invalid WhatsApp numbers are blocked before the lead is sent. `src/BookingFlow.tsx`
- Added a browser-level reservation smoke test that boots Vite plus admin against temporary storage, walks the booking wizard, verifies validation messages, and confirms the WhatsApp handoff payload. `scripts/reservation-smoke-test.cjs`, `package.json`, `vite.config.ts`
- Fixed the luxury-route frontend data fetch to use the real public data endpoint, removing browser-side `404 /api/site` errors from the live pages. `src/LuxuryCollection.tsx`
- Reduced high-value frontend lint/risk in the app bootstrap by moving route selection into a dedicated `AppRouter` component and replacing the booking-flow `any` props with narrower typed values. `src/AppRouter.tsx`, `src/main.tsx`, `src/BookingFlow.tsx`
- Replaced the heavy bundled PNG brand/hero assets used on the public site with much smaller WebP versions and fixed logo links that were still pointing to `#` instead of `/`, improving load weight and navigation polish ahead of deployment. `src/assets/logo.webp`, `src/assets/g63.webp`, `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/FleetPage.tsx`, `src/LuxuryCollection.tsx`, `src/Blog.tsx`, `src/App.tsx`
- Added `loading=\"lazy\"` and `decoding=\"async\"` to non-critical public images across blog, fleet, luxury, contact, and homepage sections so below-the-fold media has a lighter footprint during first navigation. `src/Blog.tsx`, `src/FleetPage.tsx`, `src/LuxuryCollection.tsx`, `src/ContactPage.tsx`, `src/NourCoches.tsx`
- Tightened public anchor/navigation behavior by routing the sale CTA to `/fleet#forsale`, adding smooth hash scrolling where the SPA needed it, and giving anchored sections top scroll margin so fixed nav no longer lands on clipped headings. `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`
- Added explicit image dimensions and aspect-ratio placeholders to the main public media blocks so fleet, blog, luxury, and homepage cards reserve space before images decode, reducing layout shift during loading. `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/LuxuryCollection.tsx`, `src/Blog.tsx`
- Added upload-time image optimization so admin JPG/PNG/WebP assets are resized to a sane maximum and stored as WebP, reducing the real-world speed risk from oversized client media. `backend/server-common.cjs`, `admin-server.cjs`, `scripts/platform-smoke-test.cjs`, `package.json`
- Added admin-side guidance for pasted/external image URLs so settings, vehicle editors, and blog covers clearly nudge users toward `/uploads/...` media-library assets for faster delivery. `src/Admin.tsx`, `README.md`
- Ran another browser QA sweep across the main public routes plus admin login, then fixed the media-library `.gitkeep` leak so admin no longer triggers a `404 /uploads/.gitkeep` request after login. `backend/site-store.cjs`
- Started the next visual-consistency pass by redesigning the blog list and blog-post pages to use the shared premium shell, stronger hero/header treatment, reusable footer language, and more polished article/cards. `src/Blog.tsx`
- Continued the visual-consistency pass on the fleet detail experience so the rental-car modal now matches the premium site language more closely with a stronger media panel, cleaner spec cards, status pills, and a better pricing/booking block. `src/FleetPage.tsx`
- Refined the contact page into a stronger premium conversion layout with a richer intro panel, clearer contact-action cards, stronger location/map presentation, and a more actionable final CTA block. `src/ContactPage.tsx`
- Ran a cross-site consistency sweep on the public CTAs and fleet detail experience by adding shared CTA/button primitives, aligning the home/contact/luxury/blog action blocks, and cleaning up the fleet sale/detail copy placeholders that were breaking the premium feel. `src/index.css`, `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/LuxuryCollection.tsx`, `src/Blog.tsx`, `src/FleetPage.tsx`
- Ran a desktop/mobile browser QA sweep across `/`, `/fleet`, `/contact`, `/blog`, and `/luxury`, then fixed the last visible luxury-route issues by adding fallback copy for corrupted starter content, removing remote fallback images, and centering the single-card demo layout. `src/LuxuryCollection.tsx`
- Tightened the home-page mobile header so brand/promo/menu elements stay in place on phones, and simplified the reservation lead step to focus on name, phone, and rent-versus-buy intent while keeping the WhatsApp flow intact. `src/NourCoches.tsx`, `src/BookingFlow.tsx`
- Rewrote `README.md` and `DEPLOYMENT.md` around the white-label workflow instead of one specific client.
- Verification: `npm.cmd run check` passed, `npm.cmd run build` passed, `npm.cmd run smoke:admin` passed, `npm.cmd run smoke:platform` passed. `npm.cmd run lint` still fails because of a large pre-existing lint backlog in legacy files.
- Browser verification: a Playwright console/network sweep across `/`, `/fleet`, `/contact`, and `/luxury` now reports no browser errors after the luxury-route fetch fix.

## Current snapshot

What is working well now:
- One shared settings model controls brand name, logo, hero image, address, email, canonical URL, and default SEO copy.
- Public/admin architecture is already split in a way that fits resale delivery.
- Admin can now manage content with save/reset behavior and inspect uploaded media.
- Upload-backed branding means many client changes no longer need a redeploy.
- The main go-live routes now have stronger metadata coverage and a clearer launch checklist.
- The main reservation entry points now guide users through a clearer step-by-step lead flow before handing off to WhatsApp.

Biggest remaining blockers to a 100 percent reusable product:
- Several pages still contain hardcoded client/location content outside the settings model.
- The visual system is still fragmented across inline styles, inconsistent font usage, and route-specific design languages.
- There is still legacy code and lint debt that makes maintenance harder than it should be.

## Priority blockers by area

### 1. White-label content coverage

High priority:
- `src/ContactPage.tsx`
  The Google Maps embed and some location copy are still tied to a specific business/location.
- `src/constants.ts`
  Large marketing text blocks still mention specific cities, airports, and services that the current runtime replacement does not fully neutralize.

### 2. Seed data and onboarding

Medium priority:
- `src/Admin.tsx`
  Add a fuller onboarding wizard or checklist so first-time setup feels intentional after choosing `Demo Starter` or `Blank Starter`.
- `backend/db.json`
  The starter dataset is now neutral, but we may still want separate starter presets by business size or package tier.

### 3. Security and reliability

High priority:
- `backend/server-common.cjs`
  Sessions are now persistent across restarts, but the current file-backed approach is still best suited to a single shared storage volume rather than a distributed multi-instance deployment.
- `admin-server.cjs`
  Audit logging and a basic viewer now exist, but there is still no retention/rotation policy or filtering/search beyond the latest entries.

### 4. Maintainability

Medium priority:
- `src/config.ts`
  Legacy hardcoded branding remains as a confusing second source of truth.
- `src/App.tsx`
  Legacy content and unrelated code paths increase confusion and lint noise.
- `src/NourCoches.js`
  Legacy duplicate file still contributes to lint/build maintenance risk.

### 5. Documentation and packaging

Medium priority:
- `README.md`
  Now updated for the white-label workflow, but it still needs a future "new client checklist" linked to a neutral seed package.
- `DEPLOYMENT.md`
  Now generic, but it should eventually include exact Coolify screenshots/steps if this becomes a real sales workflow for non-technical operators.

### 6. UI refinement and design system

High priority:
- `src/index.css`, `src/nour-coches.css`, `src/Admin.tsx`
  Tokens, spacing, and typography are still spread across multiple styling approaches, which makes white-label theming harder than it should be.
- `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`, `src/Blog.tsx`
  The public pages need a shared spacing rhythm, stronger mobile consistency, and more intentional section/component primitives.
- `src/LuxuryCollection.tsx`
  The luxury route uses a completely separate visual language and is the most obvious design outlier in the product.
- `src/App.tsx`, `src/App.css`, `src/NourCoches.js`, `src/config.ts`
  Legacy UI files still muddy the source of truth for the product design system.

## Milestone roadmap

### Milestone 1: Core settings and branding control

Completed:
- Settings model introduced in stored data
- Admin settings editor shipped
- Brand/logo/hero wiring applied to core public surfaces

Remaining:
- Add richer settings coverage for map embed, business hours, theme colors, and legal/footer content
- Finish removing hardcoded location strings outside the current replacement helpers

### Milestone 2: Admin UX and content workflow

Completed:
- Dirty-state warning before leaving
- Save button state and reset action
- Media library list/delete/copy flow

Remaining:
- Richer blog editing experience
- Optional autosave or revision history
- Safer workflows for replacing referenced uploads in bulk

### Milestone 3: SEO and marketing readiness

Completed:
- Blog metadata is now settings-aware
- `SITE_URL` is documented and used for sitemap/blog metadata
- Home, fleet, contact, luxury, and car-detail routes now have server-side metadata coverage

Remaining:
- JSON-LD for LocalBusiness and vehicles
- Sitemap coverage for all important non-blog routes

### Milestone 4: Security and reliability hardening

Completed:
- Removed plaintext password logging
- Added login throttling
- Blocked SVG uploads
- Added stronger payload sanitization
- Added basic HTML cleanup for blog post content
- Added storage-backed admin sessions that survive restarts
- Added storage-backed admin audit logs for key admin actions

Remaining:
- Audit log filtering/search plus retention/rotation policy
- Deeper validation for social links, phone formats, and richer content fields
- Optional move from file-backed sessions to a centralized shared session service for multi-instance hosting

### Milestone 5: Productization and packaging

Remaining:
- Add one or two smoke checks for session rotation or cookie tampering if we want even deeper auth coverage
- Decide whether `/luxury` is part of the product or a removable optional module

### Milestone 6: UI refinement and premium polish

Goal:
- Turn the current functional UI into a coherent, premium white-label product with a reusable design foundation.

Tracks:
- UI-1 Design Foundation
  Consolidate design tokens, define typography rules for Arabic/Latin, and introduce shared spacing/component primitives.
- UI-2 Public Site Visuals
  Normalize hero, fleet cards, promo sections, CTAs, and mobile layouts across the public routes.
- UI-3 Admin UX
  Improve form hierarchy, section grouping, and preview affordances so the admin feels like part of the product, not just an internal tool.
- UI-4 White-Label Theming
  Make accent colors, optional fonts, and remaining route-specific visuals settings-driven where appropriate.

## Suggested next implementation order

1. Decide whether this product needs a centralized session service beyond the new file-backed persistence.
2. Add audit-log filtering/search and retention policy.
3. Continue removing hardcoded location/marketing text from `src/constants.ts` and remaining public sections.
4. Add a few optional auth-edge smoke checks for cookie tampering or session rotation.
5. Keep advancing the UI refinement plan until the public/admin surfaces feel like one product.
6. Keep the homepage reservation entry focused on one strong CTA instead of scattered phone buttons, especially on mobile.
7. Keep testimonials and conversion sections animated and compact so the homepage feels premium on phone, not static or repetitive.
8. Split promos and cars-for-sale into their own public pages so nav, SEO, and client packaging stay cleaner.
9. Keep dedicated catalog pages mobile-first, with centered single-card layouts and stronger header hierarchy.

## Definition of done for resale

- All brand, contact, and main visual elements are editable from admin settings.
- No public route depends on a previous client's brand or city in source code.
- Seed content is neutral or intentionally blank.
- Admin auth is safe for production deployment and resilient across restarts.
- A new client handoff can be completed through admin plus environment variables without source edits.
- Added a dedicated `LUXURY` nav entry across the main public routes so the premium catalog is accessible as a simple first-class page from the website navigation. `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/FleetPage.tsx`
- Removed the legacy promo banner/button/modal flows and kept `/promos` as the single promo entry point across the public site. `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/FleetPage.tsx`
