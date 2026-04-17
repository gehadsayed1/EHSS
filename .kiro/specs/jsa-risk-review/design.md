# Design Document: JSA (Job Safety Analysis) & Risk Review

## Overview

This document provides a full architectural analysis of the existing Risk & HSE Management system (Module 6) and defines the complete design for two new sub-modules: **Job Safety Analysis (JSA)** and **Risk Review**. The analysis is grounded in the actual codebase — routing structure, navigation config, service layer, type system, and component patterns — to produce a design that is consistent with the existing system and immediately actionable.

JSA is a standalone workflow for documenting job-specific hazard analysis with step-by-step risk evaluation using the existing 6×6 risk matrix. Risk Review is a full implementation replacing the current placeholder in the Risk detail view's Reviews tab, enabling reviewers to formally document findings and close reviews with a signature.

---

## Current Architecture Summary

### Module Structure (verified from codebase)

The system uses **Next.js 14 App Router** with two parallel routing trees:

| Tree                                              | Purpose                                                 | Base path                  |
| ------------------------------------------------- | ------------------------------------------------------- | -------------------------- |
| `src/app/[lang]/(modules)/risk-management/`       | Module 6 top-level pages (list views, standalone pages) | `/[lang]/risk-management/` |
| `src/app/[lang]/(dashboard)/(private)/apps/risk/` | Risk detail view with nested tab routing                | `/[lang]/apps/risk/[id]/`  |

The `(modules)` group contains flat page routes for each sub-module. The `(dashboard)/(private)/apps/risk` group contains the detail layout with tab-based nested routing.

**Confirmed sub-module routes under `(modules)/risk-management/`:**

```
risk-listing/          → Risk Register list
hazard-identification/ → Hazard Reporting list
risk-assessment/       → Risk Assessment list
controls-management/   → Control Measures list
job-risk-analysis/     → JSA list (currently: ComingSoon placeholder)
risk-review-monitoring/→ Cross-risk review dashboard (currently: ComingSoon placeholder)
statistics/            → Risk statistics dashboard
```

**Confirmed tab routes under `apps/risk/[id]/`:**

```
overview/    → OverviewSection
controls/    → ControlsSection (self-fetching by riskId)
assessments/ → AssessmentsSection (self-fetching by riskId)
reviews/     → ReviewsSection (currently: reads risk.reviews from context — placeholder)
```

### Navigation System (verified from `VerticalMenu.tsx` + dictionaries)

The sidebar uses a `SubMenu` + `MenuItem` pattern from a custom menu library. Module 6 is a single `SubMenu` group with a flat list of `MenuItem` entries — no nested sub-groups.

**Current Module 6 sidebar entry (from `VerticalMenu.tsx`):**

```tsx
<SubMenu label={dictionary['navigation'].module6_title} icon={<i className='ri-asterisk' />}>
  <MenuItem href={`/${locale}/risk-management/risk-listing`}>Risk Listings</MenuItem>
  <MenuItem href={`/${locale}/risk-management/hazard-identification`}>Hazard Identification</MenuItem>
  <MenuItem href={`/${locale}/risk-management/risk-assessment`}>Risk Assessment</MenuItem>
  <MenuItem href={`/${locale}/risk-management/controls-management`}>Controls & Mitigation Management</MenuItem>
  <MenuItem href={`/${locale}/risk-management/job-risk-analysis`}>Job Risk Analysis (JRA)</MenuItem>
  <MenuItem href={`/${locale}/risk-management/risk-review-monitoring`}>Risk Review & Monitoring</MenuItem>
  <MenuItem href={`/${locale}/risk-management/statistics`}>Risk Statistics</MenuItem>
</SubMenu>
```

**Dictionary labels (confirmed from `en.json` / `ar.json`):**

| Key                      | English                                 | Arabic                       |
| ------------------------ | --------------------------------------- | ---------------------------- |
| `module6_title`          | Risk Management & Hazard Identification | إدارة المخاطر وتحديد الأخطار |
| `job_risk_analysis`      | Job Risk Analysis (JRA)                 | تحليل مخاطر المهمة           |
| `risk_review_monitoring` | Risk Review & Monitoring                | مراجعة ومتابعة المخاطر       |

Both JSA and Risk Review are **already registered in the navigation** — they just point to `ComingSoon` placeholders.

### Risk Domain Architecture (verified from codebase)

