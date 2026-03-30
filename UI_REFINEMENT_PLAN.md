# UI Refinement Plan

Date: 2026-03-18

Purpose: turn the current functional UI into a premium, reusable white-label interface that feels polished enough to sell repeatedly with only branding/content changes.

## Current progress

Started on 2026-03-18:
- shared design tokens and typography variables centralized in `src/index.css`
- public/app font selection routed through shared CSS variables in `src/constants.ts` and `src/ContactPage.tsx`
- admin and luxury root shells pointed at the shared font/canvas system in `src/Admin.tsx` and `src/LuxuryCollection.tsx`
- admin header, KPI cards, settings/media panels, and utility form styles started converging on shared section/panel/input patterns in `src/Admin.tsx`
- public shells, social fallbacks, shared footer patterns, and reusable section-heading primitives are now rolling across `src/ContactPage.tsx`, `src/FleetPage.tsx`, and `src/NourCoches.tsx`
- fleet listing cards now use a darker premium treatment that better matches the shared public shell and footer direction in `src/FleetPage.tsx`
- fleet headings and sales-section rhythm now use the shared section-heading primitives, bringing the route closer to the reusable public design system in `src/FleetPage.tsx`
- floating social actions now collapse into a centered mobile action bar on smaller screens across `src/ContactPage.tsx`, `src/FleetPage.tsx`, and `src/NourCoches.tsx`
- mobile nav bars and menu drawers now use tighter spacing on the main public routes, reducing top-of-screen density on phones in `src/ContactPage.tsx`, `src/FleetPage.tsx`, and `src/NourCoches.tsx`
- the homepage hero now uses the responsive hooks it was already styled for, improving mobile density for the hero content, search block, CTA row, and stat band in `src/NourCoches.tsx`
- the lower homepage sections now use tighter mobile spacing and stacking for why-us metrics, service/review cards, process steps, FAQ accordions, CTA actions, and blog cards in `src/NourCoches.tsx`
- the `/luxury` route now shares more of the responsive system, with a tighter mobile nav, hero, card grid, CTA, and modal layout in `src/LuxuryCollection.tsx`
- the `/luxury` route now pulls brand/logo/hero/contact values from runtime site settings, making it usable as a white-label premium module in `src/LuxuryCollection.tsx`
- admin settings now include a luxury-module toggle so the premium route can be enabled per client without code changes in `src/Admin.tsx` and `src/LuxuryCollection.tsx`
- admin settings now expose luxury-specific hero and CTA copy so premium messaging can be tailored per client in `src/siteSettings.ts`, `src/Admin.tsx`, and `src/LuxuryCollection.tsx`
- luxury hero stats are now settings-driven too, so the premium route headline block can be packaged differently per client in `src/siteSettings.ts`, `src/Admin.tsx`, and `src/LuxuryCollection.tsx`
- the luxury inventory now falls back to admin-managed promo cars before using static showcase data, reducing one more hardcoded slice in `src/LuxuryCollection.tsx`
- the admin now has a dedicated luxury inventory source, so the premium route no longer needs to piggyback on promo cars in `src/Admin.tsx` and `src/LuxuryCollection.tsx`
- route-level lazy loading and vendor chunk splitting now keep admin, blog, fleet, contact, and luxury code out of the initial homepage payload in `src/main.tsx` and `vite.config.ts`
- bundled starter data and uploads were reset to a neutral white-label baseline so new clients no longer inherit old branding or screenshots in `backend/db.json` and `public/uploads`
- admin now offers both `Demo Starter` and `Blank Starter` reset modes so onboarding can begin from a guided sample set or a minimal clean slate in `src/Admin.tsx`
- admin now surfaces a setup checklist with quick jumps to brand, inventory, contact, luxury, and blog sections for smoother handoff onboarding in `src/Admin.tsx`
- the luxury route now has dedicated SEO handling on both the client and website server, including title, description, canonical, sitemap coverage, and social preview metadata in `src/LuxuryCollection.tsx` and `website-server.cjs`
- admin login, save, reset, and logout flows now have a repeatable smoke test, giving the white-label handoff workflow a basic safety net while we keep refining UI in `scripts/admin-smoke-test.cjs`
- uploads plus the main public delivery surfaces now have repeatable smoke coverage too, including robots, sitemap, blog/luxury metadata, and key public routes in `scripts/platform-smoke-test.cjs`
- the smoke coverage now includes a few higher-risk edge cases too, such as blocked SVG uploads, auth checks on media endpoints, and the disabled-luxury path in `scripts/platform-smoke-test.cjs` and `website-server.cjs`
- admin sessions are now durable across server restarts, and the smoke suite verifies that persistence so the handoff workflow is more reliable in production-like storage setups
- the admin workflow now leaves a storage-backed audit trail for the key operational events, which helps support and handoff even before we design a nicer audit viewer UI
- the admin now exposes that audit trail in-product with a simple viewer/export panel, so support and handoff work no longer require opening storage files manually
- the admin smoke coverage now exercises in-use upload delete conflicts and malformed save payloads too, so the content workflow is better protected against messy real-world input
- the admin smoke suite now also verifies forced session expiry and oversized upload rejection, which helps the resale admin behave more predictably under production-style failure conditions
- the admin now includes a launch-readiness checklist, giving us a quicker final pre-go-live pass while the broader premium UI work continues
- the main booking flow now uses a dedicated step-by-step reservation wizard, so the WhatsApp lead handoff feels more guided and productized on home and fleet routes
- the booking wizard visual treatment now more closely matches the premium step-by-step mobile flow direction, with a cleaner header, progress rail, card selection states, and CTA bar in `src/BookingFlow.tsx`
- the shared reservation wizard is now wired across `src/NourCoches.tsx`, `src/FleetPage.tsx`, and `src/ContactPage.tsx`, so the WhatsApp handoff feels consistent on the main public routes
- the reservation flow is now more reusable too, because pickup agencies and delivery availability can be configured from admin instead of being fixed in code
- the reservation wizard now protects lead quality a bit better by validating the customer name and WhatsApp number before opening the final handoff
- the reservation flow now has browser smoke coverage too, so we can keep refining the wizard UI without losing the step flow or WhatsApp payload behavior
- the luxury page no longer makes a broken `/api/site` request, so the main public routes now browse cleanly during frontend verification
- the entry routing and booking flow typings have been tightened a bit too, reducing a few of the highest-value lint/risk issues without getting lost in the full legacy cleanup
- the public branding assets are lighter now too, because the shared logo/hero imports moved from large PNGs to smaller WebP files on the main routes
- the public media pass now also lazy-loads non-critical images so the site feels lighter while we keep refining visual polish
- the public nav now handles sale/home anchors more cleanly too, with smoother SPA hash scrolling and anchored sections landing below the fixed navbar instead of underneath it
- the main public image blocks now reserve space with aspect ratios and explicit dimensions, which makes the site feel steadier while blog, fleet, luxury, and homepage media load
- admin uploads now optimize client JPG/PNG/WebP images into lighter WebP files automatically, which helps preserve the premium feel after handoff instead of relying on every client asset being manually compressed
- the admin now also flags external image URLs in the main content editors, nudging users toward media-library uploads so post-handoff performance stays more consistent
- a follow-up browser QA pass on the main public routes and admin is now clean again after filtering `.gitkeep` out of the media library response
- the blog route is no longer a visual outlier now that the list and post pages share more of the premium shell, hero treatment, and footer language used elsewhere on the public site
- the fleet vehicle-detail modal now feels more aligned with the premium public system too, with a richer media card, cleaner status/meta hierarchy, and a more polished booking CTA block
- the contact route now behaves more like a lead-conversion page than a plain map page, with clearer contact methods, better hierarchy, and a stronger CTA path toward WhatsApp/call
- the main public CTA language is now more consistent too, with shared CTA/button primitives used across home, contact, luxury, blog, and the fleet detail modal, plus cleaned-up fleet sale/detail copy where placeholder text was still leaking through
- a focused desktop/mobile QA pass on the main routes is now clean too, and the luxury route no longer shows broken placeholder text, blocked remote images, or awkward single-card alignment in the starter demo
- the home mobile header now keeps its promo/brand/menu pieces in a cleaner layout, and the reservation lead step is more practical on phones because it now prioritizes name, phone, and rent-versus-buy intent instead of the old note-heavy finish

