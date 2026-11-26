# UI/UX redesign notes

## Initial audit

- The application has 26 routed pages and a shared authenticated shell. Existing API-backed page workflows and role layouts remain the source of truth.
- The public landing page loaded three interactive demo modules in addition to the hero and stakeholder sections. The demos repeated crop, disease and forecast concepts, and the hero repeated demo data plus unsupported vanity metrics.
- `QuickRoleSwitcher` was a demo-only floating control mounted at the root. It was removed from the production layout and deleted; portal navigation remains in the authenticated shell.
- `/dev/ui` already returns `notFound()` in production. That guard was retained.
- The portal shell rendered the account summary and language control in both the sidebar and desktop top bar. Desktop now uses the top bar once; mobile keeps account and language context inside the drawer. Notifications appear once per breakpoint.
- `Bell` and `Search` are used by the navigation icon map (`/farmer/notifications` and `/buyer`), so those imports were retained.
- Footer source labels were raw strings in a component and are now locale dictionary entries. They preserve the sources already documented by the project.

## Removed or consolidated in phase 1

- Removed the root `QuickRoleSwitcher` mount and component.
- Removed the three landing interactive demo modules and their mounts.
- Removed the hero demo-data panel, decorative blur layers, dotted overlay and three vanity metrics. The hero now has two actions and a lightweight static contour illustration with no numeric claims.
- Replaced the challenge-card section with a translated six-item feature overview and a short source/status note.
- Consolidated duplicate desktop shell account/language/notification controls while preserving the mobile drawer and bottom navigation.

## Remaining review

Route-specific page layouts still need visual review. Contrast, keyboard traversal, screen-reader output and Sinhala/Tamil wrapping need manual QA. Existing backend and API workflows are outside this frontend phase and were not modified.

## Design system and workflow refinements

- Established warm neutral surfaces, forest primary, harvest and water accents, role accents, semantic chart colors, shared radii, typography and reduced-motion behavior. Added the tokens to Tailwind and documented checked contrast pairs in `docs/FRONTEND_DESIGN_SYSTEM.md`.
- Updated shared cards, buttons, fields, tables, badges, dialogs, stats, chart styling, filter bar and skeleton variants. Shared controls now localize recognized static labels through the page-copy catalog; the i18n test scans common page, form, button, table and select labels.
- Refined the login page into a desktop split layout while keeping its authentication requests and validation flow intact. The portal shell keeps the desktop sidebar at wide viewports and uses the drawer and bottom navigation below that breakpoint.
- Removed invented starting values from farmer, buyer, government and admin forms. Recommendation requests wait for complete farm inputs; farm and market forms no longer silently submit fallback coordinates, land size or market selections. Admin CSV inputs no longer contain fabricated example market records.
- Kept existing selected listing and saved-farm values where they are sourced from live records. API routes, auth, models, services and contracts were not changed.

## Route coverage

The shared design tokens, UI primitives and role shell apply to all routed screens. Targeted workflow refinements were made on the listed routes; the table does not imply that every page received an individual visual redesign or manual device audit.

| Area | Routes |
| --- | --- |
| Public and auth | `/`, `/login` |
| Farmer | `/farmer`, `/farmer/my-farm`, `/farmer/crop-recommendations`, `/farmer/cultivations`, `/farmer/weather`, `/farmer/disease-detection`, `/farmer/market-prices`, `/farmer/harvest`, `/farmer/buyers`, `/farmer/notifications` |
| Buyer | `/buyer`, `/buyer/requirements`, `/buyer/orders` |
| Government | `/government`, `/government/climate`, `/government/demand-forecasting`, `/government/disease-surveillance`, `/government/food-waste`, `/government/production`, `/government/reports` |
| Admin and dev | `/admin`, `/admin/datasets`, `/admin/users`, `/dev/ui` |

`/dev/ui` remains guarded by the existing production `notFound()` check and the browser test verifies its 404 response. The browser acceptance workflow visits each public, auth and role route at 360, 390, 768, 1024, 1280 and 1536px, checks the main content and horizontal overflow, and separately covers wider and narrower portal dashboard widths. The public-language assertions target the redesigned feature section and the language switcher's accessible labels.

## Verification limits and review notes

- Core token contrast ratios were computed and recorded. There was no exhaustive automated scan of every page-specific color combination.
- No separate screen-reader or keyboard-only audit was performed. E2E checks horizontal overflow and language switching; Sinhala/Tamil page copy still merits human review for naturalness and clipping.
- Static UI copy catalog entries were added in English, Sinhala and Tamil and the i18n checks pass. Dynamic API and user-provided values remain unchanged; the test detects common static UI surfaces but is not a proof that every JSX text node in every route is localized.
- This redesign did not create new agronomic facts or treatment advice. Existing seed data and verified/unverified source labels remain owned by the current data layer.

## Commits

- Phase 1 audit and public cleanup: `2d62a42`.
- Phase 2 semantic design system: `e9b8e4c`, with shared-copy completion in `427a957`.
- Phase 3 shell and auth: `d46fe5f`.
- Phase 5 farmer forms and location flow: `00ac2e3`.
- Phase 6 buyer forms: `c9d74f7`.
- Phase 7 surveillance filter selection: `05ef3ba`.
- Phase 8 admin sample cleanup: `6517dfd`.
