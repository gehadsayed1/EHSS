# Golden Prompts — Build a New Module

> Use these prompts verbatim (or lightly adapted) to scaffold any new EHSS module that follows the Risk Management architecture.
> The Risk Management module is the gold reference. Every new module MUST replicate its patterns exactly.

---

## How to Use This Document

1. Copy the relevant prompt section below
2. Replace `[ModuleName]`, `[moduleName]`, `[module-route]`, `[Entity]`, `[entity]` with your actual names
3. Paste into Kiro chat
4. The agent will scaffold the full module following the established architecture

---

## Prompt 1 — Scaffold a New Listing Module (SSR + Table + Filters + CRUD)

```
Build a new EHSS module called [ModuleName] at route /[module-route].

Stack: Next.js 16, React 19, MUI v7, TypeScript 5, custom i18n via DictionaryContext + use[ModuleName]Translations hook.
Translations live in src/data/dictionaries/en.json and ar.json under the `[moduleName]` namespace.
Access pattern: t?.[section]?.[key] ?? 'Fallback'

Architecture rules (MANDATORY — no exceptions):

### SSR Page (src/app/[lang]/(modules)/[module-route]/page.tsx)
- Server Component, async
- await searchParams (Next.js 16 async searchParams)
- Use parsePage(params) and parsePageSize(params) from src/lib/pagination — NEVER hardcode Page: 1 or PageSize: 10
- Fetch initialData + all lookups in parallel with Promise.all
- .catch(() => undefined) on data fetch, .catch(() => []) on lookups
- Pass all filter params from URL into the server query
- Return <[ModuleName]ListTable initialData={initialData} departments={departments} users={users} />

### Server Query (src/server/queries/[moduleName]Queries.ts)
- Use serverFetch from src/server/fetchWithAuth
- Include next: { tags: [CACHE_TAGS.[entities]] } on every fetch
- Use buildQuery() for query strings — never manual string concatenation
- NEVER import in 'use client' files

### Server Actions (src/server/actions/[moduleName]Actions.ts)
- File starts with 'use server'
- Use serverFetch — never axios
- Return ActionResult<T> shape — never throw to client
- Call updateTag(CACHE_TAGS.[entity]) after every mutation — single argument only
- Actions: create[Entity]Action, update[Entity]Action, delete[Entity]Action

### Cache Tags (add to src/server/cacheTags.ts)
- [entities]: '[entities]'
- [entityById]: (id: string) => '[entity]-${id}'

### DTOs (src/services/[moduleName]Service.ts)
- [Entity]ListItemDTO — lean shape for tables (no nested arrays)
- [Entity]DataType — full detail shape for forms/edit
- [Entity]ListResponse — paginated envelope: { items, totalCount, page, pageSize, totalPages }
- [Entity]Params — query params interface

### Client Container (src/views/[module]/[ModuleName]ListTable.tsx)
'use client'
- Initialize ALL state from URL using lazy initializers:
  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')
  const [filters, setFilters] = useState(() => ({ status: searchParams.get('status') || '' }))
- Hydration guard: const hasHydratedRef = useRef(!!initialData)
- URL sync effect: router.replace('?' + params.toString(), { scroll: false })
- fetchData via useCallback — uses axiosInstance (CSR reads)
- Mutations via Server Actions only — never axios for writes
- CSR fallback for lookups: only fires when ssrXxx.length === 0
- Snackbar for all feedback — never window.alert or window.confirm
- ConfirmDialog for delete — never window.confirm

### Presentational Table (src/views/[module]/[ModuleName]Table.tsx)
- Zero state, zero fetching — pure props + callbacks
- Props: rows, totalRows, page, pageSize, loading, onPageChange, onPageSizeChange, onEdit, onDelete

### Design System (MANDATORY)
- All inputs, cards, modals, accordions: borderRadius: '14px'
- Buttons only: borderRadius: '6px'
- Cards: elevation={0} with border: '1px solid', borderColor: 'divider'
- Table header: bgcolor: 'customColors.tableHeaderBg'
- Column headers: fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7
- Sticky first column (entity number) + sticky last column (actions)
- fieldSx on every TextField/Select/Autocomplete:
  { '& .MuiOutlinedInput-root': { borderRadius: '14px', '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' }, '&:hover fieldset': { borderColor: 'primary.light' }, '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' } } }
- Status/enum dropdowns: always Autocomplete with icon + description renderOption — never plain Select
- Icons: Remix Icon (ri-* classes) only
- No ApexCharts — use LinearProgress + stat rows for charts

### i18n
- Create src/hooks/use[ModuleName]Translations.ts
- Add [moduleName] namespace to en.json and ar.json
- Required keys: common.*, enums.*, table.columns.*, table.filter.*, table.delete.*, table.snackbar.*, form.steps.*, form.*
- Always optional-chain + fallback: t?.table?.title ?? '[Module] List'
- Never hardcode English strings in components

### Localization
- Wrap module layout in <LocaleProvider locale={locale}> (Server Component layout.tsx)
- Use useLocale() hook for locale-aware name resolution
- Build lookup maps with useMemo for bilingual name resolution
- Enum labels: always t?.enums?.[enumName]?.[String(value)] — never the API's *Name field
- Bilingual fields: show locale-appropriate primary + opposite locale as caption

### Pagination
- URL: 1-based (page=1 omitted for first page)
- MUI: 0-based
- API: 1-based
- Only use utilities from src/lib/pagination.ts — never inline math

### Anti-patterns (FORBIDDEN)
- No hardcoded Page: 1 or PageSize: 10
- No axios for mutations in UI
- No magic cache tag strings
- No window.confirm — use ConfirmDialog
- No full DTO in tables — use lean ListItemDTO
- No revalidateTag with second argument
- No importing serverFetch in 'use client' files
- No dropping query params on locale switch

Files to create:
1. src/app/[lang]/(modules)/[module-route]/page.tsx
2. src/app/[lang]/(modules)/[module-route]/layout.tsx
3. src/server/queries/[moduleName]Queries.ts
4. src/server/actions/[moduleName]Actions.ts
5. src/services/[moduleName]Service.ts
6. src/views/[module]/[ModuleName]ListTable.tsx
7. src/views/[module]/[ModuleName]Table.tsx
8. src/hooks/use[ModuleName]Translations.ts
9. Add CACHE_TAGS.[entities] to src/server/cacheTags.ts
10. Add [moduleName] namespace to src/data/dictionaries/en.json and ar.json
```

