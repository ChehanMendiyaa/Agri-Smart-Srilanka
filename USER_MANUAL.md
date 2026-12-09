# AgriSmart Sri Lanka — User Manual

Welcome to **AgriSmart Sri Lanka**, a national agricultural intelligence and marketplace platform connecting Sri Lankan farmers, Department of Agriculture (DOA) officers, commercial buyers, and system administrators across all 25 districts.

---

## 1. Getting Started

### 1.1 Accessing the Platform
- **Home Page (`/`)**: Public showcase backed by rate-limited server APIs (`/api/reference`, `/api/crop-recommendation`, `/api/public/overview`) showing provenance badges (`SourceBadge`).
- **Sign In & Registration (`/login`)**: Sign in with email and password, or switch to the **Register** tab (`/login?mode=register`) to create a new **Farmer** account. In local development with `NEXT_PUBLIC_DEMO_MODE=true` and `npm run seed:demo`, quick-fill demo presets appear on `/login`.

### 1.2 Switching Languages & Navigation
- **Trilingual Support**: Switch between **English (`EN`)**, **Sinhala (`සිං`)**, and **Tamil (`தமி`)** from the landing navbar, login header, or portal sidebar. Language preference persists via cookie (`agrismart_lang`) and authenticated user profile (`PATCH /api/auth/me`).
- **Mobile Navigation**: On small screens, use the bottom navigation bar and tap **More** to open the full portal drawer.

### 1.3 Interactive Sri Lanka Map
All map views render **OpenStreetMap** via Leaflet (`ssr: false` dynamic import):
- Click green **District** markers to inspect agro-ecological zones, elevation, climate zone, and crop baselines, or amber **Farm** pins to view registered farms.

---

## 2. Farmer Portal (`/farmer`)

- **Overview (`/farmer`)**: Displays registered farm acreage, active cultivations, expected harvest volume, notifications, map location, top suitability scores, and latest market prices.
- **My Farm Profile (`/farmer/my-farm`)**: Persist farm name, DS Division, coordinates, land size, terrain type, soil pH, and water source to MongoDB (`PATCH /api/farms/[id]`).
- **Crop Recommendations (`/farmer/crop-recommendations`)**: Evaluates suitability across soil, agro-zone, elevation, season (`Maha` / `Yala`), water source, and national oversupply risk (`POST /api/crop-recommendation`), with one-click **Start cultivation**.
- **My Cultivations (`/farmer/cultivations`)**: Create, edit, and delete planted plots. Cultivated acreage automatically feeds national supply projections in the Government portal.
- **Climate & Weather (`/farmer/weather`)**: Fetches Open-Meteo forecasts cached in MongoDB (`WeatherCache`, 30-minute TTL). Clearly labels live vs offline estimates; outputs are advisory only and not an official Department of Meteorology warning.
- **Disease Detection (`/farmer/disease-detection`)**: Upload a JPG/PNG/WebP leaf image (client-resized to max 1280px). Uses server-side `@google/genai` with `GEMINI_MODEL` and validates treatment guidance against database `DiseaseKnowledge`. Preliminary screening — not a diagnosis. Requires expert verification. The screening score is provisional and is not an accuracy estimate.
- **Market Prices & Transport (`/farmer/market-prices`)**: Displays sourced `MarketPrice` records with explicit `source`, `sourceUrl`, and `asOfDate` provenance (not unverified "live HARTI" scraping), plus Haversine transport cost estimation (`/api/transport-estimate`).
- **Harvest Management (`/farmer/harvest`) & Commercial Buyers (`/farmer/buyers`)**: Publish upcoming harvest quantities, browse buyer procurement postings, receive/respond to offers, and track confirmed orders.
- **Notifications (`/farmer/notifications`)**: Receive weather advisories, oversupply alerts, buyer offers, and DOA directives with read/unread management.

---

## 3. Government Portal (`/government`)

- **Command Overview (`/government`)**: Real-time summary across registered farms, cultivations, national supply vs demand balance, disease reports, and climate watches.
- **Demand Forecasting (`/government/demand-forecasting`)**: Separates baseline national supply from active farmer `Cultivation` commitments across all 25 districts.
- **Production (`/government/production`)**, **Climate (`/government/climate`)**, **Disease Surveillance (`/government/disease-surveillance`)**, **Food Waste (`/government/food-waste`)**, and **Reports (`/government/reports`)**: Inspect clusters computed from farmer `DiseaseReport` submissions and broadcast regional DOA directives (`POST /api/directives`).

---

## 4. Buyer Portal (`/buyer`)

- **Marketplace (`/buyer`)**: Filter farmer harvest listings by crop, district, and quality grade, and submit price/quantity purchase offers (`POST /api/offers`).
- **Requirements (`/buyer/requirements`)**: Publish procurement targets visible in `/farmer/buyers`.
- **Orders (`/buyer/orders`)**: Track accepted offers converted atomically into `Order` records, confirm deliveries, or cancel pending orders.

---

## 5. Admin Portal (`/admin`)

- **System Console (`/admin`)**: Inspect live service health (`/api/admin/health` — MongoDB latency, Gemini key status, Open-Meteo status, webhook status) and dataset summary counts.
- **Datasets (`/admin/datasets`)**: Browse and add Districts and Crops, inspect weather caches, view `AuditLog` entries, and preview/commit bulk CSV market price imports with mandatory `source` and `asOfDate` provenance.
- **Users (`/admin/users`)**: Create Stakeholder accounts (`farmer`, `government`, `buyer`, `admin`), update roles, or deactivate accounts (`PATCH /api/admin/users`).

---

## 6. Deployment & Operations

- Set `MONGODB_URI`, `JWT_SECRET` (32+ chars), `GEMINI_API_KEY`, `GEMINI_MODEL`, `NEXT_PUBLIC_APP_URL`, and `NEXT_PUBLIC_DEMO_MODE=false`.
- Seed reference tables once via `npm run seed` (never run `seed:demo` in production).
- Bootstrap the first administrator via `npm run create-admin -- --email <admin> --password <strong-12+-chars> --name "<Name>"`.