```mermaid
graph TD
    RR[Risk Register<br/>/risk-listing<br/>riskService.ts] --> RA[Risk Assessment<br/>/risk-assessment<br/>riskAssessmentService.ts]
    RR --> CM[Control Measures<br/>/controls-management<br/>controlsService.ts]
    RR --> RV[Risk Review<br/>Reviews tab in detail view<br/>riskReviewService.ts — NEW]
    HI[Hazard Identification<br/>/hazard-identification] -.->|optional link| RR
    JSA[Job Safety Analysis<br/>/job-risk-analysis<br/>jsaService.ts — NEW] -.->|independent| RR

    style JSA fill:#e8f4fd,stroke:#2196f3
    style RV fill:#e8f4fd,stroke:#2196f3
```

**Dependency direction:**

- `RiskRegister` is the root aggregate. Assessments, Controls, and Reviews all carry a `riskRegisterId` foreign key.
- `JSA` is **fully independent** — no foreign key to RiskRegister, no dependency on any existing risk record.
- `HazardIdentification` has an optional link to RiskRegister but is not a hard dependency.

**Data flow between modules:**

- Risk Register → Risk Assessment: `riskRegisterId` on assessment payload
- Risk Register → Control Measures: `riskRegisterId` on control payload
- Risk Register → Risk Review: `riskRegisterId` on review payload (new)
- JSA → (nothing): self-contained workflow with its own steps

---

## Navigation Structure Analysis

### Where Risk Management Sits

Module 6 is a flat `SubMenu` in the vertical sidebar. There is no nested sub-grouping — all sub-modules appear as direct `MenuItem` children of the `SubMenu`. The icon for the group is currently `ri-asterisk` (a placeholder — should be updated to something domain-appropriate like `ri-shield-check-line` or `ri-alert-line`).

### JSA and Risk Review Placement Decision

**Both are already in the navigation.** The decision has been made by the existing system structure:

- `job-risk-analysis` → JSA list page (top-level sub-module under Risk Management)
- `risk-review-monitoring` → Cross-risk review dashboard (top-level sub-module under Risk Management)
- Reviews for a specific risk → `apps/risk/[id]/reviews` tab (within Risk detail view)

This is the correct placement. JSA as a top-level sub-module is appropriate because it is an independent workflow. Risk Review as both a tab in the Risk detail view (for per-risk reviews) and a standalone monitoring page (for cross-risk visibility) follows the same pattern as Assessments and Controls.

---

## Risk Module Dependency Map

```mermaid
graph LR
    subgraph "Root Aggregate"
        RR[RiskRegister<br/>id, riskNumber, title, status]
    end

    subgraph "Dependent Sub-modules (carry riskRegisterId)"
        RA[RiskAssessment<br/>inherentLikelihood, residualLikelihood<br/>decision]
        CM[ControlMeasure<br/>controlType, description<br/>verificationStatus]
        RV[RiskReview<br/>findings, recommendations<br/>nextReviewDate, status]
    end

    subgraph "Independent Modules"
        JSA[JSATask<br/>title, activity, location<br/>steps[], status]
        HI[HazardReport<br/>hazardType, location<br/>status]
    end

    RR --> RA
    RR --> CM
    RR --> RV
    JSA -.->|no FK| RR
    HI -.->|optional| RR
```

**Key finding:** JSA does NOT create RiskRegister entries, does NOT depend on RiskRegister, and does NOT generate hazards. It is a parallel safety workflow that shares the risk matrix calculation logic (`calcRiskScore`, `calcRiskLevel`) but has no data coupling with the Risk Register.

---

## JSA Placement Options — Analysis

### Option A: New top-level module under "Risk & HSE" (Recommended ✓)

JSA as a peer sub-module alongside Risk Register, Hazard Identification, etc.

**Pros:**

- Matches existing system structure (already in nav as `job-risk-analysis`)
- No coupling with RiskRegister — clean separation of concerns
- Independent CRUD lifecycle (Draft → Approved → Expired)
- Consistent with how Hazard Identification is structured (also independent)
- Easier to extend later (e.g., link JSA to a specific job/permit)

**Cons:**

- Users must navigate away from a Risk record to create a JSA (but JSAs are not risk-specific)

### Option B: Submodule inside Risk Management detail view

JSA as a tab inside the Risk detail view (like Assessments and Controls).

**Pros:**

- Contextual — JSA visible alongside the risk it relates to

**Cons:**

- JSAs are job-specific, not risk-specific — forcing a `riskRegisterId` FK would be architecturally wrong
- Would require adding a FK that doesn't exist in the backend type system
- Breaks the independent lifecycle of JSA

