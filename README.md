# 🌱 AgriSmart Sri Lanka
### AI-Powered National Agricultural Intelligence & Management Platform

**AgriSmart Sri Lanka** is a modern, production-grade agricultural technology platform engineered to revolutionize food security and agrarian planning across Sri Lanka's 25 districts.

---

## 🌟 Key Innovations & Capabilities

### 1. Location-Based Crop Recommendation Engine
- **Agro-Ecological Precision:** Evaluates land against official Sri Lankan agro-ecological regions (e.g., `WU1`, `WU2`, `DL1`, `IM1`), elevation (0m - 2200m), monsoonal rainfall, and soil classification (Red Yellow Podzolic, Reddish Brown Earths, Low Humic Gley, etc.).
- **10-Factor Multi-Criteria Scoring:** Calculates suitability based on Agro-Zones, Soil pH, Elevation, Water Source (Drip, Major Tank, Rainfed), Seasonal Monsoons (Maha / Yala), Duration, and Market Profitability.
- **National Glut Prevention & Alternative Crops:** When high oversupply risk is detected (e.g., Nuwara Eliya carrots or Dambulla tomatoes), the engine recommends high-value alternatives (such as Pole Beans or Red Onions) to safeguard farmer earnings.

### 2. National Agricultural Demand & Production Forecasting
- **Macro-Econometric Modeling:** Compares national consumer demand against expected harvest yields across all 25 districts.
- **Visual Analytics:** Interactive Recharts charts detailing demand vs. supply gaps, monthly harvest trajectories, and regional production shares.
- **Pre-emptive Interventions:** Empowers government agricultural authorities to avert vegetable dumping and critical shortages before seeds are planted.

### 3. AI Crop Disease Diagnostics with Google Gemini
- **Computer Vision Diagnostics:** Analyzes leaf photographs using Google Gemini Vision alongside the Sri Lanka Department of Agriculture (DOA) plant pathology archives.
- **Clinical Safety:** Strict safeguards prevent invented chemicals. Delivers verified chemical and organic treatment protocols matching DOA pesticide registrar regulations.
- **Trilingual Guidance:** Delivers symptoms, treatments, and Agrarian Service Centre contact advice in **English, Sinhala (සිංහල), and Tamil (தமிழ்)**.

### 4. Live Agricultural Market Price Intelligence & Logistics
- **Wholesale Price Bulletin:** Live prices from Sri Lanka's major economic centres: Dambulla, Pettah, Kandy, Meegoda, Keppetipola, and Thambuththegama.
- **Transport Cost Estimator:** Haulage overhead calculator helping farmers choose the most cost-effective market destination.

### 5. Smart Harvest & Commercial Buyer Marketplace
- **Forward Contracting:** Farmers register upcoming harvests 2 to 4 weeks prior to harvest.
- **Direct Supermarket Sourcing:** Supermarket chains (Cargills, Keells) and exporters browse verified harvests, publish procurement requirements, and submit purchase bids.

---

## 👥 Demo Stakeholder Accounts & Roles

The platform features 4 distinct role-based portals with instant 1-click preview via the **"Demo Persona Switcher"** pill at the bottom-right of the screen:

| Role | Demo Email | Password | Primary Portal |
| :--- | :--- | :--- | :--- |
| **🌾 Farmer** | `farmer@agrismart.lk` | `demo123` | `/farmer` |
| **🏛️ Gov Officer** | `officer@agrismart.lk` | `demo123` | `/government` |
| **🛒 Buyer** | `buyer@agrismart.lk` | `demo123` | `/buyer` |
| **⚙️ Admin** | `admin@agrismart.lk` | `demo123` | `/admin` |

---

## 🛠️ Technology Stack

- **Framework:** Next.js 14 (App Router, Server-Side Components & Route Handlers)
- **Frontend:** React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, Recharts
- **GIS Mapping:** Interactive Sri Lanka Agro-Spatial Map with district and farm pin locators
- **Artificial Intelligence:** Google Gemini API (`@google/generative-ai`) with multimodal plant pathology
- **Meteorology:** Open-Meteo High-Resolution Sri Lankan weather API (zero API key needed)
- **Database:** MongoDB Atlas with Mongoose (graceful serverless fallback for local/demo runs)
- **Validation:** Zod schema validation on all routes
- **Automation:** n8n-compatible webhook architecture (`/api/webhooks/n8n`)

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key for live AI leaf diagnosis |
| `MONGODB_URI` | MongoDB Atlas connection string (optional in demo mode) |
| `N8N_WEBHOOK_SECRET` | Secret token for n8n automated notifications |
| `NEXT_PUBLIC_APP_URL` | Application root URL (default: `http://localhost:3000`) |

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production
```bash
npm run build
npm start
```

---

## 🌐 Deploy to Vercel

1. Push this repository to GitHub or GitLab.
2. Import the project into the [Vercel Dashboard](https://vercel.com).
3. Set your environment variables (`GEMINI_API_KEY`, `MONGODB_URI`, `N8N_WEBHOOK_SECRET`).
4. Click **Deploy**. The platform is optimized for Vercel Serverless Edge runtime with zero permanent background process dependencies.

---

## 🏛️ Institutional Citations & Data Sources
- **Department of Agriculture Sri Lanka (DOA)** - Peradeniya
- **Natural Resources Management Centre (NRMC)** - Agro-Ecological Region Mapping
- **Hector Kobbekaduwa Agrarian Research and Training Institute (HARTI)** - Wholesale Price Feeds
- **Department of Meteorology Sri Lanka** - Monsoonal and Precipitation Data
- **Central Bank of Sri Lanka** - Agricultural Commodity Economic Statistics

© 2026 AgriSmart Sri Lanka. All Rights Reserved.
