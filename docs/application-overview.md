# EHSS Application — Overview

> Stack: Next.js 16, MUI v7, React 19, TypeScript 5, .NET backend  
> Auth: NextAuth.js v4 with JWT  
> i18n: Custom dictionary system (English + Arabic / RTL)

---

## What Is EHSS?

EHSS (Environment, Health, Safety & Security) is a comprehensive safety management platform. It covers the full EHS lifecycle across multiple modules, from incident reporting to risk management, training, and compliance.

---

## Application Structure

```
src/
├── app/[lang]/
│   ├── (blank-layout-pages)/     ← Auth pages (login, register, forgot-password)
│   ├── (dashboard)/(private)/    ← Standard dashboard pages (apps, charts, forms)
│   └── (modules)/                ← EHSS business modules (see below)
│
├── views/
│   ├── smss/                     ← EHSS module views
│   │   ├── module6/              ← Risk Management views
│   │   └── ...                   ← Other module views
│   ├── incidents/                ← Incident management views
│   ├── apps/                     ← Standard app views (academy, ecommerce, etc.)
│   └── dashboards/               ← Analytics, CRM, ecommerce dashboards
│
├── server/
│   ├── fetchWithAuth.ts          ← Authenticated SSR fetch wrapper
│   ├── cacheTags.ts              ← All cache tag strings
│   ├── queries/                  ← SSR data queries
│   └── actions/                  ← Server Actions (mutations)
│
├── services/                     ← Axios-based client-side read functions
├── types/                        ← TypeScript types and enums
├── lib/                          ← Shared utilities (pagination, etc.)
├── hooks/                        ← Custom React hooks
├── contexts/                     ← React contexts (DictionaryContext, etc.)
├── components/                   ← Shared UI components
├── data/dictionaries/            ← en.json + ar.json translation files
└── configs/                      ← App configuration (i18n, endpoints, etc.)
```

---

## EHSS Modules

| Module                    | Route                                | Description                                                   |
| ------------------------- | ------------------------------------ | ------------------------------------------------------------- |
| Master Data & Compliance  | `/master-data-compliance-management` | Company info, safety policy, employees, licenses, contracts   |
| Operations & Safety       | `/operations-safety`                 | Work permits, inspections, audits, confined spaces, equipment |
| Incidents & Investigation | `/incidents`                         | Incident reporting, investigation, corrective actions         |
| Training & Capacity       | _(training routes)_                  | Training programs, planning, attendance, certificates         |
| Reports & Analytics       | `/reports`                           | Operational, incident, training reports and KPIs              |
| Risk Management           | `/risk-management`                   | Risk register, JSA, hazards, controls, reviews, statistics    |
| First Aid                 | `/first-aid`                         | First aid boxes, alerts, dashboard                            |
| Document Library          | `/document-library`                  | Documents, categories, dashboard                              |
| Environmental             | `/environmental`                     | Environmental monitoring dashboard                            |
| Equipment                 | `/equipment`                         | Equipment safety dashboard                                    |
| Evacuation                | `/evacuation`                        | Emergency evacuation dashboard                                |
| Confined Space            | `/confined-space`                    | Confined space permits dashboard                              |
| Observation               | `/observation`                       | Employee safety observations                                  |
| Task                      | `/task`                              | Safety task management                                        |
| Audit Logs                | `/audit-logs`                        | System audit trail — uses React Query + SignalR               |
| Notifications             | _(global, no dedicated route)_       | Real-time push notifications via SignalR — global provider    |

---

## Authentication

- NextAuth.js with JWT strategy
- Session includes `accessToken` for API calls
- `serverFetch` automatically attaches `Authorization: Bearer <token>`
- Client-side: `axiosInstance` in `src/libs/axios.ts` handles token injection
- Protected routes via Next.js middleware

---

## i18n System

- Two languages: English (`en`) and Arabic (`ar`)
- Arabic is RTL — MUI handles layout mirroring via `theme.direction`
- Language segment in URL: `/en/...` or `/ar/...`
- Dictionary files: `src/data/dictionaries/en.json` and `ar.json`
- Access via `useDictionary()` context hook
- Module-specific hooks: `useRiskTranslations()`, etc.
- Language switch preserves full URL query string (filters, pagination)

