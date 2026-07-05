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
- Build uses Turbopack (default in Next 16), dev uses `--turbopack`. If build fails, add `--webpack` flag back.

## Architecture
### App routing
- All routes are under `src/app/[lang]/` with i18n locale prefix (`ar` default, `en`).
- `next.config.ts` redirects `/` → `/ar/dashboards/landing`, and `/:lang/dashboard` → `/:lang/dashboards/landing`. Unmatched paths default to `/ar/:path*`.
- Route groups:
  - `(dashboard)/(private)/` — authenticated dashboard pages (business, executive, landing)
  - `(modules)/` — feature modules (23 total):
    - `admin-tasks`, `audit-logs`, `confined-space`, `document-library`, `environmental`, `equipment`, `evacuation`, `first-aid`, `incidents`, `inspection-checklists`, `inspection-templates`, `inspection-types`, `lookups`, `master-data-compliance-management`, `niosh`, `observation`, `operations-safety`, `reports`, `risk-management`, `spi`, `task`, `training`, `work-permits`
  - `(blank-layout-pages)/` — login, register, forgot-password (guest-only group)
- **Landing page**: `src/views/landing/LandingDashboardView.tsx` — main dashboard after login.

### Code organization
- `src/services/` — API client modules: training/, incident/, operations-safety-services/, (companyDataModule)/, spi/, plus standalone files (firstAidService, nioshService, reportService, documentLibraryService, observationService, taskService, jsaService, risk* services).
- `src/configs/endpointPaths.ts` — **single source of truth** for all API endpoint paths. 31 top-level module keys: training, auth, departments, sites, employees, externalEntities, roles, incidents, users, Risk, operationsSafety (inspections, work permits, environmental, confined space, audits), documentLibrary, companyData, lookup, notifications, notify, equipment, accidentRate, spi, evacuation, auditLogs, niosh, reports, task, tasks (plural — unified admin tasks), observation.
- `src/configs/i18n.ts` — locales: `['en', 'ar']`, default `ar`, direction map.
- `src/views/` — page-level view components:
  - `smss/module1/` — Company info, safety policy/structure, employees, contracts, licenses, external entities, user permissions (57 files)
  - `smss/module2/` — Operations safety: audits, confined-spaces, environmental-cases, equipment, evacuations, inspections, inspections-settings, work-permits, work-permits-settings (160 files — largest)
  - `smss/module3/` — Incident dashboard + incident list (3 files)
  - `smss/module6/` — Risk management: hazards, controls, reviews, JSA, risk register, statistics, details (68 files)
  - `smss/admin-tasks/` — Cross-module unified task tracking dashboard (10 files)
  - `smss/confined-space/` — dashboard + templates (6 files)
  - `smss/environmental/` — dashboard + case-types + templates (7 files)
  - `smss/equipment/` — dashboard + types + checklists + inspections + ppms + calibrations (8 files)
  - `smss/evacuation/` — dashboard + team-assignments + templates (8 files)
  - `smss/first-aid/` — boxes CRUD, usage, alerts, items (13 files)
  - `smss/niosh/` — analysis CRUD with guidance cards (8 files)
  - `smss/reports/` — templates, schedules, KPIs, prebuilt reports, generator (10 files)
  - `smss/documentLibrary/` — categories tree + documents + dashboard (3 files)
  - `smss/audit-logs/` — dashboard viewer (1 file)
  - `smss/lookups/` — activities, regions, cities CRUD + statistics (15 files)
  - `smss/observation/` — full observation CRUD: detail, forms, list, dashboard (17 files)
  - `smss/task/` — full operations safety task CRUD: detail, forms, list, ratings, workflow, dashboard (19 files)
  - `smss/shared/` — ModuleStatCard component (1 file)
  - `spi/` — accident-rate, LTIR, LTIFR, accident-cost-rate calculators + dashboard (5 files)
  - `incidents/` — standalone incident module with form, list, actions, details (24 files)
  - `modules/training/` — standalone training module: certificates, employees, plans, programs, sessions (17 files)
  - `executive/` — Executive dashboard with KPI strips, chart widgets (14 files)
  - `landing/` — LandingDashboardView + excel data export (2 files)
  - `audit-logs/` — full audit log viewer with components, hooks, services, state (18 files)
  - `notifications/` — composer, preferences, list (3 files)
