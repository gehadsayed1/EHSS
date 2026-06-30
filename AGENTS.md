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

## Session Summary — Admin Task Tracking Module

### Goal
Build a new cross-module admin task tracking dashboard using the new `/api/Tasks` (plural) endpoints, with multi-select filters, summary stats, paginated table, and proper navigation placement.

### New Files Created (11 files)
- `src/types/unified-task.types.ts` — `UnifiedTaskItemDTO`, `UnifiedTaskListResponse`, `UnifiedTaskSummary`, `UnifiedTaskParams`
- `src/views/smss/admin-tasks/constants/unifiedTaskConstants.ts` — `UNIFIED_SOURCE_TYPES` (19 types with icons/colors), `UNIFIED_TASK_STATUSES` (9 statuses with MUI colors), sort options, helper functions
- `src/server/queries/unifiedTaskQueries.ts` — 4 server query functions for `/api/Tasks` endpoints (list, user, department, summary)
- `src/views/smss/admin-tasks/AdminTaskList.tsx` — Main client page: axios fetch with dynamic filters, integrates summary bar + filters + table
- `src/views/smss/admin-tasks/components/AdminSummaryBar.tsx` — 5 stat cards (total, open, in-progress, completed, overdue)
- `src/views/smss/admin-tasks/components/AdminTaskTable.tsx` — Table container with head + pagination, delegates to sub-components
- `src/views/smss/admin-tasks/components/AdminTaskTableRow.tsx` — Single table row with deep-link navigation to source module
- `src/views/smss/admin-tasks/components/AdminTaskTableSkeleton.tsx` — Loading skeleton (5 rows)
- `src/views/smss/admin-tasks/components/AdminTaskTableEmpty.tsx` — Empty state with inbox icon
- `src/views/smss/admin-tasks/components/AdminTaskFilters.tsx` — Multi-select source type + status filters, sort controls, search input
- `src/app/[lang]/(modules)/admin-tasks/page.tsx` — SSR route with metadata + dictionary
- `src/app/[lang]/(modules)/admin-tasks/loading.tsx` — Centered spinner
- `src/app/[lang]/(modules)/admin-tasks/error.tsx` — Error card with try-again button

### Existing Files Edited (9 files)
- `.opencode/skills/ehss-api/swagger.json` — replaced with live version containing /api/Tasks endpoints
- `.opencode/skills/ehss-api/SKILL.md` — added Tasks (plural) section with enum tables
- `src/configs/endpointPaths.ts` — added `tasks` block (4 endpoints)
- `src/server/cacheTags.ts` — added `unifiedTasks` cache tag
- `src/data/navigation/verticalMenuData.tsx` — added "Admin & Monitoring" section with Task Tracking entry
- `src/data/navigation/horizontalMenuData.tsx` — mirrored navigation entry
- `src/app/[lang]/layout.tsx` — added `admin-tasks` to ROUTE_TITLES
- `src/data/dictionaries/en.json` — added `adminTasks` module + navigation labels
- `src/data/dictionaries/ar.json` — added Arabic translations for admin tasks

### Navigation Placement
- New "Admin & Monitoring" section at bottom of EHSS Modules (after SPI)
- Single entry: "Task Tracking" → `/admin-tasks`
- Route title: `['admin-tasks', 'Task Tracking', 'تتبع المهام']`

### Key Decisions
- New module entirely separate from existing Task CRUD (which stays under Operations Safety)
- Cross-module unified view across all 19 source modules (TaskSourceTypes 1-19)
- Deep-links navigate to source module in same tab via `detailsUrl`
- `myRole` displayed as a chip (no query filter available)
- Uses axios client-side fetch (same pattern as TaskDashboard)
- Component decomposition: table broken into skeleton / empty / row sub-components

### Type Enums (from backend contract)
- **SourceTypes** (1-19): Inspection, Audit, CorrectiveAction, Investigation, ControlMeasure, SafetyTask, Environmental, ConfinedSpace, Permit, RiskReview, RiskAssessment, JSA, Evacuation, EquipmentInspection, EquipmentPPM, EquipmentCalibration, Hazard, RiskRegister, EnvironmentalCase
- **Statuses** (0-8): Draft, Open, InProgress, Pending, Completed, Approved, Closed, Overdue, Rejected

## Session Summary — Notification Composer Refactor

### Goal
Destructure the monolithic NotificationComposerView into small granular reusable child components, extract URLs and keys into a dedicated constants file, and verify icons appear in all dropdown menus.

