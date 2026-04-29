# Job Safety Analysis (JSA) Module

> Routes: `/risk-management/job-risk-analysis`  
> Views: `src/views/smss/module6/jsa/`  
> Queries: `src/server/queries/jsaQueries.ts`  
> Actions: `src/server/actions/jsaActions.ts`

---

## 1. Workflow

```
Create (Draft) → Approve (requires signature) → Expire
```

Only Draft JSAs can be edited or approved.  
Only Approved JSAs can be expired.

---

## 2. Data Model

### Wire Type (API)

```ts
interface JSAResponse {
  id: string
  jsaNumber: string
  taskName: string
  taskNameAr: string
  locationId: string | null
  locationName: string | null
  departmentId: string | null
  departmentName: string | null
  status: number // JSAStatus enum
  statusName: string
  statusColor: string
  approvedById: string | null
  approvedByName: string | null
  approvedAt: string | null
  approverSignature: string | null
  expiryDate: string | null
  steps: JSAStepResponse[]
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}
```

### Domain Aggregate (Internal)

```ts
interface JSAAggregate {
  id: string
  jsaNumber: string
  taskName: string
  steps: JSAStep[]
  riskSummary: JSARiskSummary // computed at runtime
}

interface JSAStep {
  id: string
  stepNumber: number
  description: string
  descriptionAr: string
  hazards: JSAHazardReference[]
  controls: JSAControlReference[]
  likelihood: LikelihoodLevel
  severity: SeverityLevel
  riskScore: number // (likelihood + 1) × (severity + 1)
  riskLevel: RiskLevel
}
```

### Risk Summary (Computed, Not Stored)

```ts
interface JSARiskSummary {
  totalSteps: number
  totalHazards: number
  totalControls: number
  avgRiskScore: number
  overallRiskLevel: RiskLevel // highest level across all steps
  stepSummaries: JSAStepSummary[]
}
```

---

## 3. Mapping Layer

```ts
// src/services/jsaMapper.ts

// Wire → Domain
mapJSAResponseToDomain(wire: JSAResponse): JSAAggregate

// Domain → Create payload
mapDomainToCreatePayload(domain: JSAAggregate): JSACreateData

// Compute risk summary (no API call)
computeJSARiskSummary(domain: JSAAggregate): JSARiskSummary
```

---

## 4. SSR Query

```ts
// src/server/queries/jsaQueries.ts
export async function fetchJSAPaged(params: JSAPagedParams = {}): Promise<JSAPagedResponse> {
  const query = buildQuery({
    Page: params.Page,
    PageSize: params.PageSize,
    SearchTerm: params.SearchTerm,
    status: params.status,
    departmentId: params.departmentId
  })
  return serverFetch<JSAPagedResponse>(`/Risk/jsas/paged${query}`, {
    next: { tags: [CACHE_TAGS.jsas] }
  })
}
```

---

## 5. Server Actions

```ts
// src/server/actions/jsaActions.ts
createJSAAction(payload: JSACreateData): Promise<ActionResult<JSAResponse>>
updateJSAAction(id: string, payload: JSAUpdateData): Promise<ActionResult<JSAResponse>>
deleteJSAAction(id: string): Promise<ActionResult>
approveJSAAction(id: string, payload: { signature: string; expiryDate?: string }): Promise<ActionResult>
expireJSAAction(id: string): Promise<ActionResult>
```

Cache invalidation:

- Create/Delete/Approve/Expire → `updateTag(CACHE_TAGS.jsas)`, `updateTag(CACHE_TAGS.statistics)`
- Update → `updateTag(CACHE_TAGS.jsaById(id))`, `updateTag(CACHE_TAGS.jsas)`

---

## 6. Risk Score Calculation

```
score = (likelihood + 1) × (severity + 1)   range: 1–36

Score  1–4   → Low      (RiskLevel.Low)
Score  5–12  → Medium   (RiskLevel.Medium)
Score 13–24  → High     (RiskLevel.High)
Score 25–36  → Very High (RiskLevel.VeryHigh)
```

This is computed in `src/utils/riskCalculation.ts` — pure function, no side effects.

---

## 7. Hazards & Controls in JSA

Hazards and controls inside a JSA are **free-text references**, not linked to master data. They are stored per step as strings.

The source of truth for hazard master data is the Hazard Identification module (`/Risk/hazards`).

When the backend evolves to support ID-based hazard linking, only `JSAHazardReference` and the mapper need to change — no view code changes required.

---

## 8. Approval Flow

1. User clicks Approve on a Draft JSA
2. Dialog opens with optional expiry date + signature canvas
3. User draws signature
4. `approveJSAAction(id, { signature, expiryDate })` is called
5. Status changes to Approved, approver name + date recorded

---

## 9. JSA Filters

| Filter     | URL Param      | Values                                     |
| ---------- | -------------- | ------------------------------------------ |
| Search     | `SearchTerm`   | Free text                                  |
| Status     | `status`       | `'0'` Draft, `'1'` Approved, `'2'` Expired |
| Department | `departmentId` | UUID                                       |

---

## 10. Key Files

| File                               | Purpose                                   |
| ---------------------------------- | ----------------------------------------- |
| `src/types/jsa/index.ts`           | Domain model types                        |
| `src/services/jsaService.ts`       | Wire types + axios read functions         |
| `src/services/jsaMapper.ts`        | Wire ↔ domain mapping + risk computation |
| `src/server/queries/jsaQueries.ts` | SSR paged query                           |
| `src/server/actions/jsaActions.ts` | All JSA mutations                         |
| `src/views/smss/module6/jsa/`      | All JSA UI components                     |