- `src/types/` — TypeScript types: training/ (11), incidents/ (12), risk/ (5), smss/ (companyDataModule/ 10 + 7 root-level), spi/, reports/, equipment/, apps/ (10), pages/ (4), notifications, menuTypes, unified-task.types, confined-space-translations, environmental-translations, observation-translations, task-translations, work-permit-translations, corrective-status.enum.
- `src/prisma/schema.prisma` — local SQLite schema (used by next-auth).
- `src/server/actions/` — 24 server action files: activity, assessment, city, confinedSpace, confinedSpaceTemplate, control, environmental, environmentalCaseType, environmentalTemplate, equipment, evacuation, evacuationTemplate, hazard, inspection, jsa, niosh, observation, region, report, review, risk, task, workPermit, workPermitTemplate.
- `src/server/queries/` — 27 query files: activity, auditLog, audit, city, combinedDashboard, company, confinedSpaces, control, dashboardStatistics, environmental, equipment, evacuation, hazard, inspection, jsa, lookup, lookupStatistics, niosh, observation, region, report, review, risk, statistics, task, unifiedTask, workPermits.
- `src/redux-store/` — Redux store with slices: calendar, chat, company, email, incident, kanban, notification, user.
- `src/hooks/` — 39 hooks across 39 files: paged data hooks (~14), translation hooks (~11), incident sub-entity hooks (~7), inspection performance hooks (~4), utility hooks (~3). Includes companyDataModule/ (5 hooks: useBase64Img, useExternalEntities, useGlobalSearch, useLicenses, useLicenseTypes).
- `src/components/` — 16 subdirectories + 9 standalone files. Notable: layout/ (horizontal/vertical/shared — ~30 files), dialogs/ (16 subdirs — ~28 files), ssmsComponents/ (18 files incl. incidents/ subdir), dashboard/ (15 widgets), reports/ (4 templates + 12 section components), spi/ (8 SPI components), safety/ (AccidentRateWidget + hook), anatomy/ (body maps for injuries), workflow/ (ActivityTimeline), theme/ (theme system).
- `src/constants/` — assignmentTypes.ts, controlTypes.ts, confinedSpaceConstants.ts (PPE + entry conditions), featureFlags.ts.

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
- All endpoints defined in `src/configs/endpointPaths.ts` as `ENDPOINT_PATHS`. 31 top-level module keys: training, auth, departments, sites, employees, externalEntities, roles, incidents, users, Risk, operationsSafety (inspections, work permits, environmental, confined space, audits), documentLibrary, companyData, lookup, notifications, notify, equipment, accidentRate, spi, evacuation, auditLogs, niosh, reports, task, tasks (plural — unified admin tasks), observation.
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
- The `ExportButton` component accepts both `rtl?: boolean` and `langValue?: string` (alias for RTL detection). Use `langValue` when you have a locale string, `rtl` when you have a boolean.
- The `ListExportColumn.key` type accepts `keyof T`, `string`, `(keyof T)[]`, or a function `(item, index) => value`. Use string keys for fields not in the type definition.

## Session Summary — Excel Export Build Error Fixes + CompanyInfoModal

### Goal
Fix 16 pre-existing TS2657/TS1005/TS1128 build errors in IncidentList.tsx and ObservationList.tsx that blocked Turbopack builds, and add ExportButton to the CompanyInfoModal.

### Done
- **Root cause** in `ObservationList.tsx`: Missing `}` in `sx={{ ... 'wrap'}>` (should be `'wrap' }}>`) caused the JSX parser to lose track of the tree structure, cascading through all subsequent JSX.
- **Fixed ObservationList.tsx**: Removed the `}}>` → `}>` truncation by restoring the closing `}}>`.
- **Fixed IncidentList.tsx**: Added `ExportButton`, `PermissionGate`, `PERMISSIONS` imports; replaced old inline export Button with `<ExportButton>`; removed unused `exportingExcel` state and `handleExportExcel` function.
- **Added `langValue` to ExportButton**: New optional prop `langValue?: string` as an alias for `rtl`, auto-converts `'ar'` → RTL. Fixes TS errors in 30+ caller files.
- **Fixed `exportColumns.ts` type errors**: Fixed import paths (`@/types/incidents/incidentListItem` → `@/types/incidents`), widened `ListExportColumn.key` type to accept `string | (keyof T)[]`, fixed `buildListExcelSheet.ts` indexing logic, fixed `AuditLog` column field names to match actual type.
- **Added ExportButton to CompanyInfoModal**: Inline column definitions for `CompanyInfo` type, ExportButton in DialogActions alongside Close button.

### Verification
- `npx tsc --noEmit`: 0 errors introduced (only 20 pre-existing errors remain in other modules: CorrectiveActionsListView, training, first-aid, audit findings, Corrector, module 6, niosh)

### Relevant Files
- `src/views/smss/observation/list/ObservationList.tsx` — fixed missing `}` in JSX expression
- `src/views/smss/module3/incidents/IncidentList.tsx` — migrated to ExportButton
- `src/components/shared/ExportButton.tsx` — added `langValue` prop alias
- `src/utils/listExcelColumns.ts` — widened key type to accept `string | (keyof T)[]`
- `src/utils/buildListExcelSheet.ts` — fixed indexing for widened key types
- `src/utils/exportColumns.ts` — fixed import paths and AuditLog column defs
- `src/components/ssmsComponents/CompanyInfoModal.tsx` — added ExportButton

## Session Summary — Locale-Aware Columns + RTL Excel Alignment

### Goal
Apply locale-aware (fieldAr || field) fallback to all export column definitions and make RTL alignment work in generated Excel files.

### Done
- **Converted 21 paired `field` + `fieldAr` columns** into single locale-aware accessor `(row) => row.fieldAr || row.field || '-'` across all module export columns (risk, hazard, control, JSA, program, plan, box, item catalog, contract, employee, external entity, user, activity, region, city, inspection template, case type, safety role, department, site, safety policy)
- **Added `rtl?: boolean` to `ExcelSheet` interface** in `DashboardExcelButton.tsx` — sheets now carry RTL flag through to the workbook builder
- **Wired `options.rtl` through `buildListExcelSheet`** — passes `ListExportOptions.rtl` to the returned sheet
- **Applied RTL data cell alignment in `buildWorkbook`** — when `sheet.rtl` is true, all data cells use `align: 'right'` instead of the default left/center
- **Fixed 2 type errors** in `contractExportColumns` and `safetyPolicyExportColumns` — used `(row: any)` casts where API fields (`contractorNameAr`, `titleAr`) aren't in the TS type definitions

### Verification
- `npx tsc --noEmit`: 0 new errors (same 20 pre-existing)

### Relevant Files
- `src/utils/exportColumns.ts` — all 21 locale-aware column conversions + 2 `any` casts
- `src/utils/buildListExcelSheet.ts` — passes `options.rtl` to sheet
- `src/components/dashboard/DashboardExcelButton.tsx` — `ExcelSheet.rtl` field + `buildWorkbook` RTL alignment
