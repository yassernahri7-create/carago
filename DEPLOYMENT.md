# Coolify Deployment

This project is intended to run as a reusable white-label product with separate public and admin services.

## Domains

Recommended pattern:
- Website: `rentals.example.com`
- Admin: `admin.rentals.example.com`

## DNS

Point both domains to the same server IP:
- `A rentals -> <server-ip>`
- `A admin.rentals -> <server-ip>`

## Coolify setup

Create one application from this repository using Docker Compose.

Required environment variables:
- `WEBSITE_PORT=3009`
- `ADMIN_PORT=3109`
- `PRODUCT_DOMAIN=rentals.example.com`
- `ADMIN_DOMAIN=admin.rentals.example.com`
- `ADMIN_USER=admin`
- `ADMIN_PASS=<strong-password>`
- `COOKIE_SECURE=true`
- `DATA_FILE=/app/storage/db.json`
- `UPLOADS_DIR=/app/storage/uploads`
- `SITE_URL=https://rentals.example.com`

Useful local/dev fallback:
- `DEV_FRONTEND_URL=http://localhost:5173`

## Persistent storage

Mount one persistent volume at `/app/storage`.

It stores:
- `db.json`
- uploaded client media

On first deployment, the app seeds storage from:
- `backend/db.json`
- `public/uploads/`

## First client handoff checklist

After deployment:

1. Log in to `/admin`.
2. Update `Settings` with the client branding, address, SEO defaults, and canonical URL.
3. Upload the client logo and hero image.
4. Review assets in `Media Library`.
5. Replace the seed fleet, sales cars, blog posts, phones, and social links.
6. Verify the public website and blog metadata on the production domain.

## Auto deploy

GitHub Actions can trigger Coolify if these secrets exist:
- `COOLIFY_WEBHOOK_PROD`
- `COOLIFY_TOKEN_PROD`

## Current follow-ups

Still recommended before broad resale:
- move admin sessions to a shared store
- neutralize the bundled seed content
- finish settings-driven cleanup for remaining hardcoded location pages