## Why this phase exists

The product is already becoming reusable on the data/settings side, but the visual system is still inconsistent:
- mixed font usage across public pages and admin
- many repeated inline styles with no shared token system
- inconsistent spacing rhythm between sections and routes
- the `/luxury` route uses a separate design language
- admin works, but it still feels dense and improvised

## UI-1 Design Foundation

Goal:
- create one shared design foundation before doing route-by-route polishing

Tasks:
1. Consolidate tokens into one source of truth
   Files: `src/index.css`, `src/nour-coches.css`, `src/Admin.tsx`
2. Define typography system for Arabic and Latin
   Files: `src/index.css`, `src/ContactPage.tsx`, `src/Admin.tsx`
3. Establish shared primitives for section/card/button/input spacing and radii
   Files: `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`, `src/Admin.tsx`

Definition of done:
- one clear token layer
- consistent font mapping
- reusable section/card/form/button patterns

## UI-2 Public Site Visuals

Goal:
- make the public-facing pages feel intentionally designed as one product

Tasks:
1. Normalize hero, CTA, and promo sections
   Files: `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`
2. Improve card consistency for fleet, blog, and info sections
   Files: `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/Blog.tsx`
3. Run a mobile-first polish pass on navigation, spacing, and tap targets
   Files: `src/NourCoches.tsx`, `src/FleetPage.tsx`, `src/ContactPage.tsx`, `src/Blog.tsx`