---

## Prompt 2 — Add a Wizard Form Modal to an Existing Module

```
Add a multi-step wizard modal to the [ModuleName] module.
The modal handles both Create and Edit modes.

Reference implementation: src/views/smss/module6/list/AddRiskModal.tsx and its step components.

Stack: Next.js 16, MUI v7, TypeScript 5, React Hook Form 7, custom i18n.

### Modal Container
- MUI Modal with sx:
  position: 'absolute', top: '50%', left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
  maxWidth: '1200px',
  height: '95vh', maxHeight: '95vh',
  bgcolor: 'background.paper',
  borderRadius: '14px',
  overflow: 'hidden',
  display: 'flex', flexDirection: 'column'
- Content area: sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}

### Modal Header (ModalHeader.tsx pattern)
- Full width, flexShrink: 0
- ::before — 5px gradient left accent bar using insetInlineStart: 0 (RTL-safe)
- ::after — decorative radial glow top-right using insetInlineEnd: 0 (RTL-safe)
- 52×52 icon badge (borderRadius: '14px', gradient fill)
- Gradient text title + small status Chip
- Close button: borderRadius: '14px', 90° rotation on hover + red tint
- Color: primary for Add, warning for Edit

### Stepper
sx={{
  '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem' },
  '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '0.85rem' },
  '& .MuiStepConnector-line': { borderTopWidth: 2 },
  '& .MuiStepIcon-root': { fontSize: '1.4rem' },
  '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.5rem' },
  '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.4rem' }
}}

### Each Wizard Step
- Separate component file, one concern only
- Page-level centered heading at top:
  <Box sx={{ textAlign: 'center', mb: 2 }}>
    <Box sx={{ display: 'inline-flex', width: 52, height: 52, borderRadius: '14px', bgcolor: `${color}.lighter`, mb: 2, alignItems: 'center', justifyContent: 'center' }}>
      <i className={icon} style={{ fontSize: 26, color: `var(--mui-palette-${color}-main)` }} />
    </Box>
    <Typography variant='h5' fontWeight={700} gutterBottom>{title}</Typography>
    <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>{subtitle}</Typography>
  </Box>
- SectionHeader component to group related fields:
  40×40 gradient icon box (borderRadius: '14px') + h6 title + body2 subtitle + borderBottom divider

### Field Styles (apply to EVERY TextField, Select, Autocomplete)
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}
NOTE: Apply fieldSx on <Select> directly, NOT on <FormControl>.

### Status/Enum Dropdowns
Always use <Autocomplete> — never plain <Select> for enum fields.
renderOption: 32×32 colored badge + body1 label + body2 description.

### RTL Support
const theme = useTheme()
const isRtl = theme.direction === 'rtl'
const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'
const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'
Use insetInlineStart/insetInlineEnd instead of left/right for positioned elements.

### Edit Flow
- Tables use [Entity]ListItemDTO (lean)
- Edit forms need [Entity]DataType (full) — always fetch full detail before opening edit modal
- Never pass a list DTO directly to an edit form

### Server Action Call Pattern
const handleSubmit = async (formData) => {
  setSaving(true)
  try {
    const result = await create[Entity]Action(formData)
    if (result.success) {
      setSnackbar({ open: true, message: t?.table?.snackbar?.created ?? 'Created', severity: 'success' })
      onClose()
      fetchData()
    } else {
      setSnackbar({ open: true, message: result.error ?? t?.common?.saveFailed ?? 'Save failed', severity: 'error' })
    }
  } finally {
    setSaving(false)
  }
}

### Buttons
- Primary: variant='contained', gradient background, borderRadius: '6px', textTransform: 'none', fontWeight: 700
- Cancel: variant='outlined', borderRadius: '6px', textTransform: 'none', fontWeight: 600
- Loading: startIcon={saving ? <CircularProgress size={16} /> : undefined} disabled={saving}

Files to create:
1. src/views/[module]/components/Add[Entity]Modal.tsx
2. src/views/[module]/components/steps/[Step1]Form.tsx
3. src/views/[module]/components/steps/[Step2]Form.tsx
4. src/views/[module]/components/steps/ReviewStep.tsx
5. src/views/[module]/components/ModalHeader.tsx (if not shared)
6. src/views/[module]/components/ModalFooter.tsx (if not shared)
7. src/views/[module]/hooks/use[Entity]Form.ts
```

