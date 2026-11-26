# Frontend Design System

## Design direction

AgriSmart uses a calm forest-green identity with neutral, low-contrast surfaces, restrained borders, clear information hierarchy and more generous spacing. The visual language is shared across the public site and role portals while existing portal accents still distinguish farmer, buyer, government and administrator tools.

## Tokens

Core tokens live in `src/app/globals.css`; Tailwind aliases live in `tailwind.config.ts`.

- Brand: forest `#14532D`, primary `#166534`, green `#16A34A`, harvest `#A16207`, and water `#0369A1`. Component code should use semantic Tailwind tokens or CSS custom properties rather than raw hex values.
- Surfaces: white cards over warm off-white `#FAFAF7`, a subtle green surface for selected states, warm earth borders, and role accents used only for small state details.
- Semantics: existing success, warning, danger and information tokens remain separate from brand color.
- Shape: 8px small, 12px medium and 16px large radii; keep major cards and form controls within that system.
- Depth: one subtle card shadow and one floating-layer shadow. Borders define data-dense controls.
- Motion: short/base timing tokens and a global reduced-motion override.
- Typography: Inter for English with Noto Sans Sinhala/Tamil stacks selected by `<html lang>`.
- Typography scale: `.type-display`, `.type-h1`, `.type-h2`, `.type-h3`, `.type-body`, `.type-small`, `.type-caption`; apply `.data-number` to numeric data. Sinhala and Tamil body line height is 1.7.
- Chart palette: shared `--chart-*` tokens power `CHART_COLORS` and Recharts tooltip styling.
- Layering: sticky header, drawer, toast and other z-index tokens are centralized.

## Reusable patterns

- `.card`, `.surface-panel`, `.hero-panel`, `.portal-page`, `.eyebrow` in global CSS.
- `Card`, `StatCard`, `PageHeader`, `StatusPill`, skeleton/empty/error states under `src/components/ui/`.
- `PortalShell` provides shared authenticated navigation, mobile drawer, quick navigation, language selector, notifications and user summary.
- `Button`, `Field`, `DataTable`, `FilterBar`, `Modal`, `Toast`, `SourceBadge` and `ChartCard` are the preferred primitives for new UI.
- Form fields use a 44px minimum control height. DataTable uses a sticky heading, subtle zebra/hover states and a stacked mobile card layout. `SkeletonText`, `SkeletonCard` and `SkeletonTable` cover common loading shapes.
- Leaflet is already loaded through `next/dynamic` with SSR disabled. The map list view provides a non-map alternative; map chrome and loading copy use the locale dictionary.

## Interaction and accessibility

Controls use visible focus rings and minimum touch target sizing on coarse pointers. Global reduced-motion preferences are respected. Keep semantic headings, form labels, status text and chart labels when restyling. Never represent unavailable or sample agricultural values as live data.

The current core token contrast was computed from the WCAG relative-luminance formula: primary `#166534` on white is 7.13:1; body text `#1C1917` on white is 17.49:1; muted `#57534E` on white is 7.63:1; harvest `#A16207` on white is 4.92:1; water `#0369A1` on white is 5.93:1. The role active-state pairs (emerald, blue, amber and violet) exceed 6.8:1 in the tested token combinations. This check does not audit every existing page-specific color utility, chart label, map label or interaction state.

## Adding a component

Use the existing UI primitives first. Keep interactive behavior in small Client Components, preserve API and authorization contracts, and add loading/error/empty states. Add translations for all user-visible labels in all three dictionaries and run the i18n parity test.
