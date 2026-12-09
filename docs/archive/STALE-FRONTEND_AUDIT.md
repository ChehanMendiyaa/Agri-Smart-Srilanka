STALE - snapshot from another project state. Do not use.

# Frontend Audit Inventory

## Architecture observed

- Next.js 14 App Router with TypeScript, React, Tailwind CSS and a shared global stylesheet.
- Role-specific server layouts protect farmer, buyer, government and admin route groups; `PortalShell` supplies shared navigation and session-aware account UI.
- Existing UI primitives include `Button`, `Card`, `Field`, `DataTable`, `Modal`, `Toast`, `Tabs`, `ChartCard`, `States` and `SourceBadge`.
- Existing data visuals use Recharts and Leaflet. Lucide React is the icon set. Inter and Noto Sans Sinhala/Tamil fonts are already dependencies.
- A typed `en`/`si`/`ta` dictionary, `LanguageContext`, language persistence and locale formatters exist. Existing API and database code were kept outside this visual pass.
- Playwright acceptance tests cover access control and a subset of farmer/buyer workflows; Vitest contains 37 tests across 12 files.

## Route inventory

| Area | Routes | Notes |
| --- | --- | --- |
| Public and authentication | `/`, `/login` | Landing uses shared translated content; login includes auth tabs and form validation. |
| Farmer | `/farmer`, `/farmer/my-farm`, `/farmer/crop-recommendations`, `/farmer/cultivations`, `/farmer/weather`, `/farmer/disease-detection`, `/farmer/market-prices`, `/farmer/harvest`, `/farmer/buyers`, `/farmer/notifications` | Data-rich flows include maps, forms, forecasting, AI screening and market data. |
| Buyer | `/buyer`, `/buyer/requirements`, `/buyer/orders` | Marketplace cards, requirements and order data. |
| Government | `/government`, `/government/demand-forecasting`, `/government/production`, `/government/climate`, `/government/disease-surveillance`, `/government/food-waste`, `/government/reports` | National analytics, maps and report/directive tools. |
| Admin | `/admin`, `/admin/datasets`, `/admin/users` | Health and pipeline status, datasets and user/role management. |
| Internal showcase | `/dev/ui` | Component showcase, not a customer workflow. |

This is 26 page routes. The implementation pass primarily changed shared styling and navigation, plus the landing hero; it did not individually redesign every route.

## Findings and risks

- **Localization coverage:** only `/login` imports `useLanguage()` directly among the page components. The shell translates its role and nav labels and the landing has dictionary-based labels, but page headings, controls, table columns, statuses, validation, and dynamic API content remain English in many routes. Dictionary parity tests do not find unused hardcoded strings.
- **Responsive test coverage:** automated document-overflow checks cover the farmer dashboard at ten widths. Other page layouts, within-component clipping, mobile interactions, and Sinhala/Tamil wrapping are not established by that check.
- **Accessibility and visual QA:** shared controls have focus states and reduced-motion support, but no screen-reader audit, contrast audit, keyboard route-by-route review, or screenshot review was completed.
- **Dynamic content:** API and AI copy is not uniformly localized by this UI work. Data values and agricultural recommendations must continue to use verified sources and existing backend logic.
- **No API/backend changes:** this pass modifies shared frontend components, styling, documentation and E2E coverage only. It does not change models, authorization, route contracts, marketplace logic or integrations.

## Reusable components and page work order

1. Keep the shared `PortalShell`, `Card`, `Button`, `Field`, `DataTable`, `Modal`, `Toast`, `States` and chart/map wrappers as the visual foundation.
2. Extract missing and hardcoded strings into route-level dictionary namespaces, starting with public/auth, then farmer, buyer, government and admin; require review of Sinhala and Tamil terminology.
3. Apply route-specific page headers, filter panels, mobile table treatments, chart/map containers, and loading/empty/error states without replacing live API behavior.
4. Add route and locale test coverage, then do screenshot and keyboard review at representative mobile, tablet and desktop sizes.
