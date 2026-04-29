# DTOs, Types & Enums

---

## 1. DTO Split Rule

| DTO               | Purpose                                           | Used In                         |
| ----------------- | ------------------------------------------------- | ------------------------------- |
| `RiskListItemDTO` | Lean list shape — no nested arrays, no SDS fields | Tables, filters, dropdowns      |
| `RiskDataType`    | Full detail shape — all fields including SDS      | Forms, edit views, detail pages |

**Never** use `RiskDataType` in tables.  
**Never** send `RiskListItemDTO` to an edit form without fetching full detail first.

---

## 2. `RiskListItemDTO`

```ts
export interface RiskListItemDTO {
  id: string
  riskNumber: string
  title: string
  titleAr: string
  departmentId: string
  departmentName: string
  status: number
  statusName: string
  statusColor: string
  riskOwnerId: string
  riskOwnerName: string
  responsiblePartyId: string | null
  responsiblePartyName: string | null
  responsibleDepartmentId: string | null
  responsibleDepartmentName: string | null
  hazardIcon: string
  hazardIconUrl: string | null
  locationId: string | null
  locationName: string | null
  activityId: number | null
  activityName: string | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}
```

---

## 3. `RiskDataType`

Full detail shape — includes all `RiskListItemDTO` fields plus:

```ts
export interface RiskDataType extends RiskListItemDTO {
  description: string
  descriptionAr: string
  // SDS / Chemical fields (null for non-chemical risks)
  chemicalProductIdentifier: string | null
  chemicalHazardIdentification: string | null
  chemicalComposition: string | null
  chemicalFirstAid: string | null
  chemicalFireFighting: string | null
  chemicalAccidentalRelease: string | null
  chemicalHandlingStorage: string | null
  chemicalExposureControls: string | null
  chemicalPhysicalProperties: string | null
  chemicalStabilityReactivity: string | null
  chemicalToxicologicalInfo: string | null
  chemicalEcologicalInfo: string | null
  chemicalDisposal: string | null
  chemicalTransportInfo: string | null
  chemicalRegulatoryInfo: string | null
  chemicalOtherInfo: string | null
  chemicalSdsFileUrl: string | null
  // ... additional detail fields
}
```

---

## 4. `RiskListResponse`

Paginated list envelope:

```ts
export interface RiskListResponse {
  items: RiskListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
```

All paged responses across the module follow this same envelope shape.

---

## 5. `RiskParams`

Query parameters for the list endpoint:

```ts
export interface RiskParams {
  Page?: number
  PageSize?: number
  status?: string
  departmentId?: string
  SearchTerm?: string
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
  riskLevel?: number
}
```

---

## 6. Enums (`src/types/risk/enums.ts`)

All enums are numeric and include bilingual label resolution via namespace functions.

### `RiskStatus`

```ts
enum RiskStatus {
  Open = 0,
  InProgress = 1,
  Monitored = 2,
  Closed = 3
}
```

### `LikelihoodLevel`

```ts
enum LikelihoodLevel {
  Rare = 0, // Score: 1
  Unlikely = 1, // Score: 2
  Possible = 2, // Score: 3
  Likely = 3, // Score: 4
  VeryLikely = 4, // Score: 5
  AlmostCertain = 5 // Score: 6
}
```

### `SeverityLevel`

```ts
enum SeverityLevel {
  Notable = 0, // Score: 1
  Minor = 1, // Score: 2
  Serious = 2, // Score: 3
  Major = 3, // Score: 4
  Catastrophic = 4, // Score: 5
  Disastrous = 5 // Score: 6
}
```

### `RiskLevel` (calculated)

```ts
enum RiskLevel {
  Low = 0, // Score 1–4
  Medium = 1, // Score 5–12
  High = 2, // Score 13–24
  VeryHigh = 3 // Score 25–36
}
```

Risk score formula: `score = (likelihood + 1) × (severity + 1)`

### `ControlType`

```ts
enum ControlType {
  Elimination = 0,
  Substitution = 1,
  Engineering = 2,
  Administrative = 3,
  PPE = 4
}
```

### `VerificationStatus`

```ts
enum VerificationStatus {
  Pending = 0,
  Verified = 1,
  Failed = 2
}
```

### `JSAStatus`

```ts
enum JSAStatus {
  Draft = 0,
  Approved = 1,
  Expired = 2
}
```

### `HazardStatus`

```ts
enum HazardStatus {
  Active = 0,
  Resolved = 1
}
```

---

## 7. Enum Namespace Functions

Each enum has a namespace with bilingual label resolution:

```ts
// Get Arabic label
LikelihoodLevel.getArabicName(LikelihoodLevel.Likely) // → 'مرجح'

// Get English label
LikelihoodLevel.getEnglishName(LikelihoodLevel.Likely) // → 'Likely'

// Get score
LikelihoodLevel.getScore(LikelihoodLevel.Likely) // → 4

// Get all levels (for dropdowns)
LikelihoodLevel.getAllLevels()
// → [{ value, arabicName, englishName, score }, ...]
```

---

## 8. JSA Types

```ts
// Wire type (API response shape)
interface JSAResponse { id, jsaNumber, taskName, taskNameAr, steps: JSAStepResponse[], ... }

// Domain aggregate (internal model)
interface JSAAggregate { id, jsaNumber, taskName, steps: JSAStep[], riskSummary: JSARiskSummary }

// Risk summary (computed at runtime, not stored)
interface JSARiskSummary {
  totalSteps: number
  totalHazards: number
  totalControls: number
  avgRiskScore: number
  overallRiskLevel: RiskLevel
  stepSummaries: JSAStepSummary[]
}
```

Mapping: `mapJSAResponseToDomain()` in `src/services/jsaMapper.ts`

---

## 9. Lookup Types

```ts
interface Department {
  id: string
  name: string
  nameAr?: string
}
interface User {
  id: string
  name: string
  email?: string
}
interface Site {
  id: string
  name: string
  nameAr?: string
}
interface Activity {
  id: number
  name: string
  nameAr?: string
  isActive: boolean
  displayOrder: number
}
```

All defined in `src/server/queries/lookupQueries.ts` (server-side) and mirrored in their respective service files.