### Option C: Part of Risk Register detail view

JSA embedded in the Risk detail as a section.

**Cons:**

- Same problems as Option B, amplified
- Clutters the Risk detail view with unrelated workflow

### Option D: Separate domain group

JSA in its own top-level sidebar section.

**Cons:**

- Overkill for a single module
- Breaks the existing grouping logic
- Navigation already places it under Risk Management

**Final Decision: Option A** — JSA as a top-level sub-module under Risk Management, exactly as already configured in the navigation. No structural changes needed to the sidebar.

---

## Architecture

### Module Placement

```mermaid
graph TD
    A[Risk Management Module<br/>SubMenu in VerticalMenu] --> B[Risk Register<br/>/risk-management/risk-listing]
    A --> C[Hazard Identification<br/>/risk-management/hazard-identification]
    A --> D[Risk Assessment<br/>/risk-management/risk-assessment]
    A --> E[Controls Management<br/>/risk-management/controls-management]
    A --> F[JSA — Job Risk Analysis<br/>/risk-management/job-risk-analysis]
    A --> G[Risk Review & Monitoring<br/>/risk-management/risk-review-monitoring]
    A --> H[Statistics<br/>/risk-management/statistics]

    B --> I[Risk Detail Layout<br/>/apps/risk/id/]
    I --> J[Overview Tab]
    I --> K[Controls Tab → ControlsSection]
    I --> L[Assessments Tab → AssessmentsSection]
    I --> M[Reviews Tab → ReviewsSection NEW]

    F --> N[JSA List<br/>JSAListTable]
    F --> O[JSA Detail<br/>/job-risk-analysis/id]

    style F fill:#e8f4fd,stroke:#2196f3
    style G fill:#e8f4fd,stroke:#2196f3
    style M fill:#e8f4fd,stroke:#2196f3
```

```

### Routing Structure

**Confirmed existing routes (already scaffolded as ComingSoon):**

```

src/app/[lang]/(modules)/risk-management/
├── job-risk-analysis/
│ └── page.tsx ← REPLACE ComingSoon with JSAListTable
└── risk-review-monitoring/
└── page.tsx ← REPLACE ComingSoon with cross-risk review dashboard

```

**New routes to add:**

```

src/app/[lang]/(modules)/risk-management/
└── job-risk-analysis/
└── [id]/
└── page.tsx ← NEW: JSA detail page

```

**Existing risk detail tab route (already exists, needs implementation fix):**

```

src/app/[lang]/(dashboard)/(private)/apps/risk/[id]/
└── reviews/
└── page.tsx ← FIX: change from risk.reviews[] to riskId prop

```

### Service Layer

```

src/services/
├── jsaService.ts ← NEW
└── riskReviewService.ts ← NEW

```

### View Layer

```

src/views/smss/module6/
├── jsa/ ← NEW directory
│ ├── index.tsx ← JSA list container
│ ├── JSAListTable.tsx
│ ├── JSAForm.tsx
│ ├── JSADetailView.tsx
│ └── components/
│ ├── JSAStepRow.tsx
│ ├── JSAStepRiskChip.tsx
│ └── JSAApproveDialog.tsx
└── details/
└── components/
└── ReviewsSection.tsx ← REPLACE placeholder implementation

````

---

## Sequence Diagrams

### JSA Create & Approve Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as JSAForm
    participant S as jsaService
    participant API as Backend API

    U->>F: Fill header fields + add steps
    F->>F: calcRiskScore(likelihood, severity) per step
    F->>F: calcRiskLevel(score) → auto-set riskLevel
    U->>F: Submit
    F->>S: createJSA(payload)
    S->>API: POST /Risk/jsa
    API-->>S: JSATaskResponse {id, status: Draft}
    S-->>F: success
    F-->>U: Navigate to JSA detail /job-risk-analysis/{id}

    U->>F: Click "Approve"
    F->>F: Open JSAApproveDialog
    U->>F: Draw signature + set expiryDate
    F->>S: approveJSA(id, {signature, expiryDate})
    S->>API: POST /Risk/jsa/{id}/approve
    API-->>S: JSATaskResponse {status: Approved}
    S-->>F: Refresh detail view
````

### Risk Review Create & Close Flow