### New Files Created (4 files)
- `src/modules/notifications/constants/notificationLinks.ts` — `LinkTargetOption` interface + `LINK_TARGET_OPTIONS` array (18 link targets with `icon`, `matchType`, bilingual labels). Single source of truth for notification navigation links.
- `src/modules/notifications/components/NotificationTypeSelect.tsx` — Reusable notification type dropdown with icons, colors, and helper text. Props: `value`, `onChange`, `options`, `isAr`, `label`, `helperText`.
- `src/modules/notifications/components/LinkTargetSelect.tsx` — Reusable link target dropdown with icons. Props: `value`, `onChange`, `options`, `isAr`, `label`.
- `src/modules/notifications/components/RecipientSelector.tsx` — Reusable recipient selector (radio group + UserPicker for user, radio group for role, static text for all). Handles the UserPicker's `locale` prop for bilingual names.

### Existing Files Edited (2 files)
- `src/views/notifications/NotificationComposerView.tsx` — Reduced from 353 to 302 lines. Removed inline `LinkTargetOption` interface + `LINK_TARGET_OPTIONS` array + all inline MUI markup for recipient, type select, and link target. Replaced with 3 child component imports + 3 JSX tags. Removed unused MUI imports (RadioGroup, FormControlLabel, Radio, FormControl, FormLabel, FormHelperText, Select, MenuItem).
- `src/modules/notifications/index.ts` — Added barrel exports for `LinkTargetOption`, `LINK_TARGET_OPTIONS`, `NotificationTypeSelect`, `LinkTargetSelect`, `RecipientSelector`.

## Session Summary — Inspection Module Bug Fixes

### Goal
Fix inspection module payload shape mismatches, missing endpoints, silent error swallows, hook placement violations, and update swagger.json / SKILL.md.

### Done
- **Phase 1.1**: Fixed `updateInspectionAction` payload shape — removed nested `{ id, model: {...} }` wrapper, now sends flat `{ id, location, locationAr, ... }` matching `UpdateInspectionModel` (flat id at root).
- **Phase 1.2**: Fixed `inspectionResults` in `useInspectionPerform` — strips `isAcceptedLocally`/`isSavedInDB` before POST to avoid `additionalProperties: false` 400 rejection from API.
- **Phase 1.3**: Verified View/Edit buttons already work in `InspectionTable.tsx` — View navigates to detail page via Next.js `Link`, Edit opens `InspectionForm` via `OpenDialogOnElementClick`.
- **Phase 1.4**: Fixed `Inspector.tsx` catch block — changed success toast `'success'` → `'error'` with `error.message` instead of hardcoded success message.
- **Phase 1.5**: Added missing endpoints to `endpointPaths.ts` — `inspectionTemplatesToggle`, `inspectionChecklistsToggle`, `inspectionChecklistItemsPaged`, `inspectionFindingsPaged`, `inspectionUploadAttachment`, `inspectionDeleteUpload`. Added cache tags to `cacheTags.ts` — `inspectionTypes`, `inspectionTemplates`, `inspectionChecklists`, `inspectionChecklistItems`, `inspectionFindings`.
- **Phase 2**: Fixed React Rules of Hooks violation in `InspectionPerformDialog.tsx` — moved `useInspectionPerform`, `useInspectionDraft`, `useInspectionForm` hooks before conditional early returns. Fixed silent `.catch(() => {})` in `InspectionDetails.tsx` — added `console.error` with descriptive messages.
- **Phase 3**: Updated `swagger.json` with live API spec (827KB), expanded `SKILL.md` inspection endpoint table (6 → 36 rows covering all methods), updated `AGENTS.md`.

### Key Decisions
- Hooks must always come before any conditional return in React — `inspectionId`/`templateId` destructured early with `?? {}` fallback
- API `CreateInspectionResultModel` uses `additionalProperties: false` — frontend must strip `isAcceptedLocally`/`isSavedInDB` from every result before POST
- View/Edit actions in `InspectionTable.tsx` are self-contained (inline Link + OpenDialogOnElementClick) — `onView`/`onEdit` callbacks on `InspectionTable` are unused dead code

### Relevant Files
- `src/hooks/useInspectionPerform.ts` — stripped extra fields before POST (line 169)
- `src/server/actions/inspectionActions.ts` — flattened update payload (removed `model` wrapper)
- `src/views/smss/module2/inspections/components/InspectionPerformDialog.tsx` — hooks moved before early returns
- `src/views/smss/module2/inspections/inspection-corrective-actions/Inspector.tsx` — toast severity fixed (line 368)
- `src/views/smss/module2/inspections/InspectionDetails.tsx` — silent .catch() → console.error (lines 156-162)
- `src/configs/endpointPaths.ts` — added 6 new inspection endpoints
- `src/server/cacheTags.ts` — added 5 new inspection settings tags
- `.opencode/skills/ehss-api/swagger.json` — replaced with live API spec
- `.opencode/skills/ehss-api/SKILL.md` — expanded inspection endpoint table (6→36 rows)
- `AGENTS.md` — added this session summary
