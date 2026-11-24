# AgriSmart Sri Lanka — User Manual

Welcome to **AgriSmart Sri Lanka**, a national agricultural intelligence platform connecting Sri Lankan farmers, Department of Agriculture (DOA) officers, commercial buyers, and system administrators across all 25 districts.

---

## 1. Getting Started

### 1.1 Accessing the Platform
- **Home Page (`/`)**: Introduces platform capabilities and provides three live interactive previews:
  - **Crop Suitability Sandbox** (`#crop-intelligence`)
  - **AI Crop Disease Detection** (`#disease-ai`)
  - **National Demand & Production Forecasting** (`#national-demand`)
- **Sign In (`/login`)**: Select a role card (**Farmer**, **Government**, **Buyer**, or **Admin**) to auto-fill demo credentials, then click **Sign in**.

### 1.2 Demo Accounts

| Role | Name | Email | Password | Portal URL |
| :--- | :--- | :--- | :--- | :--- |
| **Farmer** | Gamini Jayasinghe | `farmer@agrismart.lk` | `demo123` | `/farmer` |
| **Government** | Dr. Anura Wijeratne | `officer@agrismart.lk` | `demo123` | `/government` |
| **Buyer** | Rohan Dissanayake | `buyer@agrismart.lk` | `demo123` | `/buyer` |
| **Admin** | Priyantha Jayawardena | `admin@agrismart.lk` | `demo123` | `/admin` |

### 1.3 Switching Portals & Languages
- **Quick Portal Switcher**: Click the floating pill in the bottom-right corner on any page to jump directly between **Public**, **Farmer**, **Government**, **Buyer**, and **Admin** portals, or switch languages.
- **Trilingual Support**: Switch between **English (`EN`)**, **Sinhala (`සිං`)**, and **Tamil (`தமி`)** from the top navbar, portal sidebar footer, or the floating switcher. Language preference is saved automatically in your browser.
- **Mobile Navigation**: On phones and tablets, use the bottom navigation bar for quick access to core screens, or tap the top-left/top-right menu icon (`☰`) to open the full navigation drawer.

### 1.4 Using the Interactive Sri Lanka Map
All map views use **OpenStreetMap** via Leaflet:
- **Map View**: Pan and zoom across Sri Lanka. Click green **District** circles to view agro-ecological zones, elevation, climate zone, and major crops, or click amber **Farm** pins to inspect registered farm details.
- **Districts List View**: Click **Districts (25)** in the map toolbar to browse all 25 districts as searchable cards; tapping a district focuses the map on it.

---

## 2. Farmer Portal (`/farmer`)

### 2.1 Overview Dashboard (`/farmer`)
Displays your active farm summary (`Registered Land`, `Active Plots`, `Expected Harvest`, `Direct Buyers`, `Weather Risk`, and `Pathology Alert`), an interactive OpenStreetMap location view, top crop recommendations for your farm, cultivation progress bars, and live wholesale prices.

### 2.2 My Farm Profile (`/farmer/my-farm`)
Manage your farm registration using the 4-step workflow:
1. **Details**: Update farm name, farmer name, mobile number, and preferred language.
2. **Location**: Select your **District** and **Divisional Secretariat (DS Division)**. The system auto-populates your Agro-Zone, elevation, climate zone, and GPS coordinates on the map.
3. **Soil & Water**: Enter land size (acres), terrain type (`Upland / Highlands`, `Lowland (Paddy Field)`, or `Homegarden`), soil classification, soil pH, and irrigation/water source.
4. **Cultivations**: Review active crops and click **Save Profile** to store changes.

### 2.3 Crop Recommendations (`/farmer/crop-recommendations`)
Simulate and compare crop suitability for your land:
1. Choose your **District**, **Season** (`Maha` or `Yala`), **Water Source**, **Land Size (Acres)**, and **Status Filter**.
2. Use **Switch to Lowland / Upland** to toggle terrain type.
3. Review each crop's **Suitability Score (0–100)**, estimated harvest volume, estimated revenue (in LKR), and any **Oversupply Risk** warnings with suggested alternative crops.
4. Click **View Factor Breakdown** on any crop card to inspect the 6 weighted scoring criteria (Agro-Ecological Zone 20%, Soil & pH 15%, Elevation & Temperature 15%, Water & Terrain 20%, Seasonal Alignment 15%, and National Demand & Economics 15%) plus official DOA guidance.

### 2.4 My Cultivations (`/farmer/cultivations`)
- Track planted crops, acreage, planting date, expected harvest date, yield estimate, and phenological stage (`Vegetative`, `Flowering`, `Maturity`, `Harvesting`).
- Click **Add Plot** to record a new cultivation batch.

### 2.5 Climate & Weather (`/farmer/weather`)
1. Select any of the 25 districts from the **District** dropdown.
2. View current temperature, condition, humidity, 24-hour rainfall, and wind speed powered by **Open-Meteo**.
3. Check automated **Climate Alerts** (Flood Risk, Drought Risk, or Favourable Conditions), the **7-Day Forecast**, and **Harvesting & Cultivation Advisories**.

