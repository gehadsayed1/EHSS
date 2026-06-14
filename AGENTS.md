# AGENTS.md — EHSS_Front (SSMS)

## Project identity
- **Name**: `materio-mui-nextjs-admin-template` v6.0.2 — customized into an EHSS (Environment, Health, Safety & Security) management system called **SSMS**.
- **Stack**: Next.js 16 (App Router), React 19, TypeScript, MUI 7, TailwindCSS 4, Prisma (SQLite local), next-auth v4.
- **Based on**: Materio MUI Next.js admin template (ThemeSelection).

## Developer commands
```
npm run dev          # Dev server with Turbopack (via scripts/run-next.mjs)
npm run dev:clean    # Clean .next cache then dev
npm run build        # Production build (uses --webpack, not turbopack)
npm run start        # Start production server
npm run lint         # ESLint on .js/.jsx/.ts/.tsx
npm run lint:fix     # ESLint --fix
npm run format       # Prettier on src/**/*.{js,jsx,ts,tsx}
npm run build:icons  # Generate Iconify CSS bundle (runs on postinstall)
npm run migrate      # Prisma migrate dev (loads .env via dotenv-cli)
npm run clean        # rm -rf .next
npm run clear        # rm -rf node_modules .next
```
- **postinstall** runs `prisma generate && npm run build:icons` — always run `npm install` after pulling.
- Build uses `--webpack`, dev uses `--turbopack`. Do not mix flags.

## Architecture
### App routing
- All routes are under `src/app/[lang]/` with i18n locale prefix (`ar` default, `en`).
- `next.config.ts` redirects `/` → `/ar/dashboards/landing`, and `/:lang/dashboard` → `/:lang/dashboards/landing`. Unmatched paths default to `/ar/:path*`.
- Route groups:
  - `(dashboard)/(private)/` — authenticated dashboard pages
  - `(modules)/` — feature modules (19 total):
    - `training`, `incidents`, `risk-management`, `operations-safety`, `environmental`, `reports`, `document-library`, `audit-logs`, `niosh`, `lookups`, `master-data-compliance-management`, `first-aid`, `equipment`, `evacuation`, `observation`, `task`, `confined-space`, `spi`
  - `(blank-layout-pages)/` — login, register, forgot-password (guest-only group)
  - `front-pages/` — public-facing pages: pricing, help-center, landing-page, payment, checkout
- **Landing page**: `src/views/landing/LandingDashboardView.tsx` — main dashboard after login.

### Code organization
- `src/services/` — API client modules: training/, incident/, operations-safety-services/, (companyDataModule)/, spi/, plus standalone files (firstAidService, nioshService, reportService, documentLibraryService, jsaService, risk* services).
- `src/configs/endpointPaths.ts` — **single source of truth** for all API endpoint paths. Nested modules: training, auth, departments, sites, employees, incidents, users, Risk, operationsSafety (inspections, work permits, environmental cases, confined space permits, audits), documentLibrary, companyData, lookup, notifications, equipment, accidentRate, spi, evacuation, auditLogs, niosh, reports.
- `src/configs/i18n.ts` — locales: `['en', 'ar']`, default `ar`, direction map.
- `src/views/` — page-level view components:
  - `smss/module1/` — Company info, safety policy/structure, employees, contracts, licenses, external entities, user permissions
  - `smss/module2/` — inspections, audits, confined-spaces, environmental-cases, equipment, evacuations, work-permits, settings
  - `smss/module3/` — dashboard, incidents
  - `smss/module6/` — risk (hazards, controls, reviews, JSA, statistics, details)
  - `smss/confined-space/` — dashboard + templates
  - `smss/environmental/` — dashboard + case-types + templates
  - `smss/equipment/` — dashboard + types + checklists + inspections + ppms + calibrations
  - `smss/evacuation/` — dashboard + team-assignments + templates
  - `smss/first-aid/` — boxes CRUD, usage, alerts, items
  - `smss/niosh/` — analysis CRUD with guidance cards
  - `smss/reports/` — templates, schedules, KPIs, prebuilt reports, generator
  - `smss/documentLibrary/` — categories tree + documents + dashboard
  - `smss/audit-logs/` — dashboard viewer
  - `smss/lookups/` — activities, regions, cities CRUD + statistics
  - `smss/observation/` — dashboard
  - `smss/task/` — dashboard
  - `spi/` — accident-rate, LTIR, LTIFR, accident-cost-rate calculators + dashboard
