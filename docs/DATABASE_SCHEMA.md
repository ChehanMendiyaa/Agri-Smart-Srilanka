# Database Schema

Mongoose schemas are in `src/lib/server/models/`; repositories in `src/lib/server/repositories/` own persistence queries. Schemas use timestamps and indexes for common ownership, lookup and time-series queries. `scripts/seed.ts` contains development fixtures and requires explicit seed mode.

| Collection/model | Role and key links |
| --- | --- |
| User | Account, role, active state, district and session invalidation version. |
| RegistrationInvite | One-time invited registration; token is stored as a digest and expires. |
| Farm | Farmer-owned farm profile and GeoJSON location. |
| Cultivation | Farm and farmer linked crop planting record and lifecycle status. |
| HarvestListing | Farmer-owned marketplace supply and publication status. |
| BuyerRequirement | Buyer-owned procurement specification and status. |
| Offer | Farmer's proposal linked to a listing/requirement and status. |
| Order | Accepted commercial transaction, quantity, agreed amount, delivery and state transitions. Payment processing is not implemented. |
| Notification | Audience-targeted message with per-user read/delete state and source. |
| Directive, AuditLog | Government notices and administrative action history. |
| District, Crop, Market, MarketPrice, WeatherCache | Reference and sourced observations used by the application. |
| DataSource, RawDocument, IngestRun, QuarantineRow | Dataset registry, import provenance, run history and review queue. |
| ProductionStat, DemandBaseline, Climatology, Forecast, DiseaseRule, DiseaseRiskIndex | Source-tagged observations, estimates and derived intelligence. |
| DiseaseKnowledge, DiseaseReport | Curated disease reference rules and user-linked analysis metadata. |

`DiseaseKnowledge` requires `sourceUrl`, `retrievedAt`, and `asOfDate` on new writes. `verified` is required and defaults to false; `verifiedBy` and `verifiedAt` are optional audit metadata. Run `npx tsx --conditions react-server scripts/backfill-intelligence-provenance.ts` to mark incomplete legacy records unverified and print their missing fields for manual review. The script does not delete records or invent provenance. Seed data without complete source provenance is not written to MongoDB.

Dataset models carry provenance fields such as source/source URL, retrieval time and as-of date. Missing or unverified agricultural values are represented as unknown and are described in [known-gaps.md](./known-gaps.md). Personal image binaries are not stored in MongoDB; analysis metadata is stored, while image storage needs a separately configured storage service before production use.

For exact fields and indexes, inspect the model files rather than treating this summary as a generated schema contract.
