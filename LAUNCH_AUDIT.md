# Launch Audit

Date: 2026-03-19

Status: ready for a controlled launch

## Why this is launchable now

- Core white-label admin/settings flow is in place
- Home, fleet, contact, blog, luxury, and car-detail routes now have server-side metadata coverage
- Admin has both onboarding and launch-readiness checklists
- Admin sessions survive restarts in the current shared-storage deployment model
- Audit logs exist and can be reviewed/exported from the dashboard
- Smoke coverage now includes:
  - login/logout/session persistence
  - forced session expiry
  - upload type and size rejection
  - in-use upload delete conflicts
  - malformed payload sanitization
  - robots, sitemap, uploads, and launch-critical public metadata

## What to do before pointing the live domain

1. In admin, complete the `Launch Readiness Checklist`
2. Set `SITE_URL` and confirm `settings.siteUrl` matches the real production domain
3. Upload the final client logo and hero image
4. Fill the primary phone, email, and at least one public contact channel
5. Review fleet inventory and confirm pricing/content
6. Publish at least one real blog post or intentionally leave blog out of navigation/content strategy
7. Run:
   - `npm run smoke:admin`
   - `npm run smoke:platform`
   - `npm run build`

## Remaining cautions

- This is ready for a first launch or controlled client delivery, not yet a fully polished mass-resale package
- Some legacy/hardcoded marketing text still exists in older content sources
- Audit logs do not yet have filtering/retention controls
- Sessions are file-backed, which is fine for the current shared-volume setup but not ideal for distributed multi-instance hosting
- Lint debt and legacy files still exist, even though build/check/smoke coverage is in a much better place

## Recommended next work after launch

1. Finish metadata/SEO polish for every remaining marketing surface
2. Add audit filtering/search and retention policy
3. Continue the premium UI refinement pass
4. Reduce legacy code/lint debt so the product is easier to maintain across many clients
