# Golden Prompts — Build a New CRUD Module

> Last updated: May 2026
> Reference architecture: Risk Management module (Module 6)
> Stack: Next.js 16, React 19, MUI v7, TypeScript 5, .NET backend

---

## How to Use This Document

This document contains a **phased CRUD prompt** designed to be used in a single Kiro chat session.
The prompt is split into phases. Each phase asks you to provide information before the agent proceeds.

**Substitution tokens** — replace these before pasting:

| Token            | Replace with                             |
| ---------------- | ---------------------------------------- |
| `[ModuleName]`   | PascalCase module name, e.g. `Incident`  |
| `[moduleName]`   | camelCase module name, e.g. `incident`   |
| `[module-route]` | kebab-case URL segment, e.g. `incidents` |
| `[Entity]`       | PascalCase entity name, e.g. `Incident`  |
| `[entity]`       | camelCase entity name, e.g. `incident`   |
| `[entities]`     | plural camelCase, e.g. `incidents`       |

---

## The Phased CRUD Prompt

Copy everything between the triple-dashes below and paste it into Kiro chat.

---

````
I want to build a new CRUD module for [ModuleName] in this EHSS Next.js application.
This module must follow the exact same architecture as the Risk Management module (Module 6).

Before writing any code, I need you to work through this in phases and ask me for information at each phase.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 1 — API ENDPOINT DISCOVERY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ask me the following questions and wait for my answers before proceeding:

1. What is the base API path for this module?
   (e.g. /Incident, /ConfinedSpace, /Training)

2. Does the list endpoint use paged results?
   If yes, what is the full path?
   (e.g. GET /Incident/paged?Page=1&PageSize=10)
   If no, what is the list endpoint?

3. What query parameters does the list endpoint accept?
   List all filter params with their types.
   (e.g. SearchTerm: string, status: string, departmentId: string)

4. Does the status filter use numeric values (0,1,2...) or string values (open, closed...)?
   If numeric, what is the mapping?
   (e.g. 0=open, 1=inprogress, 2=closed)

5. What is the GET single record endpoint?
   (e.g. GET /Incident/{id})

6. What is the CREATE endpoint?
   (e.g. POST /Incident)

7. What is the UPDATE endpoint?
   (e.g. PUT /Incident/{id})

8. What is the DELETE endpoint?
   (e.g. DELETE /Incident/{id})

9. Are there any additional action endpoints?
   (e.g. POST /Incident/{id}/close, PUT /Incident/{id}/status)
   List each one with its HTTP method and purpose.

10. Does the module have a statistics endpoint?
    (e.g. GET /Incident/statistics)
    If yes, what fields does it return?

11. Which lookup data does this module need for its forms?
    Check which of these apply:
    - Departments (GET /Departments/paged)
    - Users (GET /Users/paged)
    - Sites (GET /Sites/paged)
    - Activities (GET /Lookup/activities)
    - Other custom lookups (list them with their endpoints)

12. Does the API support a locale/lang parameter for bilingual responses?
    (e.g. GET /Incident/paged?lang=ar)

Wait for my answers, then proceed to Phase 2.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 2 — DATA MODEL DISCOVERY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ask me the following questions and wait for my answers before proceeding:

1. What fields does the LIST response item contain?
   (These become [Entity]ListItemDTO — lean, no nested arrays)
   List each field with its TypeScript type.
   (e.g. id: string, title: string, status: number, departmentId: string)

2. What additional fields does the DETAIL/EDIT response contain beyond the list fields?
   (These extend [Entity]ListItemDTO to form [Entity]DataType)
   List each extra field with its type.

3. Does the entity have bilingual fields (EN + AR)?
   If yes, list them.
   (e.g. title/titleAr, description/descriptionAr)

4. What enums does this module use?
   For each enum, list:
   - Enum name
   - Numeric values and their meanings
   - Which field on the entity uses this enum
   (e.g. Status: 0=Open, 1=InProgress, 2=Closed — used in field: status)

5. What is the entity's unique display identifier?
   (e.g. riskNumber, incidentNumber, jsaNumber — shown in tables as the primary ID column)

6. Does the entity have an owner/responsible person field?
   If yes, what is the field name and is it a user ID reference?

Wait for my answers, then proceed to Phase 3.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 3 — UI & FORM DISCOVERY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ask me the following questions and wait for my answers before proceeding:

1. What columns should the listing table show?
   List them in order. Mark which should be sticky (first column = entity ID, last column = actions).

