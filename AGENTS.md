# AgriSmart Sri Lanka — agent rules

- Stack: Next.js App Router, TypeScript strict, Tailwind, MongoDB with Mongoose, Zod. Do not switch frameworks.
- Never hard-code business data inside page components. Pages call API routes (or server components calling the data layer). Constants are allowed only in seed files and lookup tables.
- Server-only code (Mongoose, Gemini, env secrets, bcrypt, ETL, models) must never be imported from a "use client" file. Use `import "server-only"` in those modules.
- Every API route: validate input with Zod, check the session and role, return `{ success, data | error }`, never leak stack traces.
- Authorization is enforced in BOTH middleware and each route handler or server layout (defense in depth).
- Every list or detail view implements loading, empty, error and success states.
- Every user-visible string goes through the i18n dictionary (en, si, ta). No hard-coded English in components.
- Never invent a number. No made-up prices, yields, areas, durations, chemical names, doses or disease facts. If you cannot find a verified source, store null with verified=false, show "Unverified" in the UI, and list it in your report.
- Every stored dataset record carries `source`, `sourceUrl`, `retrievedAt` and `asOfDate`.
- Do not invent agronomic or chemical advice. Treatment advice comes from the verified knowledge base citing Sri Lanka Department of Agriculture material. AI output is advisory and labelled.
- For Gemini: use the current `@google/genai` SDK and a model name read from the `GEMINI_MODEL` environment variable. Look up current names at https://ai.google.dev/gemini-api/docs/models. Never use `gemini-1.5-*`.
- Before declaring any task done: run `npx tsc --noEmit`, `npm run lint`, `npm run build`, and the phase checks. Report what you actually ran.
- Small commits, one phase per branch.