---

## Prompt 3 — Add a Statistics/Dashboard Page to an Existing Module

```
Add a statistics dashboard page to the [ModuleName] module at /[module-route]/statistics.

Reference implementation: src/views/smss/module6/statistics/ and src/views/landing/LandingDashboardView.tsx.

Stack: Next.js 16, MUI v7, TypeScript 5, custom i18n.

### SSR Page
- Server Component, fetches aggregate stats via serverFetch
- Tagged with CACHE_TAGS.statistics
- Passes statsData as prop to client view component

### Design System (MANDATORY)
Every card MUST have:
1. Gradient top bar (4px): <Box sx={{ height: 4, background: gradient }} /> — first child inside Card
2. Watermark icon: <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}><i className={icon} style={{ fontSize: 80, color }} /></Box>
3. Hover lift: '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${color}1A` }
4. Card: elevation={0}, border: '1px solid', borderColor: 'divider', position: 'relative', overflow: 'hidden'

### Color Palette (use hex — never MUI CSS vars for accents)
- Risk/Danger: #FF4560 → gradient: linear-gradient(135deg,#FF4560,#FF7B8A)
- Warning/Amber: #FEB019 → gradient: linear-gradient(135deg,#FEB019,#FFD166)
- Success/Green: #00E396 → gradient: linear-gradient(135deg,#00E396,#34D399)
- Info/Blue: #008FFB → gradient: linear-gradient(135deg,#008FFB,#4DB8FF)
- Purple: #775DD0 → gradient: linear-gradient(135deg,#775DD0,#A78BFA)

### Page Structure
1. Hero Banner (full-width, primary gradient, glass avatar, module icon watermark)
2. KPI Strip (6 stat cards, xs:12 sm:6 md:4 lg:2)
3. Section Headers between logical groups
4. Breakdown cards with LinearProgress bars (NOT ApexCharts)
5. Alert Banner if there are actionable items

### Avatar (Icon Box)
<Avatar sx={{ width: 50, height: 50, borderRadius: '14px', background: gradient, boxShadow: `0 8px 20px ${color}35` }}>
  <i className={icon} style={{ fontSize: 24, color: '#fff' }} />
</Avatar>

### Main Value Box (Accent Tint)
<Box sx={{ mb: 2.5, p: 2, borderRadius: 2, background: `linear-gradient(135deg, ${color}0D, ${color}05)`, border: '1px solid', borderColor: `${color}20` }}>
  <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>{mainValue}</Typography>
  <Typography variant='body2' color='text.secondary' fontWeight={500}>{mainLabel}</Typography>
</Box>

### Progress Bar
<LinearProgress variant='determinate' value={pct} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 } }} />

### Status Chip
<Chip label={label} size='small' sx={{ bgcolor: `${color}18`, color, fontWeight: 700, fontSize: '0.68rem', height: 22 }} />

### Rules
- No ApexCharts / ReactApexChart — use LinearProgress + stat rows
- No hardcoded fake data — always wire real API data
- No var(--mui-palette-*) for accent colors — use hex values
- All text via useDictionary() — no hardcoded strings
- Every page starts with Hero Banner
- Logical groups separated by SectionHeader