### 2.6 AI Disease Detection (`/farmer/disease-detection`)
1. Select a field specimen from the preset library **or** click **Upload Leaf Photo** to select an image from your device/camera.
2. Click **Diagnose Plant Disease**.
3. Review the detected pathogen type, confidence score, trilingual disease name, observed symptoms, **DOA-verified treatments**, and Agrarian Service Centre contact advice.
4. Scroll down to view your **Recent Diagnosis History** for the session.

> **Important:** AI visual diagnosis is advisory only. Always confirm severe infections or chemical applications with your local Agricultural Instructor (AI) at the Agrarian Service Centre.

### 2.7 Market Prices & Transport Calculator (`/farmer/market-prices`)
- **Price Bulletin**: Filter daily HARTI farmgate, wholesale, and retail prices across **Dambulla**, **Pettah**, **Keppetipola**, and **Thambuththegama** economic centres.
- **Transport Cost Estimator**: Select your **Origin District**, **Target Market**, and **Cargo Weight (MT)** to estimate haulage distance, total truck cost (LKR), cost per kg, and recommended hub.

### 2.8 Harvest Management (`/farmer/harvest`)
- View published upcoming harvest batches with asking prices and quality grades.
- Click **Publish Harvest** to list a new upcoming crop batch (crop name, expected kg, harvest date, asking price per kg, and quality grade) for commercial buyers to reserve.

### 2.9 Commercial Buyers (`/farmer/buyers`)
- Browse active procurement requests from supermarkets and grain exporters (target quantity, preferred districts, max budget per kg, and delivery deadline).
- Click **Submit Offer** to notify the buyer's procurement desk, or **Call Buyer** to dial directly.

### 2.10 Notifications & Alerts (`/farmer/notifications`)
- View weather advisories, national glut warnings, disease outbreak notices, and buyer inquiries.
- Use **Mark all read** or the trash icon to clear your inbox.

---

## 3. Government Portal (`/government`)

Designed for Ministry of Agriculture and DOA officers:

- **Command Overview (`/government`)**: Monitor national metrics (registered farmers/farms, cultivated hectares, expected harvest vs. predicted demand, shortages, oversupply risks, disease cases, and climate watches), inspect any district on the GIS map, and view regional production bar charts.
- **Demand Forecasting (`/government/demand-forecasting`)**: Filter by crop category (`Paddy`, `Up-Country Vegetable`, `Low-Country Vegetable`, `Grain & Legume`) to inspect demand vs. supply charts and crop allocation directives.
- **Production (`/government/production`)**: Browse the national strategic crop catalog with suitable agro-zones, growth durations, average yields per acre, demand status, and wholesale benchmarks.
- **Climate (`/government/climate`)**: View the national climate sentinel map alongside active regional flood and dry-spell watches.
- **Disease Surveillance (`/government/disease-surveillance`)**: Monitor active epidemiological clusters (e.g., Rice Blast, Late Blight, Chilli Leaf Curl), review containment actions, or trigger a regional alert broadcast.
- **Food Waste (`/government/food-waste`)**: Track surplus volumes rescued from dumping and active agro-processing diversion corridors.
- **Reports (`/government/reports`)**: Issue new national agrarian directives to target districts and review active bulletins.

---

## 4. Buyer Portal (`/buyer`)

Designed for supermarkets, wholesalers, and exporters:

- **Marketplace (`/buyer`)**: Search upcoming harvests by crop name, filter by **District** and **Quality Grade** (`Grade A`, `Grade B`, `Grade C`), submit purchase requests, or call growers directly.
- **Requirements (`/buyer/requirements`)**: Review active procurement postings and click **Post Requirement** to broadcast new crop volume, budget, deadline, and quality specifications to farmers.
- **Orders (`/buyer/orders`)**: Track confirmed forward contracts, delivery dates, agreed farmgate rates, total contract values, and export contract invoices.

---

## 5. Admin Portal (`/admin`)

Designed for platform administrators:

- **Console (`/admin`)**: Monitor system status, synced districts, active DOA crop rules, and external integration health (Next.js Edge Runtime, Gemini AI, Open-Meteo, MongoDB Atlas, n8n webhook gateway, and HARTI feeds).
- **Datasets (`/admin/datasets`)**: Switch between **Districts (25)** and **Crops (14)**, search records, and inspect agro-ecological parameters.
- **Users (`/admin/users`)**: View active stakeholder profiles, role assignments, and demo login credentials.

---

## 6. Environment & Deployment Notes

- **Zero-Config Demo Mode**: All portals work out of the box using built-in Sri Lankan agricultural reference data and offline fallbacks when `MONGODB_URI` or `GEMINI_API_KEY` are not set.
- **Live AI & Weather**:
  - **Open-Meteo** weather forecasts work automatically without an API key (requiring internet access).
  - Setting `GEMINI_API_KEY` in `.env.local` enables live **Google Gemini** leaf image analysis in Disease Detection.
  - Setting `MONGODB_URI` connects Mongoose schemas (`User`, `Farm` with `2dsphere` geospatial indexing) for database integration.
