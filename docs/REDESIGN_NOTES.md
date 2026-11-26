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