2. What filters should appear in the filter bar?
   For each filter: field name, UI type (text search / dropdown / date range), and URL param name.

3. Should the create/edit form be a multi-step wizard or a single-page form?
   If wizard: how many steps and what is the name/purpose of each step?
   If single page: list the field groups/sections.

4. Which form fields are required vs optional?

5. Are there any inline actions in the table beyond Edit and Delete?
   (e.g. inline status change dropdown, approve button, close button)

6. Should the module have a statistics/dashboard page?
   If yes, what KPIs should it show?

7. What is the module's primary color/icon for the UI?
   (e.g. color: #FF4560, icon: ri-alert-line)
   If unsure, I will choose based on the module's domain.

Wait for my answers, then proceed to Phase 4.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 4 — TRANSLATION DISCOVERY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Ask me the following questions and wait for my answers before proceeding:

1. What is the translation namespace key for this module?
   (e.g. "incident", "training", "confinedSpace")
   This will be the key under which all module strings live in en.json / ar.json.

2. What is the module's display name in English and Arabic?
   (e.g. EN: "Incident Management", AR: "إدارة الحوادث")

3. For each enum identified in Phase 2, provide the Arabic labels.
   (e.g. Status: 0=مفتوح, 1=قيد التنفيذ, 2=مغلق)

4. Are there any module-specific action labels that need translation?
   (e.g. "Submit Report", "Approve", "Close Incident")
   List them in English — I will generate the Arabic.

Wait for my answers, then proceed to Phase 5.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 5 — IMPLEMENTATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Using all the information gathered in Phases 1–4, implement the full module.

MANDATORY ARCHITECTURE RULES — no exceptions:

### Stack
- Next.js 16, React 19, MUI v7, TypeScript 5
- Custom i18n via DictionaryContext + use[ModuleName]Translations hook
- Translations in src/data/dictionaries/en.json and ar.json under the [moduleName] namespace
- Access pattern: t?.[section]?.[key] ?? 'Fallback'

### SSR Page (src/app/[lang]/(modules)/[module-route]/page.tsx)
- Server Component, async
- MUST await searchParams (Next.js 16 async searchParams)
- MUST use parsePage(params) and parsePageSize(params) from src/lib/pagination
- NEVER hardcode Page: 1 or PageSize: 10
- MUST use Promise.allSettled for all parallel fetches — never Promise.all
- Extract values: status === 'fulfilled' ? result.value : undefined/[]
- Pass all filter params from URL into the server query
- Map numeric status strings to API string values if needed (define STATUS_MAP constant)

### Layout (src/app/[lang]/(modules)/[module-route]/layout.tsx)
- Server Component
- MUST wrap children in <LocaleProvider locale={locale}>
- Import LocaleProvider from src/app/[lang]/(modules)/risk-management/_context/LocaleContext
- Use normalizeLocale(lang) from src/lib/locale

### Server Query (src/server/queries/[moduleName]Queries.ts)
- MUST use serverFetch + buildQuery from src/server/fetchWithAuth
- MUST include next: { tags: [CACHE_TAGS.[entities]] } on every fetch
- MUST NOT be imported in 'use client' files
- Export types alongside functions

### Server Actions (src/server/actions/[moduleName]Actions.ts)
- File MUST start with 'use server'
- MUST use serverFetch — never axios
- MUST return ActionResult<T> shape — never throw to client
- MUST call updateTag(CACHE_TAGS.[entity]) after every mutation — single argument only
- MUST log errors: console.error('[actionName]', message)
- Implement: create[Entity]Action, update[Entity]Action, delete[Entity]Action
- Add any additional actions identified in Phase 1 (close, approve, etc.)

### Cache Tags (add to src/server/cacheTags.ts)
- [entities]: '[entities]'
- [entityById]: (id: string) => '[entity]-${id}'
- Add JSDoc comment explaining when each tag is invalidated

### DTOs (src/services/[moduleName]Service.ts)
- [Entity]ListItemDTO — lean shape for tables (no nested arrays, no heavy fields)
- [Entity]DataType — full detail shape for forms/edit (extends ListItemDTO)
- [Entity]ListResponse — paginated envelope: { items, totalCount, page, pageSize, totalPages, hasPreviousPage, hasNextPage }
- [Entity]Params — query params interface matching Phase 1 filter list
- axios read functions: get[Entities]Paged, get[Entity]ById

### Client Container (src/views/[module]/[ModuleName]ListTable.tsx)
'use client'
- Initialize ALL state from URL using lazy initializers:
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
  const [filters, setFilters] = useState(() => ({
    status: searchParams.get('status') || '',
    // ... other filters from Phase 3
  }))
- Lookup state seeded from SSR props with CSR fallback via sharedCacheUtils:
  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    else getDepartmentsCached().then(d => setDepartments(d))
  }, [ssrDepartments])