- `src/types/` — TypeScript types: training/, incidents/, risk/, smss/, spi/, reports/, equipment/, notifications, menuTypes.
- `src/prisma/schema.prisma` — local SQLite schema (used by next-auth).
- `src/server/actions/` — 20 server action files (confinedSpace, environmental, equipment, evacuation, hazards, inspections, JSA, NIOSH, reports, risks, etc.)
- `src/server/queries/` — 21 query files (audits, confinedSpaces, dashboardStats, environmental, equipment, evacuation, hazards, inspections, JSA, lookups, NIOSH, reports, risks, etc.)
- `src/redux-store/` — Redux store with slices: calendar, chat, company, email, incident, kanban, notification, user.
- `src/hooks/` — 35 hooks covering audits, confined space, environmental, equipment, evacuation, incidents, inspections, translations, etc.
- `src/components/` — layout/, safety/ (AccidentRateWidget), ssmsComponents/ (ConfirmDialog, DepartmentPicker, ExportModals, FileUploader, FormStepper, LeafletMap, LibraryPickerModal, MapPicker, SignaturePadField, UserPicker, etc.), reports/, spi/, workflow/, dialogs/.
- `src/constants/` — assignmentTypes.ts, controlTypes.ts

### Path aliases (tsconfig.json)
- `@/*` → `./src/*`
- `@core/*` → `./src/@core/*`
- `@layouts/*` → `./src/@layouts/*`
- `@menu/*` → `./src/@menu/*`
- `@assets/*` → `./src/assets/*`
- `@components/*` → `./src/components/*`
- `@configs/*` → `./src/configs/*`
- `@views/*` → `./src/views/*`

## i18n & RTL
- Default locale is **Arabic** (`ar`), RTL direction.
- English (`en`) is LTR.
- Translation dictionaries: `src/data/dictionaries/{en,ar}.json` + `src/data/dictionaries/core/{en,ar,fr}.json`.
- Use `TranslationWrapper` HOC in root layout.
- All UI text should go through i18n — do not hardcode strings.

## Authentication
- **next-auth v4** with custom JWT/session types in `next-auth.d.ts`.
- Session includes: `accessToken`, `refreshToken`, `roles[]`, `departmentId`, `siteId`, `employeeId`, `fullName`/`fullNameAr`.
- Arabic comments in `next-auth.d.ts` — the session token expiry is a millisecond timestamp.
- Auth routes live under `(blank-layout-pages)/(guest-only)/`.
- Middleware at `src/middleware.ts` uses `withAuth` — protects all `/ar|en/*` routes except api, static files, login, register, forgot-password, unauthorized.

## API integration
- Backend API at `API_URL` env var (`https://project.demo.uvix10.com/SSMS/api`).
- All endpoints defined in `src/configs/endpointPaths.ts` as `ENDPOINT_PATHS`.
- Services use axios (imported via shared API client).
- SignalR (`@microsoft/signalr`) for real-time notifications.
- Server actions in `src/server/actions/` and queries in `src/server/queries/` use `fetchWithAuth`.

## Code style
- **Prettier**: single quotes, no semicolons, 120 char line width, 2-space indent, `jsxSingleQuote: true`.
- **ESLint**: extends `next/core-web-vitals`, `prettier`, `@typescript-eslint`.
- **Stylelint**: enforces CSS logical properties (`liberty/use-logical-spec`).
- **EditorConfig**: 2-space indent, LF line endings, trim trailing whitespace.

## Prisma / Database
- Local SQLite for next-auth sessions/accounts (`src/prisma/dev.db`).
- Schema at `src/prisma/schema.prisma`.
- Run `npm run migrate` for migrations. Prisma schema path is configured in `package.json`.

## Build artifacts
- `.next/` — Next.js build output. Do not commit.
- `src/assets/iconify-icons/generated-icons.css` — auto-generated by `build:icons`. Do not edit manually.

