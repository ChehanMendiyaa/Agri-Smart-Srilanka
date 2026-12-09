STALE - snapshot from another project state. Do not use.

# Responsive Testing Report

## Automated coverage

The responsive Playwright scenario covers the four seeded portal dashboards (farmer, buyer, government and admin) and the public landing at 320, 360, 375, 390, 414, 768, 1024, 1280, 1440 and 1920 CSS pixels. It also visits farmer weather, market-price and disease screens, checks public Sinhala/Tamil section headings and language persistence, and exercises anonymous access. This is representative route coverage, not a width-by-width test of all 26 routes.

## Manual visual review

No screenshot-based/manual visual review was completed in this implementation pass. Automated root overflow checks do not detect clipping inside every chart, table, map, modal or Sinhala/Tamil string. There is no visual acceptance claim for every route at every breakpoint. Keyboard and screen-reader checks are also incomplete.

## Known follow-up

- Extend viewport assertions to all farmer/buyer/government/admin pages and login/registration.
- Inspect data tables, Recharts, Leaflet maps, file upload and modals at 320px and tablet widths.
- Test Sinhala and Tamil content wrapping per route, including dynamic API/AI text.
- Review keyboard focus order, screen reader output and contrast at each portal.