```mermaid
sequenceDiagram
    participant U as User
    participant RS as ReviewsSection
    participant S as riskReviewService
    participant API as Backend API

    U->>RS: Click "Add Review" in Risk detail → Reviews tab
    RS->>RS: Open ReviewForm dialog
    U->>RS: Fill findings, recommendations, nextReviewDate
    RS->>S: createReview(payload)
    S->>API: POST /Risk/reviews
    API-->>S: RiskReviewResponse {id, status: Open}
    S-->>RS: Refresh reviews list

    U->>RS: Click "Close Review"
    RS->>RS: Open CloseReviewDialog
    U->>RS: Draw signature
    RS->>S: closeReview(id, {signature})
    S->>API: POST /Risk/reviews/{id}/close
    API-->>S: RiskReviewResponse {status: Closed}
    S-->>RS: Refresh reviews list
```

---

## Components and Interfaces

### JSA Module Components

#### JSAListTable

**Purpose**: Paginated, filterable table of all JSA records. Mirrors the pattern of `RiskListTable.tsx`.

**Interface**:

```typescript
// Self-contained — fetches own data, no props required
const JSAListTable: React.FC = () => { ... }
```

**Responsibilities**:

- Fetch paginated JSA list via `getJSAs(params)`
- Filter by status (Draft / Approved / Expired) and department
- Search by title/activity
- Navigate to detail on row click
- Open `JSAForm` dialog for create

#### JSAForm

**Purpose**: Create or edit a JSA record including its steps.

**Interface**:

```typescript
interface JSAFormProps {
  editJSA?: JSATaskResponse | null
  onSuccess: () => void
  onCancel: () => void
}
```

**Responsibilities**:

- Header fields: title, titleAr, description, activity, location, department, expiryDate
- Dynamic step list: add/remove/reorder steps
- Per-step: description, hazards (string array), controls (string array), likelihood, severity
- Auto-compute `riskLevel` per step using `calcRiskScore` + `calcRiskLevel` from `src/utils/riskCalculation.ts`
- Submit to `createJSA` or `updateJSA`

#### JSADetailView

**Purpose**: Full detail view for a single JSA record.

**Interface**:

```typescript
interface JSADetailViewProps {
  id: string
}
```

**Responsibilities**:

- Load JSA by ID
- Display header info + status chip (using `JSATaskStatus.getEnglishName()` / `getColor()`)
- Render steps table with inline risk chips
- Show approve/expire action buttons based on `canApprove(jsa)` / `canExpire(jsa)` guards
- Render `JSAApproveDialog` when approving

#### JSAApproveDialog

**Purpose**: Collect approver signature and expiry date before approving a JSA.

**Interface**:

```typescript
interface JSAApproveDialogProps {
  open: boolean
  jsaId: string
  onClose: () => void
  onSuccess: () => void
}
```

**Responsibilities**:

- Render `SignaturePadField` (from `src/components/ssmsComponents/SignaturePadField.tsx` — already installed)
- Date picker for `expiryDate`
- Call `approveJSA(jsaId, { signature, expiryDate })`

### Risk Review Components

#### ReviewsSection (full replacement)

**Purpose**: Replace the current placeholder (`reviews: any[]` prop) with a self-fetching implementation matching the pattern of `AssessmentsSection.tsx`.

**Interface change**:

```typescript
// Current (placeholder — reads from RiskDetailContext):
type Props = { reviews: any[] }

// New (self-fetching — matches AssessmentsSection pattern):
type Props = { riskId: string }
```

**Responsibilities**:

- Fetch reviews via `getReviews(riskId)`
- Display reviews table (reviewNumber, reviewDate, reviewer, status chip, findings preview, nextReviewDate)
- Open `ReviewForm` dialog for create
- Open `CloseReviewDialog` for closing an open review
- Delete review with confirmation

#### ReviewForm

**Purpose**: Create a new review linked to a risk.

**Interface**:

```typescript
interface ReviewFormProps {
  riskId: string
  onSuccess: () => void
  onCancel: () => void
}
```

#### CloseReviewDialog

**Purpose**: Collect closing signature before closing a review.

**Interface**:

```typescript
interface CloseReviewDialogProps {
  open: boolean
  reviewId: string
  onClose: () => void
  onSuccess: () => void
}
```

**Responsibilities**:

- Render `SignaturePadField` for reviewer signature
- Call `closeReview(reviewId, { signature })`

---

## Data Models

### JSA Service Types (`jsaService.ts`)