---

## Design System

See `docs/design-system.md` for the full UI standard (dashboards, forms, tables, modals, RTL).  
See `docs/system-architecture.md` for infrastructure, stack, routing, providers, and shared components.

Key rules:

- All inputs/cards/modals: `borderRadius: '14px'`
- Buttons: `borderRadius: '6px'`
- Cards: `elevation={0}` with manual border
- Every dashboard card has a gradient top bar + watermark icon
- Color palette: fixed hex values (not MUI CSS vars) for accent colors
- Icons: Remix Icon (`ri-*` classes)
- No `window.confirm` — always use `ConfirmDialog` component
- No hardcoded strings — always use `useDictionary()` / module translation hooks

---

## Data Fetching Strategy

### SSR + CSR Hybrid (Risk Management, Lookups, newer modules)

```
page.tsx (SSR) → serverFetch() → passes initialData as props
Client component → seeds state from props → hasHydratedRef skips first fetch
User interaction → axios (CSR reads) or Server Actions (mutations)
```

### CSR-only (older modules: Incidents, etc.)

Some older modules use pure client-side fetching via `useState` + `useEffect` + axios. These are being migrated to the SSR hybrid pattern.

### React Query (Audit Logs module only)

The Audit Logs module uses a module-scoped `QueryClientProvider` with React Query for data fetching, auto-polling (30s), and cache management. This is the only module using React Query — there is no global `QueryClientProvider`.

### Form Handling

All forms use plain `useState` + manual validation. React Hook Form and Valibot are installed but not used anywhere in the codebase. Do not introduce them for new modules.

---

## API Layer

- Backend: .NET REST API
- Base URL: `process.env.API_URL` (server) or `process.env.NEXT_PUBLIC_API_URL` (client)
- Server-side: `serverFetch()` in `src/server/fetchWithAuth.ts`
- Client-side: `axiosInstance` in `src/libs/axios.ts`
- Endpoint registry: `src/configs/endpointPaths.ts`

---

## Shared Header Components

| Component             | Location                                        | Purpose                                                                                 |
| --------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| `AccidentRateWidget`  | `src/components/safety/AccidentRateWidget.tsx`  | Header icon — opens accident rate calculator popover                                    |
| `AccidentRatePopover` | `src/components/safety/AccidentRatePopover.tsx` | Calculator UI: inputs → POST `/SSMS/api/AccidentRate/calculate` → severity-coded result |
| `useAccidentRate`     | `src/components/safety/useAccidentRate.ts`      | API hook for the calculator                                                             |

The widget lives in the header (`NavbarContent.tsx`) between `ShortcutsDropdown` and `NotificationsDropdown`. It shows a severity badge (green/orange/red) based on the last calculation result and animates on moderate/critical severity.

---

## Key Shared Files

| File                                                | Purpose                                       |
| --------------------------------------------------- | --------------------------------------------- |
| `src/lib/pagination.ts`                             | Pagination utilities — single source of truth |
| `src/server/cacheTags.ts`                           | Cache tag registry — no magic strings         |
| `src/server/fetchWithAuth.ts`                       | Authenticated SSR fetch wrapper               |
| `src/libs/axios.ts`                                 | Authenticated client-side axios instance      |
| `src/contexts/DictionaryContext.tsx`                | i18n dictionary provider                      |
| `src/data/dictionaries/en.json`                     | English translations                          |
| `src/data/dictionaries/ar.json`                     | Arabic translations                           |
| `src/components/layout/shared/LanguageDropdown.tsx` | Locale switch (preserves query string)        |

---

## Documentation Index

| File                           | Contents                                                                            |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `docs/application-overview.md` | This file — app-wide overview                                                       |
| `docs/system-architecture.md`  | Full infrastructure, stack, routing, providers, state, API layer, shared components |
| `docs/design-system.md`        | UI design standard — dashboards, cards, forms, tables, modals, RTL                  |
| `docs/enhanced-menu-search.md` | Bilingual menu search system                                                        |
| `docs/risk-management/`        | Full Risk Management module documentation                                           |
| `docs/incidents/`              | Incidents module API and flow reference                                             |