- Hydration guard:
  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)
  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])
- URL sync effect (skip during hydration):
  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    if (search) params.set('SearchTerm', search)
    if (filters.status) params.set('status', filters.status)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace('?' + params.toString(), { scroll: false })
  }, [search, filters, page, pageSize])
- Fetch effect (skip first run when SSR data provided):
  useEffect(() => {
    if (hasHydratedRef.current) { hasHydratedRef.current = false; return }
    fetchData()
  }, [page, pageSize, search, filters])
- Edit flow: fetch full [Entity]DataType via get[Entity]ById before opening modal
- Delete flow: MUI Dialog confirmation — never window.confirm
- Mutations via Server Actions only — never axios for writes
- showSnackbar helper: const showSnackbar = (msg, sev) => setSnackbar({ open: true, message: msg, severity: sev })

### Presentational Table (src/views/[module]/[ModuleName]Table.tsx)
- Zero state, zero fetching — pure props + callbacks
- Props: rows, totalRows, page, pageSize, loading, onPageChange, onPageSizeChange, onEdit, onDelete
- Add any inline action props identified in Phase 3

### Design System (MANDATORY — no exceptions)
- All inputs, cards, modals, accordions: borderRadius: '14px'
- Buttons only: borderRadius: '6px'
- Cards: elevation={0}, border: '1px solid', borderColor: 'divider'
- Table header: bgcolor: 'customColors.tableHeaderBg'
- Column headers: fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7
- Sticky first column (entity number/ID) + sticky last column (actions)
- fieldSx on every TextField/Select/Autocomplete:
  { '& .MuiOutlinedInput-root': { borderRadius: '14px', '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' }, '&:hover fieldset': { borderColor: 'primary.light' }, '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }, '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' } }, '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' } }
- NOTE: Apply fieldSx on <Select> directly, NOT on <FormControl>
- Status/enum dropdowns: always <Autocomplete> with icon + description renderOption — never plain <Select>
- Icons: Remix Icon (ri-* classes) only — no Lucide, no MUI icons
- Page header: icon badge (36×36, borderRadius: '10px', bgcolor: 'primary.lighter') + h5 title + body2 subtitle
- Add button: textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40

### Form Modal
- **Forms use `useState` + manual validation — NOT React Hook Form or Valibot**
- If wizard (multi-step): MUI Modal, height: '95vh', borderRadius: '14px', flex column layout
  - Stepper with custom sx (see 05-ui-design.md section 8)
  - Each step: centered heading (52×52 icon box) + SectionHeader components for field groups
  - Navigation: Back (outlined) + Next/Submit (contained gradient) buttons
  - RTL-safe arrows: const isRtl = theme.direction === 'rtl'
- If single page: MUI Dialog, maxWidth='md', fullWidth
  - SectionHeader components to group fields
  - Cancel + Save buttons in DialogActions
- Modal header: gradient left accent bar (::before, insetInlineStart: 0) + glow (::after, insetInlineEnd: 0)
- Edit mode: fetch full [Entity]DataType before opening — never pass ListItemDTO to form
- Form state pattern:
  ```ts
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const validate = () => { const e: Record<string, string> = {}; /* checks */; setErrors(e); return Object.keys(e).length === 0 }
  const handleSubmit = async () => { if (!validate()) return; setSaving(true); try { const result = await createAction(form); if (result.success) { onSuccess(); onClose() } else setErrors({ submit: result.error ?? 'Save failed' }) } finally { setSaving(false) } }
````

- Submit calls create[Entity]Action or update[Entity]Action
- On success: showSnackbar + onClose() + fetchData()
- On error: showSnackbar with result.error

### i18n

- Create src/hooks/use[ModuleName]Translations.ts
- Add [moduleName] namespace to en.json and ar.json
- Required keys: common._, enums._, table.title, table.addNew, table.columns._, table.filter._, table.delete._, table.snackbar._, form.\*
- Always optional-chain + fallback: t?.table?.title ?? '[Module] List'
- Never hardcode English strings in components

### Localization

- useLocale() from LocaleContext for locale-aware name resolution
- Build lookup maps with useMemo:
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
- Resolver functions for each lookup type (resolveDept, resolveSite, resolveUser)
- Enum labels: always t?.enums?.[enumName]?.[String(value)] — never the API's \*Name field
- Bilingual fields: locale-appropriate primary + opposite locale as caption in listings
- Forms: always show both EN and AR input fields regardless of locale

### Pagination

- URL: 1-based (page=1 omitted for first page, pageSize=10 omitted for default)
- MUI: 0-based
- API: 1-based
- Only use utilities from src/lib/pagination.ts — never inline math

### Anti-patterns (FORBIDDEN)

- No hardcoded Page: 1 or PageSize: 10
- No axios for mutations in UI components
- No magic cache tag strings — always CACHE_TAGS.\*
- No window.confirm — use MUI Dialog
- No full DTO in tables — use lean ListItemDTO
- No revalidateTag with second argument — use updateTag (single arg)
- No importing serverFetch in 'use client' files
- No dropping query params on locale switch
- No Promise.all in SSR pages — use Promise.allSettled
- No silent catch blocks — always log with console.error('[actionName]', message)
- No raw axios in CSR lookup fallback — use sharedCacheUtils functions
- No React Hook Form or Valibot — use useState + manual validation
- No TanStack Table — use MUI Table directly
- No raw useDispatch/useSelector — use useAppDispatch/useAppSelector
- No console.log in production code — only console.error in catch blocks
- No `any` types in service or hook files — define proper DTOs

### Files to create

1. src/app/[lang]/(modules)/[module-route]/page.tsx
2. src/app/[lang]/(modules)/[module-route]/layout.tsx
3. src/server/queries/[moduleName]Queries.ts
4. src/server/actions/[moduleName]Actions.ts
5. src/services/[moduleName]Service.ts
6. src/views/[module]/[ModuleName]ListTable.tsx
7. src/views/[module]/[ModuleName]Table.tsx
8. src/views/[module]/[ModuleName]TableFilters.tsx
9. src/views/[module]/Add[Entity]Modal.tsx (or wizard steps if multi-step)
10. src/hooks/use[ModuleName]Translations.ts
11. Update src/server/cacheTags.ts — add new tags
12. Update src/data/dictionaries/en.json — add [moduleName] namespace
13. Update src/data/dictionaries/ar.json — add [moduleName] namespace

If a statistics page was requested in Phase 3, also create: 14. src/app/[lang]/(modules)/[module-route]/statistics/page.tsx 15. src/views/[module]/statistics/[ModuleName]StatisticsView.tsx 16. src/server/queries/[moduleName]StatisticsQueries.ts

After creating all files, confirm:

- [ ] TypeScript compiles without errors
- [ ] All cache tags added to cacheTags.ts
- [ ] Both en.json and ar.json updated
- [ ] No hardcoded English strings in components
- [ ] All mutations use Server Actions
- [ ] All SSR fetches use Promise.allSettled

````

---

## Architecture Quick Reference

### ActionResult Shape

```ts
export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}
````