```typescript
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface JSATaskData {
  title: string
  titleAr?: string
  description: string
  descriptionAr?: string
  activity: string
  location: string
  department: string
  expiryDate?: string // ISO date string
  steps: JSATaskStepData[]
}

export interface JSATaskStepData {
  sequence: number
  description: string
  hazards: string[]
  controls: string[]
  likelihoodLevel: number // LikelihoodLevel enum value (0–5)
  severityLevel: number // SeverityLevel enum value (0–5)
  riskLevel: number // RiskLevel enum value — computed frontend-side
}

export interface JSATaskResponse {
  id: string
  jsaNumber: string // e.g. "JSA-2024-001"
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  activity: string
  location: string
  department: string
  status: number // JSATaskStatus enum (Draft=0, Approved=1, Expired=2)
  statusName: string
  statusColor: string
  approvedBy?: string
  approvedByName?: string
  approvedDate?: string
  approvedBySignature?: string // base64
  expiryDate?: string
  steps: JSATaskStepResponse[]
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

export interface JSATaskStepResponse extends JSATaskStepData {
  id: string
  taskId: string
}

export interface JSAApprovePayload {
  signature: string // base64
  expiryDate?: string
}

export interface JSAParams {
  Page?: number
  PageSize?: number
  status?: number
  department?: string
  SearchTerm?: string
  SortBy?: string
  SortOrder?: 'asc' | 'desc'
}

export interface JSAListResponse {
  items: JSATaskResponse[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
```

### Risk Review Service Types (`riskReviewService.ts`)

```typescript
export interface RiskReviewData {
  riskRegisterId: string
  reviewDate: string // ISO date string
  reviewer: string
  findings: string
  findingsAr?: string
  recommendations: string
  recommendationsAr?: string
  nextReviewDate?: string
}

export interface RiskReviewResponse extends RiskReviewData {
  id: string
  reviewNumber: string // e.g. "RVW-2024-001"
  status: number // ReviewStatus enum (Open=0, Closed=1)
  statusName: string
  statusColor: string
  closedBySignature?: string // base64
  closedAt?: string
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string | null
}

export interface CloseReviewPayload {
  signature: string // base64
}
```

### Endpoint Paths (additions to `endpointPaths.ts`)

```typescript
// Add to ENDPOINT_PATHS.Risk:
Risk: {
  // ... existing entries ...
  jsa: '/Risk/jsa',
  jsaApprove: (id: string) => `/Risk/jsa/${id}/approve`,
  jsaExpire: (id: string) => `/Risk/jsa/${id}/expire`,
  reviews: '/Risk/reviews',
  reviewsByRisk: (riskId: string) => `/Risk/risks/${riskId}/reviews`,
  reviewClose: (id: string) => `/Risk/reviews/${id}/close`,
}
```

---

## Key Functions with Formal Specifications

### `jsaService.ts` — Function Signatures

```typescript
// GET /Risk/jsa/paged
getJSAs(params: JSAParams): Promise<JSAListResponse>

// GET /Risk/jsa/{id}
getJSAById(id: string): Promise<JSATaskResponse>

// POST /Risk/jsa
createJSA(payload: JSATaskData): Promise<JSATaskResponse>

// PUT /Risk/jsa/{id}
updateJSA(id: string, payload: JSATaskData): Promise<JSATaskResponse>

// DELETE /Risk/jsa/{id}
deleteJSA(id: string): Promise<void>

// POST /Risk/jsa/{id}/approve
approveJSA(id: string, payload: JSAApprovePayload): Promise<JSATaskResponse>

// POST /Risk/jsa/{id}/expire
expireJSA(id: string): Promise<JSATaskResponse>
```

**Preconditions for `approveJSA`**:

- `jsa.status === JSATaskStatus.Draft` (enforced by `canApprove` guard)
- `payload.signature` is a non-empty base64 string

**Postconditions for `approveJSA`**:

- Returned response has `status === JSATaskStatus.Approved`
- `approvedDate` is set to current timestamp
- `approvedBySignature` contains the provided base64 string

### `riskReviewService.ts` — Function Signatures

```typescript
// GET /Risk/risks/{riskId}/reviews
getReviews(riskId: string): Promise<RiskReviewResponse[]>

// POST /Risk/reviews
createReview(payload: RiskReviewData): Promise<RiskReviewResponse>

// PUT /Risk/reviews/{id}
updateReview(id: string, payload: RiskReviewData): Promise<RiskReviewResponse>

// DELETE /Risk/reviews/{id}
deleteReview(id: string): Promise<void>

// POST /Risk/reviews/{id}/close
closeReview(id: string, payload: CloseReviewPayload): Promise<RiskReviewResponse>
```

**Preconditions for `closeReview`**:

- `review.status === ReviewStatus.Open` (enforced by `canClose` guard)
- `payload.signature` is a non-empty base64 string