Definition of done:
- consistent section rhythm
- cleaner mobile behavior
- stronger perceived quality across all public routes

## UI-3 Admin UX

Goal:
- make the admin pleasant and trustworthy for client handoff

Tasks:
1. Introduce consistent form rows, labels, helper text, and field grouping
   File: `src/Admin.tsx`
2. Reduce visual density and improve hierarchy between sections
   File: `src/Admin.tsx`
3. Add more previews for branding/media-sensitive settings
   File: `src/Admin.tsx`

Definition of done:
- faster scanning
- less cognitive overload
- more confidence when editing brand assets and settings

## UI-4 White-Label Theming

Goal:
- let each client feel custom without redesigning from scratch

Tasks:
1. Add settings-driven accent colors and secondary color support
2. Evaluate optional font presets for Arabic/Latin branding
3. Decide whether `src/LuxuryCollection.tsx` becomes settings-driven or is removed from the core product

Definition of done:
- a client can feel visually distinct through settings
- theme changes stay within a controlled design system

## Immediate next UI targets

1. Consolidate the current color/spacing tokens
2. Audit and redesign the `/luxury` route decision
3. Improve admin settings/media sections visually
4. Run a public-site mobile polish pass
5. Keep homepage service cards compact on phone and route reservation intent through one vibrant, obvious entry point
6. Turn testimonials into a motion slider and keep conversion-process cues compact so the CTA does not repeat entire sections
7. Give promos, sale inventory, and fleet navigation clearer visual roles so users immediately understand the catalog structure
8. Refine promo/sale pages as true mobile catalog pages, not just reused desktop grids
- Added a dedicated gold `LUXURY` nav chip on the main public pages so the premium catalog is reachable directly from the primary navigation instead of only through homepage sections. `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/FleetPage.tsx`
- Removed duplicate promo entry flows from home/contact/fleet so the promo experience now routes only through the dedicated `/promos` page. `src/NourCoches.tsx`, `src/ContactPage.tsx`, `src/FleetPage.tsx`
