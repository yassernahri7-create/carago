# Carago White-Label Platform

This repo is being turned into a reusable car rental website that can be resold to multiple clients with minimal code changes.

Current product shape:
- Public website for fleet, contact, blog, and promotions
- Separate admin app with server-side authentication
- Shared JSON storage for content plus an uploads directory for client assets
- White-label settings for brand name, logo, hero image, address, and SEO defaults

## Local development

```bash
npm install
npm run dev:all
```

Services:
- Vite app: `http://localhost:5173`
- Website server/API: `http://localhost:3009`
- Admin server: `http://localhost:3109/admin`

Quality checks:
- Syntax/server check: `npm run check`
- Admin smoke test: `npm run smoke:admin`
- Platform smoke test: `npm run smoke:platform`
- Reservation smoke test: `npm run smoke:reservation`

## White-label workflow

Use the admin app to prepare each new client delivery:

1. Sign in at `/admin`.
2. Open `Settings` and update the brand name, Arabic brand name, tagline, address, email, canonical URL, and SEO defaults.
3. Upload the client logo and hero image from `Settings`.
4. Use `Media Library` to review uploaded assets, copy upload URLs, and delete unused files.
5. Prefer `/uploads/...` URLs over pasted external image links so client media stays auto-optimized.
6. Update `Main Fleet`, `Promotions`, `For Sale`, `Blog posts`, `Social links`, and `Phones`.
7. Save changes and verify the public site before delivery.

## Environment variables

See `.env.example`.

Common production values:
- `WEBSITE_PORT=3009`
- `ADMIN_PORT=3109`
- `ADMIN_USER=admin`
- `ADMIN_PASS=<strong-password>`
- `COOKIE_SECURE=true`
- `DATA_FILE=/app/storage/db.json`
- `UPLOADS_DIR=/app/storage/uploads`
- `SITE_URL=https://rentals.example.com`

## Deployment model

The project is designed for:
- one website service
- one admin service
- one shared persistent volume mounted at `/app/storage`

The storage volume contains:
- `db.json`
- uploaded images

On first boot, storage is seeded from `backend/db.json` and `public/uploads/`.

## Security status

Already implemented:
- Admin credentials are environment-based, not stored in `backend/db.json`
- Public `GET /api/data` returns sanitized public data only
- Admin writes and uploads require a server session cookie
- Admin sessions are now persisted in storage, so login survives an admin-server restart
- Admin actions now write to a storage-backed audit log for login, logout, save, reset, upload, delete, and rejected auth events
- Admin now includes an audit-log viewer/export workflow so recent activity can be reviewed without opening storage files manually
- Login attempts are rate-limited
- SVG uploads are blocked
- Uploaded JPG/PNG/WebP client assets are now automatically resized and converted to optimized WebP files on the admin upload path
- Admin now tracks unsaved changes and supports both `Demo Starter` and `Blank Starter` reset modes
- Admin now includes an onboarding checklist that guides first-time client setup after reset
- Admin now exposes luxury-specific SEO fields so the premium module can have its own title and description
- Admin login, session, save, reset, and logout flows now have a reusable smoke test script
- Uploads, sitemap, robots, blog metadata, luxury metadata, and key public routes now have a reusable platform smoke test
- Edge cases now covered in smoke tests include SVG upload rejection, auth protection on media endpoints, and luxury-disabled sitemap/metadata behavior
- Admin edge-case smoke coverage now includes upload delete conflicts for in-use files and malformed save payload sanitization
- Admin smoke coverage now also verifies forced session expiry and oversized upload rejection
- Reservation smoke coverage now drives the booking wizard in a real browser, checks validation errors, and confirms the WhatsApp payload opens correctly
- A browser console/network sweep on the main public routes is now clean after fixing the `/luxury` route to use the real public data endpoint
- The route bootstrap and booking flow also had a small hardening pass, including a dedicated `AppRouter` entry component and narrower typing inside `BookingFlow`
- The main bundled logo/hero assets now use much smaller WebP files on the public site, which is a practical deployment-readiness improvement for perceived load speed
- Non-critical public images now use lazy loading and async decoding, which helps first-load responsiveness on slower connections

Still planned:
- Persistent/shared session storage
- Audit trail for admin actions
- Deeper cleanup of legacy hardcoded content across all routes

## Docs

- Deployment details: `DEPLOYMENT.md`
- Resale roadmap and audit: `RESELLING_ROADMAP.md`
- UI/design refinement phase: `UI_REFINEMENT_PLAN.md`
- Launch go-live checklist and status: `LAUNCH_AUDIT.md`