### Paginated Response Envelope

```ts
export interface [Entity]ListResponse {
  items: [Entity]ListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
```

### Pagination Layer Map

| Layer     | Format                     | Utility             |
| --------- | -------------------------- | ------------------- |
| URL       | 1-based (`page=1` omitted) | `toUrlPage(uiPage)` |
| MUI Table | 0-based                    | `toUiPage(urlPage)` |
| SSR query | 1-based                    | `parsePage(params)` |
| API call  | 1-based                    | `toUrlPage(page)`   |

### File Naming Conventions

| Layer            | Pattern                                       | Example                   |
| ---------------- | --------------------------------------------- | ------------------------- |
| SSR page         | `src/app/[lang]/(modules)/[route]/page.tsx`   | `risk-listing/page.tsx`   |
| SSR layout       | `src/app/[lang]/(modules)/[route]/layout.tsx` | `risk-listing/layout.tsx` |
| SSR query        | `src/server/queries/[module]Queries.ts`       | `riskQueries.ts`          |
| Server action    | `src/server/actions/[module]Actions.ts`       | `riskActions.ts`          |
| Service (CSR)    | `src/services/[module]Service.ts`             | `riskService.ts`          |
| Container        | `src/views/[module]/[Module]ListTable.tsx`    | `RiskListTable.tsx`       |
| Table            | `src/views/[module]/[Module]Table.tsx`        | `RiskTable.tsx`           |
| Filters          | `src/views/[module]/[Module]TableFilters.tsx` | `RiskTableFilters.tsx`    |
| Modal            | `src/views/[module]/Add[Entity]Modal.tsx`     | `AddRiskModal.tsx`        |
| Translation hook | `src/hooks/use[Module]Translations.ts`        | `useRiskTranslations.ts`  |

