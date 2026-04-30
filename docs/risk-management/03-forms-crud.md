# Forms & CRUD Architecture

> Reference implementation: `src/views/smss/module6/list/AddRiskModal.tsx`
> and `src/server/actions/riskActions.ts`

---

## 1. CRUD Flow

```
User Action
  ↓
Client Component (calls Server Action)
  ↓
Server Action ('use server') — src/server/actions/*.ts
  ↓
serverFetch() → .NET API
  ↓
updateTag(CACHE_TAGS.*) — busts SSR cache
  ↓
Next.js re-renders SSR page with fresh data
```

No axios in UI for mutations. All writes go through Server Actions.

---

## 2. Server Action Pattern

```ts
// src/server/actions/riskActions.ts
'use server'

import { updateTag } from 'next/cache'
import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import type { RiskDataType } from '@/services/riskService'

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// CREATE
export async function createRiskAction(payload: Partial<RiskDataType>): Promise<ActionResult<RiskDataType>> {
  try {
    const data = await serverFetch<RiskDataType>('/Risk', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    updateTag(CACHE_TAGS.risks)
    updateTag(CACHE_TAGS.statistics)
    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create risk'
    console.error('[createRiskAction]', message)
    return { success: false, error: message }
  }
}

// UPDATE
export async function updateRiskAction(
  id: string,
  payload: Partial<RiskDataType>
): Promise<ActionResult<RiskDataType>> {
  try {
    const data = await serverFetch<RiskDataType>(`/Risk/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    })
    updateTag(CACHE_TAGS.riskById(id))
    updateTag(CACHE_TAGS.risks)
    return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update risk'
    console.error('[updateRiskAction]', message)
    return { success: false, error: message }
  }
}

// DELETE
export async function deleteRiskAction(id: string): Promise<ActionResult> {
  try {
    await serverFetch(`/Risk/${id}`, { method: 'DELETE' })
    updateTag(CACHE_TAGS.risks)
    updateTag(CACHE_TAGS.statistics)
    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete risk'
    console.error('[deleteRiskAction]', message)
    return { success: false, error: message }
  }
}
```

### Rules

- File MUST start with `'use server'`
- MUST use `serverFetch` — never axios
- MUST call `updateTag(CACHE_TAGS.*)` after every mutation — single argument only
- MUST return `ActionResult<T>` shape — never throw to the client
- MUST log errors with `console.error('[actionName]', message)` for server-side debugging
- Lives in `src/server/actions/` — never in components

---

## 3. Calling a Server Action from a Component

```tsx
'use client'

import { createRiskAction } from '@/server/actions/riskActions'

