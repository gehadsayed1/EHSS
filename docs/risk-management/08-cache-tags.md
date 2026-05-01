# Cache Tags & Invalidation

> All cache tags are defined in `src/server/cacheTags.ts`.
> No magic strings anywhere else in the codebase.

---

## 1. The Registry

```ts
// src/server/cacheTags.ts
export const CACHE_TAGS = {
  // Risk domain
  risks: 'risks',
  riskById: (id: string) => `risk-${id}`,

  // Controls domain
  controls: 'controls',
  controlsByLocale: (locale: string) => `controls-${locale}`,
  controlById: (id: string) => `control-${id}`,
  controlsByRisk: (riskId: string) => `controls-risk-${riskId}`,
  controlsByRiskAndLocale: (riskId: string, locale: string) => `controls-risk-${riskId}-${locale}`,

  // Assessments domain
  assessments: 'assessments',
  assessmentsByRisk: (riskId: string) => `assessments-${riskId}`,

  // Reviews domain
  reviews: 'reviews',
  reviewsByRisk: (riskId: string) => `reviews-${riskId}`,

  // JSA domain
  jsas: 'jsas',
  jsaById: (id: string) => `jsa-${id}`,

  // Hazards domain
  hazards: 'hazards',
  hazardById: (id: string) => `hazard-${id}`,

  // Statistics
  statistics: 'statistics',

  // Lookup / reference data
  departments: 'departments',
  users: 'users',
  sites: 'sites',
  activities: 'activities',

  // Audit Logs domain
  auditLogs: 'audit-logs',
  auditLogStats: 'audit-log-stats'
} as const
```

---

## 2. Invalidation Matrix

| Action                | Tags Invalidated                            |
| --------------------- | ------------------------------------------- |
| Create risk           | `risks`, `statistics`                       |
| Update risk           | `riskById(id)`, `risks`                     |
| Delete risk           | `risks`, `statistics`                       |
| Update risk status    | `riskById(id)`, `risks`                     |
| Close / reopen risk   | `riskById(id)`, `risks`                     |
| Create control        | `controlsByRisk(riskId)`, `controls`        |
| Update control        | `controlById(id)`, `controlsByRisk(riskId)` |
| Delete control        | `controlsByRisk(riskId)`, `controls`        |
| Verify control        | `controlById(id)`, `controlsByRisk(riskId)` |
| Create assessment     | `assessmentsByRisk(riskId)`, `assessments`  |
| Update assessment     | `assessmentsByRisk(riskId)`                 |
| Delete assessment     | `assessmentsByRisk(riskId)`, `assessments`  |
| Create review         | `reviewsByRisk(riskId)`, `reviews`          |
| Close / reopen review | `reviewsByRisk(riskId)`                     |
| Create JSA            | `jsas`, `statistics`                        |
| Update JSA            | `jsaById(id)`, `jsas`                       |
| Delete JSA            | `jsas`, `statistics`                        |
| Approve JSA           | `jsaById(id)`, `jsas`                       |
| Expire JSA            | `jsaById(id)`, `jsas`                       |
| Create hazard         | `hazards`                                   |
| Update hazard         | `hazardById(id)`, `hazards`                 |
| Delete hazard         | `hazards`                                   |

---

## 3. Using Tags in Server Queries

```ts
// List query — tagged with list-level tag
return serverFetch<RiskListResponse>(`/Risk/paged${query}`, {
  next: { tags: [CACHE_TAGS.risks] }
})

// Detail query — tagged with record-level tag
return serverFetch<RiskDataType>(`/Risk/${id}`, {
  next: { tags: [CACHE_TAGS.riskById(id)] }
})

// Lookup with revalidate
return serverFetch<Department[]>(`/Departments/paged${query}`, {
  next: { revalidate: 0, tags: [CACHE_TAGS.departments] }
})
```

---

## 4. Invalidating in Server Actions

```ts
'use server'
import { updateTag } from 'next/cache'
import { CACHE_TAGS } from '@/server/cacheTags'

// ✅ Correct — single argument, Next.js 16+
updateTag(CACHE_TAGS.risks)
updateTag(CACHE_TAGS.riskById(id))

// ❌ Forbidden — second argument is invalid
revalidateTag(CACHE_TAGS.risks, 'no-store')
```

Always use `updateTag` (Next.js 16+), not `revalidateTag`.

---

## 5. Revalidation Strategy

| Data Type         | Strategy                                    | Reason                                     |
| ----------------- | ------------------------------------------- | ------------------------------------------ |
| Risk list         | `tags: [CACHE_TAGS.risks]`                  | Invalidated on any risk mutation           |
| Risk detail       | `tags: [CACHE_TAGS.riskById(id)]`           | Invalidated on that specific risk's update |
| Controls (scoped) | `tags: [CACHE_TAGS.controlsByRisk(riskId)]` | Scoped invalidation per risk               |
| Departments       | `revalidate: 0, tags: [...]`                | Always fresh — critical for form dropdowns |
| Users             | `revalidate: 0, tags: [...]`                | Always fresh — critical for form dropdowns |
| Sites             | `revalidate: 300, tags: [...]`              | Changes infrequently                       |
| Activities        | `revalidate: 300, tags: [...]`              | Changes infrequently                       |
| Statistics        | `tags: [CACHE_TAGS.statistics]`             | Invalidated on create/delete               |
| Audit logs        | `tags: [CACHE_TAGS.auditLogs]`              | Append-only — never invalidated by app     |

---

## 6. Adding a New Cache Tag

1. Add the tag to `src/server/cacheTags.ts`
2. Use it in the server query: `next: { tags: [CACHE_TAGS.yourTag] }`
3. Call `updateTag(CACHE_TAGS.yourTag)` in the relevant Server Action(s)
4. Never use the raw string anywhere else — always reference `CACHE_TAGS.yourTag`
5. Document the new tag in the invalidation matrix above