Files to create:
1. src/app/[lang]/(modules)/[module-route]/statistics/page.tsx
2. src/views/[module]/statistics/[ModuleName]StatisticsView.tsx
3. src/server/queries/[moduleName]StatisticsQueries.ts
4. Add CACHE_TAGS.statistics (if not already present) to src/server/cacheTags.ts
5. Add statistics namespace to en.json and ar.json
```

---

## Prompt 4 — Add Localization to an Existing Component

```
Apply the full localization pattern to [ComponentName] in the [ModuleName] module.

Reference: docs/risk-management/11-localization-patterns.md

Rules:
1. Route must be wrapped in <LocaleProvider locale={locale}> in layout.tsx
2. Use useLocale() hook — never useParams() for locale in new code
3. Enum labels: t?.enums?.[enumName]?.[String(value)] — NEVER the API's *Name field
4. Bilingual data fields (title/titleAr):
   - Listings: locale-appropriate primary + opposite locale as caption
   - Detail: single value based on locale
   - Forms: always show both EN and AR fields
5. API name fields (departmentName, locationName, etc.) resolved via lookup maps:
   const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
   const resolveDept = (id, fallback) => { const d = deptMap.get(id); return d ? (isAr ? d.nameAr || d.name : d.name) : fallback }
6. Never hide data — if lookup map misses an ID, fall back to the API string
7. getControlTypeName(type, isAr ? 'ar' : 'en') — never hardcode 'en'
8. getRiskLevelLabel(level, t?.enums?.riskLevel) — always pass labels

Checklist:
- [ ] Route covered by LocaleProvider layout
- [ ] UI strings use t?.namespace?.key ?? 'Fallback'
- [ ] Enum labels use t?.enums?.*?.[String(value)]
- [ ] Bilingual fields switch by locale
- [ ] API name fields resolved via lookup maps
- [ ] Both en.json and ar.json updated
```

---

## Prompt 5 — Add a New Sub-Module to Risk Management

```
Add a new sub-module called [SubModuleName] to the Risk Management module.

Route: /risk-management/[sub-module-route]
Views: src/views/smss/module6/[subModule]/

Follow the exact same architecture as the existing sub-modules:
- risk-listing (Risk Register) — reference for listing + CRUD
- job-risk-analysis (JSA) — reference for multi-step detail pages
- hazard-identification — reference for simpler listing
- controls-management — reference for linked-entity listing

Architecture checklist:
- [ ] SSR page.tsx with await searchParams, parsePage, parsePageSize
- [ ] Server query in src/server/queries/[subModule]Queries.ts with CACHE_TAGS
- [ ] Server actions in src/server/actions/[subModule]Actions.ts returning ActionResult<T>
- [ ] DTOs: [Entity]ListItemDTO (lean) + [Entity]DataType (full)
- [ ] Client container with URL-initialized state + hydration guard + URL sync
- [ ] Presentational table component (zero state, zero fetching)
- [ ] Add cache tags to src/server/cacheTags.ts
- [ ] Add translations to en.json and ar.json under risk.[subModule]
- [ ] Add to useRiskTranslations.ts type definition
- [ ] Add route to risk-management/00-overview.md sub-modules table
- [ ] Add SSR entry point to risk-management/01-ssr-architecture.md reference table
- [ ] Add cache tags to risk-management/08-cache-tags.md invalidation matrix
```

---

## Architecture Quick Reference

### File Naming Conventions

| Layer            | Pattern                                     | Example                  |
| ---------------- | ------------------------------------------- | ------------------------ |
| SSR page         | `src/app/[lang]/(modules)/[route]/page.tsx` | `risk-listing/page.tsx`  |
| SSR query        | `src/server/queries/[module]Queries.ts`     | `riskQueries.ts`         |
| Server action    | `src/server/actions/[module]Actions.ts`     | `riskActions.ts`         |
| Service (CSR)    | `src/services/[module]Service.ts`           | `riskService.ts`         |
| Container        | `src/views/[module]/[Module]ListTable.tsx`  | `RiskListTable.tsx`      |
| Table            | `src/views/[module]/[Module]Table.tsx`      | `RiskTable.tsx`          |
| Translation hook | `src/hooks/use[Module]Translations.ts`      | `useRiskTranslations.ts` |
| Types            | `src/types/[module]/index.ts`               | `types/risk/enums.ts`    |

### ActionResult Shape (all Server Actions return this)

```ts
export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}
```

### Paginated Response Envelope (all list endpoints return this)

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

### Cache Tag Pattern

```ts
// In src/server/cacheTags.ts
[entities]: '[entities]',
[entityById]: (id: string) => `[entity]-${id}`,

// In server query
next: { tags: [CACHE_TAGS.[entities]] }

// In server action (after mutation)
updateTag(CACHE_TAGS.[entities])
updateTag(CACHE_TAGS.[entityById](id))
```