**Postconditions for `closeReview`**:

- Returned response has `status === ReviewStatus.Closed`
- `closedAt` is set to current timestamp
- `closedBySignature` contains the provided base64 string

### Risk Matrix Integration (per JSA step)

Reuses `src/utils/riskCalculation.ts` — no new utility needed.

```typescript
// score = (likelihoodLevel + 1) * (severityLevel + 1), range 1–36
// ≤4 → Low, ≤12 → Medium, ≤24 → High, >24 → VeryHigh
function computeStepRiskLevel(
  likelihoodLevel: LikelihoodLevel,
  severityLevel: SeverityLevel
): { score: number; riskLevel: RiskLevel } {
  const score = calcRiskScore(likelihoodLevel, severityLevel)
  const riskLevel = calcRiskLevel(score)
  return { score, riskLevel }
}
```

**Loop invariant for step list rendering**:

- For every step `s` in `steps`: `s.riskLevel === calcRiskLevel(calcRiskScore(s.likelihoodLevel, s.severityLevel))`
- Maintained by recomputing `riskLevel` whenever `likelihoodLevel` or `severityLevel` changes

---

## Algorithmic Pseudocode

### JSA Step Management

```pascal
PROCEDURE addStep(steps, newStep)
  INPUT: steps (JSATaskStepData[]), newStep (partial step data)
  OUTPUT: updated steps array

  SEQUENCE
    sequence ← steps.length + 1
    score ← calcRiskScore(newStep.likelihoodLevel, newStep.severityLevel)
    riskLevel ← calcRiskLevel(score)

    fullStep ← {
      ...newStep,
      sequence: sequence,
      riskLevel: riskLevel
    }

    RETURN [...steps, fullStep]
  END SEQUENCE
END PROCEDURE

PROCEDURE reorderSteps(steps)
  INPUT: steps (array after drag-drop reorder)
  OUTPUT: steps with corrected sequence numbers

  SEQUENCE
    FOR i FROM 0 TO steps.length - 1 DO
      INVARIANT: steps[0..i-1] have correct sequence numbers
      steps[i].sequence ← i + 1
    END FOR
    RETURN steps
  END SEQUENCE
END PROCEDURE

PROCEDURE updateStepRisk(steps, stepIndex, field, value)
  INPUT: steps, stepIndex (int), field ('likelihoodLevel' | 'severityLevel'), value (0–5)
  OUTPUT: updated steps array with recomputed riskLevel for changed step

  SEQUENCE
    RETURN steps.map((step, i) =>
      IF i ≠ stepIndex THEN
        RETURN step
      ELSE
        updated ← { ...step, [field]: value }
        score ← calcRiskScore(updated.likelihoodLevel, updated.severityLevel)
        RETURN { ...updated, riskLevel: calcRiskLevel(score) }
      END IF
    )
  END SEQUENCE
END PROCEDURE
```

### JSA Status Transition Guards

```pascal
FUNCTION canApprove(jsa)
  INPUT: jsa (JSATaskResponse)
  OUTPUT: boolean
  RETURN jsa.status = JSATaskStatus.Draft
END FUNCTION

FUNCTION canExpire(jsa)
  INPUT: jsa (JSATaskResponse)
  OUTPUT: boolean
  RETURN jsa.status = JSATaskStatus.Approved
END FUNCTION

FUNCTION canEdit(jsa)
  INPUT: jsa (JSATaskResponse)
  OUTPUT: boolean
  RETURN jsa.status = JSATaskStatus.Draft
END FUNCTION

FUNCTION canClose(review)
  INPUT: review (RiskReviewResponse)
  OUTPUT: boolean
  RETURN review.status = ReviewStatus.Open
END FUNCTION
```

---

## Example Usage

### JSA Step Risk Recomputation (in `JSAForm.tsx`)

```typescript
const handleStepRiskChange = (stepIndex: number, field: 'likelihoodLevel' | 'severityLevel', value: number) => {
  setSteps(prev =>
    prev.map((step, i) => {
      if (i !== stepIndex) return step
      const updated = { ...step, [field]: value }
      const score = calcRiskScore(updated.likelihoodLevel, updated.severityLevel)
      return { ...updated, riskLevel: calcRiskLevel(score) }
    })
  )
}
```

### JSA Approve with Signature (in `JSAApproveDialog.tsx`)

```typescript
const handleApprove = async () => {
  if (!signature) return setError('Signature is required')
  try {
    await approveJSA(jsaId, { signature, expiryDate })
    onSuccess()
  } catch (err) {
    setError('Failed to approve JSA. Please try again.')
  }
}
```

