# AgriSmart Sri Lanka — Submission Answers (Reviewed)

> Complete the marked TODOs before submitting. Confirm the form's character limits and whether each feature is available in the public demo.

## 1. Overview

**Project name**  
AgriSmart Sri Lanka

**One-line pitch**  
A trilingual platform that helps Sri Lankan farmers plan cultivation, screen crop symptoms, and connect harvests with buyers, while giving agriculture officers a district-level view of supply and reports.

**Track**  
Sustainability (also a strong fit for Government Digitalisation).

## 2. Problem and impact

**The problem and who it affects**  
Farmers often make planting decisions without a timely view of what is being cultivated in nearby districts or how planned supply compares with demand. When many growers harvest the same crop at the same time, oversupply can contribute to lower prices and wasted produce. Farmers may also have difficulty identifying crop symptoms early or finding trusted guidance in their preferred language. Buyers need reliable ways to discover available produce, while agriculture officers need useful district-level information to plan outreach and review reports. AgriSmart is designed for farmers, buyers, government agriculture officers, and administrators in Sri Lanka.

**Impact in your track**  
AgriSmart aims to support better crop planning, reduce avoidable post-harvest waste, and improve access to buyers and verified agricultural guidance. Farmers can compare cultivation information with demand indicators, review crop recommendations, record cultivation, and list harvests. Buyers can post requirements and make offers. Officers can review cultivation summaries and disease reports and issue directives.

We plan to measure progress through registered cultivation area compared with demand indicators, harvest listings receiving buyer interest, disease reports reviewed by officers, and farmer adoption across English, Sinhala, and Tamil. These are proposed measures; they are not yet evidence of measured impact.

## 3. Solution and Google AI

**What you built**  
AgriSmart is a full-stack web platform with four role-based portals:

- **Farmer:** register farms, view crop recommendations, record cultivations, check weather and disease-risk information, review market prices, submit a crop-leaf image for preliminary disease screening, consult the verified guidance available for a result, list harvests, and respond to buyer offers.
- **Buyer:** post crop requirements, browse harvest listings, make offers, and manage orders.
- **Government officer:** view district and national summaries, review demand and supply information, review and confirm disease reports, and issue directives.
- **Administrator:** manage users, invitations, and reference datasets and review audit information.

A typical flow is: a farmer reviews crop recommendations, registers a cultivation, checks weather or disease-risk information, and submits an image for preliminary screening if a plant appears unwell. A report can be reviewed by an officer. At harvest, the farmer can create a listing and respond to buyer offers. The interface supports English, Sinhala, and Tamil.

**Google AI products used**  
Gemini API through the `@google/genai` SDK. Google AI Studio was used for prompt testing.  
**TODO:** Keep the Google AI Studio claim only if your team did use it.

**How you use Google AI**  
The disease-screening flow sends a crop image to a configured Gemini model and validates the structured response. The result is a preliminary visual screening, not a diagnosis. A provisional operational screening-score threshold of 65 is used to flag uncertain results; this threshold has not been validated and is not a probability or accuracy estimate. The app checks for a matching verified disease-knowledge record before presenting treatment guidance. AI does not generate chemical treatments or doses. Farmers are directed to seek expert verification, and submitted reports can be reviewed by an agriculture officer. Where configured, a Groq provider is available as a fallback.

**Architecture**  
The web app uses Next.js 14.2.35 App Router and TypeScript, with MongoDB/Mongoose for application data. Authentication uses bcrypt and signed HttpOnly JWT cookies, with role checks in middleware and route handlers. Gemini calls run in server-side code. Weather information uses Open-Meteo and is cached by the application. The repository also contains a Python data pipeline and an `ml-service/` directory; confirm which of these services are running in the demo deployment before describing them as active runtime dependencies. Sourced reference and disease-knowledge records include provenance information where available; user-created operational records such as farms and orders are not source datasets.

**Other tools and services**  
MongoDB Atlas, Open-Meteo, Leaflet/OpenStreetMap, Recharts, Tailwind CSS, Zod, Vitest, Playwright, and Vercel.

**Architecture diagram (optional)**  
Attached: [AgriSmart-Architecture.png](./AgriSmart-Architecture.png)

## 4. What's new

**What makes it different**  
AgriSmart brings crop planning, cultivation records, preliminary disease screening, marketplace activity, and government review into one Sri Lanka-focused platform. Its supply view is intended to help farmers and officers spot potential imbalances earlier. Disease screening is deliberately advisory: the screening score is provisional, treatment guidance is tied to verified knowledge records, and officers can review submitted reports. The interface supports Sinhala, Tamil, and English and is designed around Sri Lankan districts and agricultural data.

## 5. Working prototype

**Demo video**  
TODO: add a publicly accessible video link (maximum 3 minutes).

**Code repository**  
https://github.com/ChehanMendiyaa/Agri-Smart-Srilanka  
**TODO:** Make sure the repository is public or provide judges with access. An unauthenticated check returned 404, so public access has not been confirmed.

**Live link (optional)**  
TODO: provide a reviewer-accessible deployment URL. The current Vercel deployment has protection enabled; test the URL while logged out before submitting.

**What works today**  
The prototype includes login and role-based portals, farm registration, crop recommendations, cultivation tracking, weather and disease-risk information, preliminary AI disease screening, verified guidance lookup, officer review of disease reports, harvest listings, buyer requirements, offers, orders, notifications, demand-forecasting dashboards, and a trilingual interface.

Market prices use sourced imports rather than live scraping. Some data may be marked unverified when provenance is unavailable. Demo accounts may use seeded data. Describe a feature as working in the demo only after confirming it there.

## 6. Responsible AI and what's next

**Risks and safeguards**  
Disease screening can be wrong, so results are labelled preliminary and require expert verification. The score threshold of 65 is provisional and has not been empirically calibrated. Treatment guidance is sourced from verified agricultural knowledge rather than generated by AI; the app does not provide AI-generated chemical names or doses. Local crop images may be under-represented, so uncertain results should be referred for human review. Role-based access, HttpOnly session cookies, server-side API keys, and audit logging support privacy and accountability. Data without adequate provenance should be identified as unverified rather than presented as established fact.

**What's next (optional)**  
Explore a mobile/offline PWA, SMS alerts for low-connectivity areas, Sinhala and Tamil voice input, partnerships for reliable market-price data, expanded verified disease knowledge, and pilots with district agriculture offices.

## 7. Bonus points

**Gemini credits claimed?**  
TODO: Yes / No

**Google Antigravity used?**  
TODO: Yes / No

## 8. How you built it

**AI tools used to build it**  
Claude Code (Anthropic) for implementation and UI design; OpenAI Codex for development support and review; Google AI Studio for Gemini prompt testing, if applicable.  
**TODO:** Confirm the list reflects the tools your team actually used.

---

## Final submission checklist

- [ ] Replace all TODOs that apply to the submission form.
- [ ] Confirm the GitHub repository is publicly accessible or grant reviewer access.
- [ ] Make the live demo accessible to reviewers and test it while logged out.
- [ ] Add the demo video; attach the architecture diagram if useful.
- [ ] Add reliable sources for any external claims about crop gluts, price impacts, disease losses, or food waste.
- [ ] Confirm which Python services are actually running in the demo before describing them as deployed.