const handleSubmit = async (formData: Partial<RiskDataType>) => {
  setSaving(true)
  try {
    const result = await createRiskAction(formData)
    if (result.success) {
      setSnackbar({ open: true, message: t?.table?.snackbar?.created ?? 'Created', severity: 'success' })
      onClose()
      fetchData() // refresh the table
    } else {
      setSnackbar({ open: true, message: result.error ?? t?.common?.saveFailed ?? 'Save failed', severity: 'error' })
    }
  } finally {
    setSaving(false)
  }
}
```

---

## 4. Add/Edit Modal — Wizard Pattern

The Risk Register uses a multi-step wizard modal (`AddRiskModal.tsx`).

### Step Flow

**Create — Other Risk:**

```
RiskTypeSelector → BasicInfoForm → ResponsiblePartyForm → LocationInfoForm → OtherRiskForm → ReviewStep
```

**Create — Chemical Risk:**

```
RiskTypeSelector → BasicInfoForm → ResponsiblePartyForm → LocationInfoForm → ChemicalDetailsForm → ChemicalRiskForm → ReviewStep
```

**Edit mode:** Skips `RiskTypeSelector`, starts at `BasicInfoForm`.

### Step Components

| Component              | Fields                                             |
| ---------------------- | -------------------------------------------------- |
| `RiskTypeSelector`     | Chemical vs Other risk type selection              |
| `BasicInfoForm`        | Title EN/AR, Description EN/AR, Hazard icon        |
| `ResponsiblePartyForm` | Risk owner, Responsible party, Department          |
| `LocationInfoForm`     | Location (site), Activity                          |
| `OtherRiskForm`        | Likelihood, Severity (auto-calculates risk score)  |
| `ChemicalDetailsForm`  | SDS fields (product identifier, composition, etc.) |
| `ChemicalRiskForm`     | Chemical-specific risk assessment                  |
| `ReviewStep`           | Summary of all entered data before submit          |

### Wizard State Hook (`useRiskForm.ts`)

```ts
// Manages multi-step form state
const {
  step,
  formData,
  isChemical,
  goNext,
  goBack,
  updateField,
  resetForm,
  hydrateFromRisk // populate form from existing RiskDataType for edit
} = useRiskForm()
```

---

## 5. Edit Flow — Fetching Full Detail

Tables use `RiskListItemDTO` (lean). Edit forms need `RiskDataType` (full). Always fetch the full detail before opening the edit modal:

```tsx
const handleEditClick = async (item: RiskListItemDTO) => {
  setEditLoadingId(item.id)
  try {
    const full = await getRiskById(item.id) // axios call — returns RiskDataType
    setSelectedRisk(full)
    setModalOpen(true)
  } catch {
    showSnackbar(t?.table?.snackbar?.loadFailed ?? 'Load failed', 'error')
  } finally {
    setEditLoadingId(null)
  }
}
```

Never pass a `RiskListItemDTO` directly to an edit form.

---

## 6. Status Update (Inline)

The status update requires the full `RiskDataType` payload because the PUT endpoint validates all fields. Fetch the full record first, then send it back with only the status changed:

```tsx
const handleStatusChange = async (item: RiskListItemDTO, newStatus: number) => {
  setStatusUpdatingId(item.id)
  try {
    // Fetch full record — PUT endpoint requires complete payload
    const full = await getRiskById(item.id)
    const result = await updateRiskStatusAction(item.id, { ...full, status: newStatus })
    if (!result.success) throw new Error(result.error ?? 'Failed to update status')
    // Optimistic update in local state
    setData(prev => prev.map(r => (r.id === item.id ? { ...r, status: newStatus } : r)))
    showSnackbar(t?.table?.snackbar?.statusUpdated ?? 'Status updated', 'success')
  } catch {
    showSnackbar(t?.table?.snackbar?.statusUpdateFailed ?? 'Failed to update status', 'error')
  } finally {
    setStatusUpdatingId(null)
  }
}
```

---

## 7. Delete Flow

```tsx
// 1. Show confirmation dialog (never window.confirm)
const handleDeleteClick = (item: RiskListItemDTO) => {
  setDeleteDialog({ open: true, risk: item, deleting: false })
}

// 2. Confirm → call Server Action
const handleDeleteConfirm = async () => {
  if (!deleteDialog.risk) return
  setDeleteDialog(d => ({ ...d, deleting: true }))
  const result = await deleteRiskAction(deleteDialog.risk.id)
  if (result.success) {
    showSnackbar(t?.table?.delete?.success ?? 'Deleted', 'success')
    fetchData()
  } else {
    showSnackbar(result.error ?? t?.table?.delete?.failed ?? 'Delete failed', 'error')
  }
  setDeleteDialog({ open: false, risk: null, deleting: false })
}
```

Delete dialog state shape:

```ts
const [deleteDialog, setDeleteDialog] = useState<{
  open: boolean
  risk: RiskListItemDTO | null
  deleting: boolean
}>({ open: false, risk: null, deleting: false })
```

---

## 8. Server Actions Reference

| Action File            | Actions                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `riskActions.ts`       | `createRiskAction`, `updateRiskAction`, `deleteRiskAction`, `updateRiskStatusAction`, `closeRiskAction`, `reopenRiskAction` |
| `controlActions.ts`    | `createRiskControlAction`, `updateControlAction`, `deleteControlAction`, `verifyControlAction`                              |
| `hazardActions.ts`     | `createHazardAction`, `updateHazardAction`, `deleteHazardAction`, `linkHazardToRiskAction`                                  |
| `jsaActions.ts`        | `createJSAAction`, `updateJSAAction`, `deleteJSAAction`, `approveJSAAction`, `expireJSAAction`                              |
| `assessmentActions.ts` | `createAssessmentAction`, `updateAssessmentAction`, `deleteAssessmentAction`                                                |
| `reviewActions.ts`     | `createReviewAction`, `closeReviewAction`, `reopenReviewAction`                                                             |

---

## 9. DTO Rules

| Context        | DTO to Use                                      |
| -------------- | ----------------------------------------------- |
| Table rows     | `RiskListItemDTO` — lean, no nested arrays      |
| Edit form      | `RiskDataType` — full detail, fetched on demand |
| Create payload | `Partial<RiskDataType>`                         |
| Dropdowns      | `{ id, title, riskNumber }` subset              |

Never embed `assessments[]`, `controlMeasures[]`, or `reviews[]` in list responses.
