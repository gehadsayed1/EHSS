# Risk Management Module — Phase 1 Refined Audit

> Scope: Risk Register, JSA, Hazard Identification, Reviews, Statistics
> Excluded: Controls domain (fields, tables, icons, logic)

---

## 1. Folder & File Structure

```
src/
+-- app/
¦   +-- api/
¦   ¦   +-- Risk/route.ts           ? BFF proxy — DEAD CODE
¦   ¦   +-- Risks/route.ts          ? Duplicate proxy — DEAD CODE
¦   +-- [lang]/(modules)/risk-management/
¦       +-- risk-listing/page.tsx
¦       +-- risk-assessment/page.tsx        ? ComingSoon placeholder
¦       +-- risk-review-monitoring/page.tsx
¦       +-- job-risk-analysis/page.tsx + create/ + [id]/
¦       +-- hazard-identification/page.tsx + [id]/[tab]/
¦       +-- statistics/page.tsx
¦
+-- services/
¦   +-- riskService.ts              ? CRUD + pagination
¦   +-- riskAssessmentService.ts    ? Assessment CRUD
¦   +-- riskReviewService.ts        ? Reviews CRUD + close/reopen
¦   +-- jsaService.ts               ? JSA CRUD + approve/expire
¦
+-- views/smss/module6/
¦   +-- list/                       ? RiskListTable (God Component), AddRiskForm, hooks
¦   +-- details/                    ? RiskDetailLayout, RiskDetailContext, tab sections
¦   +-- jsa/                        ? JSA list, detail, wizard, approve dialog
¦   +-- hazards/                    ? Hazard list, detail, modal, steps
¦   +-- reviews/                    ? Cross-risk review monitoring
¦   +-- statistics/
¦
+-- types/risk/enums.ts             ? All domain enums (bilingual, namespace fns)
+-- utils/riskCalculation.ts        ? Pure scoring functions
+-- utils/riskLifecycle.ts          ? Status resolution logic
+-- hooks/useRiskTranslations.ts    ? i18n hook
+-- configs/endpointPaths.ts        ? Centralized API path registry
```

---

## 2. Component Responsibilities

| Component | Responsibility |
|---|---|
| `page.tsx` files | Pure routing shells — zero logic |
| `RiskListTable.tsx` | Data fetch, pagination, filters, URL sync, table render, modal orchestration — God Component |
| `RiskDetailLayout.tsx` | Fetches parent risk, provides via Context, renders tab navigation |
| `RiskDetailContext.ts` | Typed context + `useRiskDetail` hook for tab children |
| `AssessmentsSection.tsx` | Fetches assessments independently, renders assessment table |
| `ReviewsSection.tsx` | Fetches reviews via context risk, renders timeline, handles close/reopen |
| `useRiskForm.ts` | Multi-step form state, chemical type detection, edit hydration |
| `useFormValidation.ts` | Step-level validation rules |
| `riskCalculation.ts` | Pure: score = (L+1)×(S+1), level thresholds, decision suggestion |
| `riskLifecycle.ts` | Single source of truth for status resolution |
| `enums.ts` | Domain vocabulary with bilingual label resolution |

---

## 3. Data Flow

```
Browser
+-? page.tsx (routing shell)
    +-? View Component (RiskListTable / RiskDetailLayout / JSAList / HazardList)
        +-? Service function (getRisks / getJSAs / getHazards)
            +-? axiosInstance ? Bearer token ? External .NET API

RiskDetailLayout
+-? getRiskById() ? RiskDetailContext
+-? AssessmentsSection ? getRiskAssessments()
+-? ReviewsSection ? getReviews()

Dead paths:
/api/Risk/ and /api/Risks/ ? never called, bypass auth, hardcode raw IP
```

---

## 4. Fetching Strategy

Entirely CSR. Every page is a thin server shell that immediately renders a `use client` view. All data fetching is `useEffect` on mount. No SSR, ISR, or Server Component data fetching anywhere.

---

## 5. State Management

- **Local useState** — dominant pattern; each component owns loading/error/data
- **React Context** — `RiskDetailContext` shares the loaded risk + `refreshRisk` to tab children
- **Custom hooks** — `useRiskForm` and `useFormValidation` extract form state from the modal
- **No external state library** — no Redux, Zustand, React Query, or SWR; no caching layer
- **Session state** — `useSession()` used in AssessmentsSection and ReviewsSection for current user name

---

## 6. Issues by Severity

### Critical

1. **Broken middleware route matching** — `middleware.ts` protects `/en/apps/risk` but actual routes are `/en/risk-management/...`. The module has no auth protection at the route level.
2. **Dead API proxy routes with hardcoded IP** — `/api/Risk/` and `/api/Risks/` are never called by the service layer, bypass auth, and contain a hardcoded raw IP (`http://216.144.248.228/api`).
3. **Detail tab navigation routing bug** — `RiskDetailLayout.tsx` navigates to `/${locale}/apps/risk/${id}/${slug}` but the App Router path is `/${locale}/risk-management/...`. Tab navigation produces 404s.

### High

4. **God Component — RiskListTable.tsx** — ~400+ lines handling fetch, pagination, filters, URL sync, columns, render, delete, and modal orchestration.
5. **No caching for lookup data** — `getUsers()` and `getDepartments()` fetched independently in 3+ components with no deduplication.
6. **Flat RiskDataType with no discriminated union** — 40+ fields on one interface; `isChemical` inferred by checking SDS field presence — fragile.
7. **Debug logging in production** — `riskControlsService.ts` has 15+ `console.log` statements including full URLs, payloads, and response bodies.

### Medium

8. **Submit logic in UI components** — `AddRiskModal`, `AssessmentForm` call service functions directly in submit handlers.
9. **`window.confirm` for delete** — used in multiple sections; not translatable, not styleable, not testable.
10. **`statusMap` hardcoded inline** — enum-to-display mapping defined inside `RiskListTable`; breaks silently if backend values change.
11. **Middleware matcher too narrow** — only covers `/(dashboard)/(private)/:path*`; actual module routes not covered.
12. **`endpointPaths.ts` naming inconsistency** — `Risk.risks` ? `/Risk/risks`, `Risk.listing` ? `/Risk/paged`; same resource, two keys, inconsistent convention.

### Low / Informational

13. **Module named `module6` in views, `risk-management` in router** — dual naming creates navigation overhead.
14. **No Zod or schema validation at service boundary** — malformed payloads reach the backend silently.
15. **`risk-assessment` page is a ComingSoon placeholder** — assessment model, service, and UI are fully implemented inside the detail view but not connected to the standalone page.
16. **`ReviewsSection` suppresses exhaustive-deps** — `fetchReviews` should be wrapped in `useCallback`.