## Key reference files
- `src/types/risk/README.md` — risk module type documentation.
- `src/views/smss/module2/inspections/.eslintrc.architecture.js` — architecture lint rules for inspections.
- `src/views/smss/module2/inspections/ARCHITECTURE_RULES.md` — detailed architecture rules.

## Gotchas
- The `dev` script uses a custom `scripts/run-next.mjs` wrapper — do not call `next dev` directly.
- `build` explicitly uses `--webpack` (not turbopack). Turbopack is dev-only.
- The env file has `DATABASE_URL` pointing to a remote SSMS endpoint, but Prisma uses SQLite locally — these serve different purposes.
- `resolutions` and `overrides` in package.json pin React 19.2.1, ESLint 8.57.1 — do not change these without testing.
- The next.config.ts has a catch-all redirect for unmatched paths (excluding `/ar|en|front-pages|images|api|favicon.ico`) — they redirect to `/ar/:path*`.

## Session Summary — Incident Dashboard Recharts Migration

### Goal
Replace 4 injury ApexCharts charts with Recharts to eliminate a persistent vendor-code runtime error (`Cannot read properties of null (reading '1')` at `new Promise` in ApexCharts 3.49 internals).

### Done
- Added dictionary entries for body area, first aid type, health status, and injury type labels (bi-directional Arabic↔English) in en.json/ar.json under `module_3.incidents.injuries.*`
- Created `getLocalizedLabel(key, category)` helper with dictionary fallback
- Added `safeNum(v)` helper (filters NaN/Infinity/null)
- Migrated 4 charts from ApexCharts to Recharts in both `IncidentDashboardView.tsx` and `IncidentDashboardView_clean.tsx`:
  - Health status donut → Recharts `PieChart` + `Pie` + `Cell`
  - Top injury types vertical bar → Recharts `BarChart` with angled X-axis labels
  - First aid type horizontal bar → Recharts `BarChart layout='vertical'`
  - Body area horizontal bar → Recharts `BarChart layout='vertical'`
- Aliased Recharts `Tooltip` as `RechartsTooltip` to avoid name clash with MUI `Tooltip`
- Both files pass ESLint (0 errors, only 4 pre-existing warnings)

### Key Decision
- Recharts was chosen over fixing ApexCharts because the error originates from vendor chunk internals (ApexCharts 3.49.0 + React 19 + Turbopack), not from our formatter or data code

### Relevant Files
- `src/views/smss/module3/dashboard/IncidentDashboardView.tsx` — main dashboard (Recharts migrated)
- `src/views/smss/module3/dashboard/IncidentDashboardView_clean.tsx` — simplified dashboard (Recharts migrated)
- `src/libs/Recharts.tsx` — recharts re-export barrel (`'use client'` wrapper)
- `src/data/dictionaries/en.json` / `ar.json` — injury label translations
- `src/types/incidents/statistics.ts` — type definition with 36 fields

## Session Summary — Confined Space Dashboard i18n

### Goal
Convert `ConfinedSpaceDashboard.tsx` from hardcoded English strings to use the `useConfinedSpaceTranslations()` hook, and fix import grouping to satisfy ESLint.

### Done
- Added `dashboard` section to `ConfinedSpaceTranslations` type with 14 keys (title, subtitle, stat card labels, permit status labels, worker summary labels, completion rate)
- Added English translations in `en.json` under `confinedSpaceModule.dashboard`
- Added Arabic translations in `ar.json` under `confinedSpaceModule.dashboard`
- Updated `ConfinedSpaceDashboard.tsx` to use `t.dashboard.*` references for all UI text
- Fixed import grouping: added blank lines between `react` import, `@mui/*` imports, and `@/*` internal imports

### Relevant Files
- `src/types/confined-space-translations.types.ts` — added `dashboard` subsection
- `src/data/dictionaries/en.json` — added `confinedSpaceModule.dashboard` entries
- `src/data/dictionaries/ar.json` — added `confinedSpaceModule.dashboard` entries (Arabic)
- `src/views/smss/confined-space/ConfinedSpaceDashboard.tsx` — migrated to hook-based translations
