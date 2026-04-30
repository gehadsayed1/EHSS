# Risk Management Module — Overview

> Last updated: April 2026
> Stack: Next.js 16, MUI v7, React 19, TypeScript 5, .NET backend

---

## What Is This Module?

The Risk Management module (Module 6) is the core safety risk tracking system of the EHSS platform. It covers the full risk lifecycle from identification to closure, including hazard tracking, control measures, job safety analysis, and periodic reviews.

---

## Sub-Modules

| Sub-Module                | Route                                     | Purpose                              |
| ------------------------- | ----------------------------------------- | ------------------------------------ |
| Risk Register             | `/risk-management/risk-listing`           | Create, view, edit, and manage risks |
| Controls Management       | `/risk-management/controls-management`    | Track control measures per risk      |
| Hazard Identification     | `/risk-management/hazard-identification`  | Identify and classify hazards        |
| Job Safety Analysis (JSA) | `/risk-management/job-risk-analysis`      | Step-by-step task safety analysis    |
| Risk Review & Monitoring  | `/risk-management/risk-review-monitoring` | Periodic review tracking             |
| Statistics                | `/risk-management/statistics`             | Aggregated risk KPIs and charts      |

---

## Key Architecture Principles

1. **URL is the only source of truth** — page, pageSize, filters, search all live in the URL
2. **SSR + CSR hybrid** — server renders initial data; client handles interactions
3. **DTO split** — `RiskListItemDTO` for tables, `RiskDataType` for forms/detail
4. **Server Actions only for mutations** — no axios in UI for writes
5. **Cache tags** — every SSR fetch is tagged; mutations bust the cache via `updateTag()`
6. **`Promise.allSettled` in SSR pages** — partial failures never break the page render
7. **`sharedCacheUtils`** — client-side in-memory cache (5 min TTL) for lookup data CSR fallback

---

## Folder Structure

```
src/
├── app/[lang]/(modules)/risk-management/
│   ├── _context/LocaleContext.ts           ← locale provider for the module
│   ├── risk-listing/page.tsx
│   ├── controls-management/page.tsx
│   ├── hazard-identification/page.tsx
│   ├── job-risk-analysis/page.tsx
│   │   ├── create/page.tsx
│   │   └── [id]/page.tsx
│   ├── risk-review-monitoring/page.tsx
│   ├── statistics/page.tsx
│   └── layout.tsx
│
├── server/
│   ├── fetchWithAuth.ts                    ← SSR fetch wrapper (serverFetch + buildQuery)
│   ├── cacheTags.ts                        ← all cache tag strings (CACHE_TAGS registry)
│   ├── queries/
│   │   ├── riskQueries.ts
│   │   ├── controlQueries.ts
│   │   ├── hazardQueries.ts
│   │   ├── jsaQueries.ts
│   │   └── lookupQueries.ts
│   └── actions/
│       ├── riskActions.ts
│       ├── controlActions.ts
│       ├── hazardActions.ts
│       ├── jsaActions.ts
│       ├── assessmentActions.ts
│       └── reviewActions.ts
│
├── views/smss/module6/
│   ├── list/                               ← Risk Register UI
│   ├── details/                            ← Risk Detail (tabs)
│   ├── jsa/                                ← JSA UI
│   ├── hazards/                            ← Hazard UI
│   ├── reviews/                            ← Review monitoring UI
│   └── statistics/                         ← Statistics UI
│
├── services/
│   ├── riskService.ts                      ← DTOs + axios read functions
│   ├── jsaService.ts                       ← JSA wire types + axios
│   ├── hazardService.ts
│   ├── controlService.ts
│   ├── riskAssessmentService.ts
│   └── sharedCacheUtils.ts                 ← client-side in-memory lookup cache (5 min TTL)
│
├── types/risk/
│   └── enums.ts                            ← all domain enums (bilingual)
│
├── lib/
│   └── pagination.ts                       ← pagination utilities (single source of truth)
│
└── hooks/
    └── useRiskTranslations.ts              ← central i18n hook for the module
```

---

## Documentation Index

| File                          | Contents                                                   |
| ----------------------------- | ---------------------------------------------------------- |
| `01-ssr-architecture.md`      | SSR + CSR hybrid pattern, data flow, hydration             |
| `02-listing-tables.md`        | Table architecture, pagination, URL state                  |
| `03-forms-crud.md`            | Form wizard, CRUD operations, Server Actions               |
| `04-filters.md`               | Filter architecture, URL sync                              |
| `05-ui-design.md`             | Design system, component patterns                          |
| `06-translations.md`          | i18n setup, translation keys, RTL                          |
| `07-dto-types.md`             | DTO split, type definitions, enums                         |
| `08-cache-tags.md`            | Cache invalidation strategy                                |
| `09-jsas.md`                  | JSA module specifics                                       |
| `09b-jsas-user-guide.md`      | User-facing JSA guide                                      |
| `10-anti-patterns.md`         | Forbidden patterns and why                                 |
| `11-localization-patterns.md` | LocaleProvider, enum labels, lookup maps, bilingual fields |
| `12-golden-prompts.md`        | Copy-paste prompts to scaffold any new module              |