### ReviewsSection — Self-fetching Pattern (matches `AssessmentsSection`)

```typescript
const ReviewsSection = ({ riskId }: { riskId: string }) => {
  const [reviews, setReviews] = useState<RiskReviewResponse[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    try {
      const data = await getReviews(riskId)
      setReviews(data || [])
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (riskId) refresh()
  }, [riskId])
  // ...render table + Add Review button + Close Review action
}
```

### ReviewsPage — Prop Fix (in `apps/risk/[id]/reviews/page.tsx`)

```typescript
// Current (broken — passes stale array from context):
return <ReviewsSection reviews={risk.reviews ?? []} />

// Fixed (self-fetching — matches assessments and controls pattern):
const { id } = useParams()
return <ReviewsSection riskId={id as string} />
```

---

## Suggested Sidebar Menu Entry

Both entries are **already in the navigation** (`VerticalMenu.tsx`). No changes needed to the sidebar structure. The existing entries are:

| Field          | JSA                                  | Risk Review                               |
| -------------- | ------------------------------------ | ----------------------------------------- |
| English label  | Job Risk Analysis (JRA)              | Risk Review & Monitoring                  |
| Arabic label   | تحليل مخاطر المهمة                   | مراجعة ومتابعة المخاطر                    |
| Route          | `/risk-management/job-risk-analysis` | `/risk-management/risk-review-monitoring` |
| Icon           | (inherits SubMenu icon)              | (inherits SubMenu icon)                   |
| Dictionary key | `module6_services.job_risk_analysis` | `module6_services.risk_review_monitoring` |

**Optional improvement**: Update the Module 6 `SubMenu` icon from `ri-asterisk` to `ri-shield-check-line` or `ri-alert-line` for better domain representation.

---

## Suggested Route Structure

### JSA Routes

| Route                                            | Component       | Description                                       |
| ------------------------------------------------ | --------------- | ------------------------------------------------- |
| `/[lang]/risk-management/job-risk-analysis`      | `JSAListTable`  | Paginated JSA list with filters                   |
| `/[lang]/risk-management/job-risk-analysis/[id]` | `JSADetailView` | JSA detail + steps table + approve/expire actions |

### Risk Review Routes

| Route                                            | Component                   | Description                                    |
| ------------------------------------------------ | --------------------------- | ---------------------------------------------- |
| `/[lang]/risk-management/risk-review-monitoring` | Cross-risk review dashboard | Read-only list of all reviews across all risks |
| `/[lang]/apps/risk/[id]/reviews`                 | `ReviewsSection` (fixed)    | Reviews for a specific risk — full CRUD        |

---

## Error Handling

### JSA Approve — Signature Missing

**Condition**: User clicks Approve without drawing a signature
**Response**: Inline validation error "Signature is required" below the `SignaturePadField`
**Recovery**: User draws signature and resubmits

### JSA Approve — Wrong Status

**Condition**: API returns 400/409 because JSA is not in Draft status
**Response**: MUI `Alert` with error message from API response
**Recovery**: Refresh the detail view to show current status

### JSA Step Validation

**Condition**: User tries to submit JSA with zero steps
**Response**: Form-level validation error "At least one step is required"
**Recovery**: User adds at least one step

### Review Close — Signature Missing

**Condition**: User clicks Close without drawing a signature
**Response**: Inline validation error in `CloseReviewDialog`
**Recovery**: User draws signature and resubmits

### Network Errors (all service calls)

**Condition**: Axios request fails (network, 5xx)
**Response**: MUI `Snackbar` with `severity="error"` and message from error
**Recovery**: Retry button or manual refresh

---

## Testing Strategy

### Unit Testing Approach

Key pure functions to unit test:

- `calcRiskScore(likelihood, severity)` — verify all 36 matrix cells (6×6)
- `calcRiskLevel(score)` — verify boundary values (4, 12, 24, 25)
- `canApprove(jsa)` / `canExpire(jsa)` / `canEdit(jsa)` / `canClose(review)` — status guard functions
- `reorderSteps(steps)` — verify sequence renumbering after reorder

### Property-Based Testing Approach

**Property Test Library**: fast-check

