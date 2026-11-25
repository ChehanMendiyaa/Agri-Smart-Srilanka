# AgriSmart Sri Lanka — agent rules

- Stack: Next.js (App Router) + TypeScript strict + Tailwind + MongoDB/Mongoose + Zod. Do not switch frameworks.
- Never hard-code business data inside page components. Pages call API routes (or server components calling the data layer). Constants are allowed only in seed files and lookup tables.
- Server-only code (Mongoose, Gemini, env secrets, bcrypt) must never be imported from a "use client" file. Use `import "server-only"` in those modules.
- Every API route: validate input with Zod, check the session and role, return `{ success, data | error }`, never leak stack traces.
- Authorization is enforced in BOTH middleware and each route handler / server layout (defense in depth).
- Every list/detail view must implement loading, empty, error, and success states.
- Every user-visible string goes through the i18n dictionary (en, si, ta). No hard-coded English in components.
- Do not invent agronomic or chemical advice. Treatment advice comes from the verified knowledge base; AI output is advisory and labelled.
- For Gemini: use the current `@google/genai` SDK and a model name read from `GEMINI_MODEL` env. Look up the current model list at https://ai.google.dev/gemini-api/docs/models. Do not use gemini-1.5-*.
- Before declaring a task done: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and the phase's "Done when" checks must pass. Report what you actually ran.
- Small commits, one phase per branch.
