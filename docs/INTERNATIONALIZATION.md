# Internationalization

## Current architecture

The app uses a typed central dictionary in `src/lib/i18n/translations.ts` with `en`, `si` and `ta` keys. Client components access it through `useLanguage()` from `LanguageContext`. `LanguageSwitcher` updates the interface, `<html lang>`, localStorage and the language cookie; it also attempts to persist the preference to the signed-in account. Root layout uses the cookie for its initial server render. English uses Inter; Sinhala and Tamil use Noto Sans fonts. Locale-aware number/date helpers are in `src/lib/shared/formatters.ts`.

## Adding a translation

1. Add the same typed property to each language dictionary.
2. Use natural, reviewed Sinhala and Sri Lankan Tamil terminology; preserve scientific names and user-entered text.
3. Use the dictionary in UI instead of a literal string.
4. For dynamic content, ask the backend/AI service for the selected language and preserve source/uncertainty labels.
5. Run `npm run test` and the language-switching Playwright scenario.

## Persistence and formatting

Unauthenticated preference is stored in localStorage and a one-year cookie. Authenticated selection is posted to the existing language/profile endpoints. Format dates and quantities through `formatDateIntl`, `formatKgIntl` and `formatLkrIntl`; never convert stored values when switching language.

## Current coverage limit

Dictionary key parity is checked recursively, and a static source test checks catalog coverage for known `PageHeader`, `StatCard`, `EmptyState` and `ErrorState` literals. That is partial coverage only: many portal pages still contain English literals in headings, chart labels, buttons, form fields, select options, table columns, validation messages, notifications and data labels. Some API/knowledge-base dynamic strings are also English-only. The shared shell, selected landing sections, selected dashboard labels and the disease-screening flow have locale-aware copy. The language cookie/localStorage preference persists across navigation and refresh in covered flows.

Do not describe the whole app as fully localized. A translation completeness checker cannot prove that all visible UI copy is wired to it. Remaining work includes extracting every route's UI strings, resolving server/API copy behavior, reviewing agricultural terminology with fluent Sri Lankan Sinhala and Tamil speakers, and testing each route in all three locales. Unknown user-entered or API text is preserved as data; it is not machine-translated. Some static unknown text therefore remains English until catalogued.