```typescript
// Property: riskLevel is always consistent with score
fc.assert(
  fc.property(
    fc.integer({ min: 0, max: 5 }), // likelihood (LikelihoodLevel enum range)
    fc.integer({ min: 0, max: 5 }), // severity (SeverityLevel enum range)
    (l, s) => {
      const score = calcRiskScore(l, s)
      const level = calcRiskLevel(score)
      // score range: 1–36
      expect(score).toBeGreaterThanOrEqual(1)
      expect(score).toBeLessThanOrEqual(36)
      // level is always one of the 4 valid RiskLevel values
      expect([RiskLevel.Low, RiskLevel.Medium, RiskLevel.High, RiskLevel.VeryHigh]).toContain(level)
    }
  )
)

// Property: step sequence is always 1-indexed and contiguous after reorder
fc.assert(
  fc.property(
    fc.array(
      fc.record({
        description: fc.string(),
        likelihoodLevel: fc.integer({ min: 0, max: 5 }),
        severityLevel: fc.integer({ min: 0, max: 5 })
      }),
      { minLength: 1, maxLength: 20 }
    ),
    steps => {
      const reordered = reorderSteps(steps)
      reordered.forEach((s, i) => expect(s.sequence).toBe(i + 1))
    }
  )
)

// Property: canApprove is true only for Draft status
fc.assert(
  fc.property(
    fc.integer({ min: 0, max: 2 }), // JSATaskStatus range
    status => {
      const jsa = { status } as JSATaskResponse
      expect(canApprove(jsa)).toBe(status === JSATaskStatus.Draft)
    }
  )
)
```

### Integration Testing Approach

- JSA create → approve flow: mock API, verify status transitions
- Review create → close flow: mock API, verify status transitions
- `ReviewsSection`: verify it fetches by `riskId` and renders correct row count

---

## Performance Considerations

- JSA list uses server-side pagination (`Page`, `PageSize`) — same pattern as `getRisks()` in `riskService.ts`
- JSA steps are managed entirely in local React state during form editing — no per-step API calls
- `calcRiskScore` and `calcRiskLevel` are pure synchronous functions — no memoization needed
- Signature base64 strings (~50–100KB) — keep in local dialog state, do not store in global state or context

---

## Security Considerations

- Approve and Close actions require a drawn signature — prevents accidental status transitions
- JSA edit is blocked once status is `Approved` or `Expired` (frontend guard + backend enforcement)
- Review close is blocked once status is `Closed` (frontend guard + backend enforcement)
- All API calls go through the existing `axiosInstance` which handles auth headers and 401 redirects

---

## Dependencies

| Dependency                                            | Status                     | Usage                                                                            |
| ----------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------------- |
| `react-signature-canvas`                              | Already installed          | Used by `SignaturePadField.tsx`                                                  |
| `@mui/material`                                       | Already installed          | All UI components                                                                |
| `next/navigation`                                     | Already available          | App Router hooks                                                                 |
| `src/utils/riskCalculation.ts`                        | Exists — reuse as-is       | JSA step risk computation                                                        |
| `src/types/risk/enums.ts`                             | Exists — all enums present | `JSATaskStatus`, `ReviewStatus`, `LikelihoodLevel`, `SeverityLevel`, `RiskLevel` |
| `src/components/ssmsComponents/SignaturePadField.tsx` | Exists                     | JSA approval + Review closure                                                    |
| `src/services/riskAssessmentService.ts`               | Exists — use as pattern    | Service structure reference                                                      |

---

## Recommended Architecture Decision

**JSA should be a standalone sub-module under Risk Management, not nested under or coupled to Risk Register.**

Rationale:

1. The backend type system already defines `JSATask` as independent (no `riskRegisterId` FK)
2. The navigation already has `job-risk-analysis` as a peer entry alongside `risk-listing`
3. JSA has its own lifecycle (Draft → Approved → Expired) that doesn't map to Risk lifecycle
4. Coupling JSA to RiskRegister would force artificial FK relationships and break the independent approval workflow
5. The risk matrix calculation is shared via `riskCalculation.ts` — this is the correct level of coupling (utility, not data)

**Risk of coupling JSAs with RiskRegister**: High. It would require backend schema changes, complicate the JSA approval workflow, and create a false dependency that doesn't reflect real-world HSE practice (JSAs are job-specific, not risk-record-specific).

**Impact on maintainability**: The standalone approach allows JSA to evolve independently — e.g., future integration with Permit-to-Work, job scheduling, or contractor management — without touching the Risk Register domain.

**Impact on UX workflow**: Users performing a JSA are in a different mental context than users managing a Risk Register entry. Keeping them separate reduces cognitive load and matches the actual HSE workflow where JSAs are prepared before a job starts, not as a sub-task of a risk record.