### Cache Tag Pattern

```ts
// In src/server/cacheTags.ts
/** Invalidate: create, delete */
[entities]: '[entities]',
/** Invalidate: update of a specific record */
[entityById]: (id: string) => `[entity]-${id}`,

// In server query
next: { tags: [CACHE_TAGS.[entities]] }

// In server action (after mutation)
updateTag(CACHE_TAGS.[entities])
updateTag(CACHE_TAGS.[entityById](id))
```

### CSR Lookup Fallback Pattern

```ts
import { getUsersCached, getDepartmentsCached, getSitesCached, getActivitiesCached } from '@/services/sharedCacheUtils'

// In client container
useEffect(() => {
  if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
  else getDepartmentsCached().then(d => setDepartments(d))
}, [ssrDepartments])
```

### Delete Dialog State Pattern

```ts
const [deleteDialog, setDeleteDialog] = useState<{
  open: boolean
  item: [Entity]ListItemDTO | null
  deleting: boolean
}>({ open: false, item: null, deleting: false })
```

### Status Map Pattern (numeric → API string)

```ts
// In page.tsx (SSR)
const STATUS_MAP: Record<string, string> = {
  '0': 'open',
  '1': 'inprogress',
  '2': 'closed'
}

status: typeof params.status === 'string' && params.status !== ''
  ? (STATUS_MAP[params.status] ?? params.status)
  : undefined
```

---

## Additional Prompts

### Add a Statistics Page to an Existing Module

```
Add a statistics dashboard page to the [ModuleName] module at /[module-route]/statistics.

The statistics endpoint is: GET /[Entity]/statistics
It returns: [describe the fields from Phase 1 question 10]

Follow the design system from docs/risk-management/05-ui-design.md.

MANDATORY design rules:
- Every stat card: gradient top bar (4px) + watermark icon + hover lift
- Card: elevation={0}, border: '1px solid', borderColor: 'divider', position: 'relative', overflow: 'hidden'
- Color palette (hex only — never MUI CSS vars for accents):
  Danger: #FF4560, Warning: #FEB019, Success: #00E396, Info: #008FFB, Purple: #775DD0
- Page structure: Hero Banner → KPI Strip (xs:12 sm:6 md:4 lg:2) → Section Headers → Breakdown cards
- Progress bars: LinearProgress — NO ApexCharts
- All text via t?.statistics?.* — no hardcoded strings
- Wire real API data — no fake/placeholder values

Files to create:
1. src/app/[lang]/(modules)/[module-route]/statistics/page.tsx
2. src/views/[module]/statistics/[ModuleName]StatisticsView.tsx
3. src/server/queries/[moduleName]StatisticsQueries.ts
4. Add statistics translations to en.json and ar.json
```

### Add Localization to an Existing Component

```
Apply the full localization pattern to [ComponentName] in the [ModuleName] module.

Reference: docs/risk-management/11-localization-patterns.md

Rules:
1. Route must be wrapped in <LocaleProvider locale={locale}> in layout.tsx
2. Use useLocale() from LocaleContext — never useParams() for locale in new code
3. Enum labels: t?.enums?.[enumName]?.[String(value)] — NEVER the API's *Name field
4. Bilingual data fields (title/titleAr):
   - Listings: locale-appropriate primary + opposite locale as caption
   - Detail: single value based on locale
   - Forms: always show both EN and AR fields
5. API name fields resolved via lookup maps:
   const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
   const resolveDept = (id, fallback) => {
     if (id) { const d = deptMap.get(id); if (d) return isAr ? d.nameAr || d.name : d.name }
     return fallback ?? null
   }
6. Never hide data — if lookup map misses an ID, fall back to the API string
7. Both en.json and ar.json must be updated together

Checklist:
- [ ] Route covered by LocaleProvider layout
- [ ] UI strings use t?.namespace?.key ?? 'Fallback'
- [ ] Enum labels use t?.enums?.*?.[String(value)]
- [ ] Bilingual fields switch by locale
- [ ] API name fields resolved via lookup maps
- [ ] Both en.json and ar.json updated
```
