# Frontend Design System

## Design direction

AgriSmart uses a calm forest-green identity with neutral, low-contrast surfaces, restrained borders, clear information hierarchy and more generous spacing. The visual language is shared across the public site and role portals while existing portal accents still distinguish farmer, buyer, government and administrator tools.

## Tokens

Core tokens live in `src/app/globals.css`; Tailwind aliases live in `tailwind.config.ts`.

- Brand: forest `#14532D`, green `#16A34A`, fresh `#22C55E`.
- Surfaces: white cards over a soft green-gray page background, plus a subtle green surface for selected states.
- Semantics: existing success, warning, danger and information tokens remain separate from brand color.
- Shape: shared small, medium, large and extra-large radii; use larger rounding for hero panels and major cards.
- Depth: soft card shadow and stronger floating shadow. Borders define data-dense controls.
- Motion: short/base timing tokens and a global reduced-motion override.
- Typography: Inter for English with Noto Sans Sinhala/Tamil stacks selected by `<html lang>`.
- Layering: sticky header, drawer, toast and other z-index tokens are centralized.

## Reusable patterns

- `.card`, `.surface-panel`, `.hero-panel`, `.portal-page`, `.eyebrow` in global CSS.
- `Card`, `StatCard`, `PageHeader`, `StatusPill`, skeleton/empty/error states under `src/components/ui/`.
- `PortalShell` provides shared authenticated navigation, mobile drawer, quick navigation, language selector, notifications and user summary.
- `Button`, `Field`, `DataTable`, `Modal`, `Toast`, `SourceBadge` and `ChartCard` are the preferred primitives for new UI.

## Interaction and accessibility

Controls use visible focus rings and minimum touch target sizing on coarse pointers. Global reduced-motion preferences are respected. Keep semantic headings, form labels, status text and chart labels when restyling. Never represent unavailable or sample agricultural values as live data.

## Adding a component

Use the existing UI primitives first. Keep interactive behavior in small Client Components, preserve API and authorization contracts, and add loading/error/empty states. Add translations for all user-visible labels in all three dictionaries and run the i18n parity test.
