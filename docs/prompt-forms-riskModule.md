# Risk Management Module — UI Unification & Translation Prompt (v2.0)

## Context

Next.js 15 app, MUI v6, TypeScript, custom i18n via `DictionaryContext` + `useRiskTranslations` hook.
Translations live in `src/data/dictionaries/en.json` and `ar.json` under the `risk` namespace.
Access pattern: `t?.form?.basicInfo?.myKey ?? 'Fallback'`

The Risk Management module lives at `src/views/smss/module6/`.
The **Add Risk wizard** (`AddRiskModal.tsx`) and all its steps are fully redesigned and are the reference implementation.

---

## Design System — Rules to Follow Everywhere

### Borders & Shape

- All inputs, selects, autocompletes, cards, boxes, modal containers: `borderRadius: '14px'`
- Buttons only: `borderRadius: '6px'`
- No exceptions

### Field Styles (apply to every TextField, Select, Autocomplete)

```ts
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
  '& .MuiInputLabel-root': { fontSize: '1rem' },
  '& .MuiOutlinedInput-input': { fontSize: '1rem' }
}
```

> **Important for Select:** Apply `fieldSx` directly on the `<Select>` component, NOT on `<FormControl>`. MUI's Select IS the OutlinedInput root — child selectors won't reach it from FormControl.

> **Status/enum dropdowns:** Always use `<Autocomplete>` instead of `<Select>` to match the shape of location/department fields exactly.

### Section Headers

```tsx
const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 22, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)
```

### Page-Level Step Heading (every wizard step must have this at the top)

Each step must open with a centered heading that matches `RiskTypeSelector` width:

```tsx
<Box sx={{ textAlign: 'center', mb: 4 }}>
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 64,
      height: 64,
      borderRadius: '14px',
      bgcolor: `${color}.lighter`,
      mb: 2
    }}
  >
    <i className={icon} style={{ fontSize: 34, color: `var(--mui-palette-${color}-main)` }} />
  </Box>
  <Typography variant='h4' fontWeight={700} gutterBottom>
    {title}
  </Typography>
  <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
    {subtitle}
  </Typography>
</Box>
```

### Typography Scale

- Step heading title: `variant='h4'`, `fontWeight={700}`
- Section header title: `variant='h6'`, `fontWeight={700}`
- Section header subtitle: `variant='body2'`
- Dropdown option primary: `variant='body1'`
- Dropdown option secondary: `variant='body2'`, `color='text.secondary'`
- Dropdown option caption: `variant='caption'`, `color='text.disabled'`

### Modal Container

```tsx
sx={{
  position: 'absolute', top: '50%', left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
  maxWidth: '1200px',
  height: '95vh', maxHeight: '95vh',   // fixed height — no scroll on first step
  bgcolor: 'background.paper',
  borderRadius: '14px',
  boxShadow: theme => theme.palette.mode === 'dark'
    ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
    : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
  overflow: 'hidden',
  display: 'flex', flexDirection: 'column'
}}
```

Content area: `sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 3 }}`

### Modal Header (`ModalHeader.tsx` pattern)

- `width: '100%'`, `flexShrink: 0` — always full width, never clipped
- Gradient left accent bar via `::before` (5px wide)
- Decorative radial glow via `::after` (top-right corner)
- Gradient background tint (dark/light adaptive)
- 52×52 icon badge (`borderRadius: '14px'`, gradient fill, glow shadow)
- Gradient text title (`WebkitBackgroundClip: 'text'`) + small status Chip
- Close button: `borderRadius: '14px'`, 90° rotation on hover + red tint
- Color adapts: `primary` for Add, `warning` for Edit

### Buttons

- Primary action: gradient fill + glow shadow, `borderRadius: '6px'`
- Secondary/cancel: outlined, `borderRadius: '6px'`
- Loading state: `CircularProgress` size 16 as `startIcon`
- `textTransform: 'none'`, `fontWeight: 600` or `700`

### Back/Next Arrow Direction (RTL support)

```tsx
const theme = useTheme()
const isRtl = theme.direction === 'rtl'
const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'
const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'
```

### Cards / Selection Cards

- `borderRadius: '14px'`, `border: '2px solid'`, `borderColor: 'divider'`
- Selected state: color tint background + glow `boxShadow`
- Equal height: Grid with `alignItems='stretch'`, card box with `width: '100%'`
- Hover: `translateY(-2px)` + color shadow

### Toggle Button Groups

```tsx
sx={{
  bgcolor: 'action.hover', borderRadius: '14px', p: 0.5, gap: 0.5,
  '& .MuiToggleButton-root': {
    border: 'none', borderRadius: '10px !important',
    textTransform: 'none', fontWeight: 600, fontSize: '0.95rem',
    '&.Mui-selected': { bgcolor: 'background.paper', color: 'primary.main', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }
  }
}}
```

---

## Wizard Architecture

### Step Structure Rules

- Every wizard step is a **separate component** — one concern per file
- Every step has a **page-level centered heading** (icon + h4 title + body1 subtitle)
- Steps that are too long get **split into new wizard steps** — never scroll-heavy single steps
- No field duplication across steps — if a field appears in the toggle/choice below, remove the standalone version above

### Current Add Risk Wizard Steps (create mode)

| Step | Component                            | Description                            |
| ---- | ------------------------------------ | -------------------------------------- |
| 0    | `RiskTypeSelector`                   | Chemical or Other                      |
| 1    | `BasicInfoForm`                      | Title, description, hazard icon        |
| 2    | `ResponsiblePartyForm`               | Responsible party toggle (dept/user)   |
| 3    | `LocationInfoForm`                   | Location, activity, exposure mechanism |
| 4    | `ChemicalRiskForm` / `OtherRiskForm` | Type-specific details                  |
| 5    | `ReviewStep`                         | Summary before submit                  |

Edit mode: `BasicInfoForm` (step 0) → `ReviewStep` (step 1), with inline chemical panel collapse.

---

## Translation Rules

### How it works

- Hook: `const t = useRiskTranslations()` from `@/hooks/useRiskTranslations`
- Access: `t?.form?.basicInfo?.myKey ?? 'Fallback English'`
- Files: `src/data/dictionaries/en.json` and `ar.json` under the `risk.form` namespace
- Type: `src/hooks/useRiskTranslations.ts` — add new keys as `Record<string, string>` or typed fields

### Rules

- Every hardcoded string visible to the user MUST use a translation key
- Always add the key to BOTH `en.json` and `ar.json`
- Always add the key to the `RiskDict` type in `useRiskTranslations.ts`
- Use `?? 'fallback'` for safety
- Namespace new form sections under `form.locationInfo`, `form.basicInfo`, `form.type`, etc.

### Already Translated Namespaces (do not duplicate)

- `form.type`: selectTitle, selectHint, chemical, chemicalDesc, chemicalFeature1-4, other, otherDesc, otherFeature1-4
- `form.basicInfo`: all field labels, section headers (sectionRiskIdentityTitle/Subtitle, sectionHazardTitle/Subtitle, sectionOwnershipTitle/Subtitle), responsibleParty fields, searchDepartment, searchUser, searchSite, selectActivity, riskOwnerLabel, responsibleDepartmentLabel
- `form.locationInfo`: sectionLocationTitle/Subtitle, sectionExposureTitle/Subtitle, exposureMechanismEn/Ar
- `form.responsibleParty`: pageTitle, pageSubtitle, sectionTitle, sectionSubtitle
- `form.steps`, `form.addTitle`, `form.editTitle`, `form.addDescription`, `form.editDescription`
- `form.implementationDueDate`, `form.status`
- `form.editChemicalTitle`, `form.editChemicalCollapse`, `form.editChemicalExpand`, `form.collapseBtn`, `form.editChemicalBtn`
- `common`: cancel, back, next, save, add, update, close, loading, saving, edit

---

## Architecture Rules (MUST follow)

- **URL is the only source of truth** for page, pageSize, filters, search, sorting
- Use `parsePage()`, `parsePageSize()`, `toUiPage()`, `toUrlPage()` from `src/lib/pagination.ts` — never inline math
- SSR queries: use `serverFetch` with `next: { tags: [CACHE_TAGS.xxx] }` from `src/server/queries/`
- Mutations: Server Actions only (`'use server'`), `revalidateTag(tag)` single argument, in `src/server/actions/`
- No `axios` in UI components for mutations
- DTO separation: `RiskListItemDTO` for tables, `RiskDataType` for forms/detail
- Lookup data (departments, users, sites, activities) fetched **server-side** in `page.tsx` via `src/server/queries/lookupQueries.ts` and passed as props — no client-side `useEffect` fetches for reference data

### SSR Lookup Flow

```
page.tsx (Server Component)
  └── Promise.all([fetchRisks, fetchDepartments, fetchUsers, fetchSites, fetchActivities])
        └── RiskList → RiskListTable → AddRiskModal
              └── BasicInfoForm (departments, users as props)
              └── ResponsiblePartyForm (departments, users as props)
              └── LocationInfoForm (sites, activities as props)
```

---

## Files Already Done (reference for style)

| File                                                              | What it demonstrates                                              |
| ----------------------------------------------------------------- | ----------------------------------------------------------------- |
| `src/views/smss/module6/list/components/ModalHeader.tsx`          | Full-width modal header, gradient, chip badge, RTL-safe close     |
| `src/views/smss/module6/list/components/ModalFooter.tsx`          | Step dots, RTL-aware arrows, gradient submit button               |
| `src/views/smss/module6/list/components/RiskTypeSelector.tsx`     | Equal-height selection cards, translated feature chips            |
| `src/views/smss/module6/list/components/BasicInfoForm.tsx`        | Page heading, SectionHeader, fieldSx, hazard icon Select          |
| `src/views/smss/module6/list/components/ResponsiblePartyForm.tsx` | Toggle group, Autocomplete responsible party, no duplicate fields |
| `src/views/smss/module6/list/components/LocationInfoForm.tsx`     | Two-section form, SSR props for sites/activities                  |
| `src/views/smss/module6/list/components/OtherRiskForm.tsx`        | Autocomplete for enum/status field (not Select)                   |
| `src/views/smss/module6/list/AddRiskModal.tsx`                    | Full wizard wiring, height: 95vh, minHeight: 0 content area       |
| `src/server/queries/lookupQueries.ts`                             | SSR lookup queries with cache tags + 5-min revalidate             |
| `src/data/dictionaries/en.json` + `ar.json`                       | Translation structure under `risk.form`                           |

---

## Task

Apply the exact same design system and translation pattern to **all remaining forms and modals** in `src/views/smss/module6/`, specifically:

1. Read each target component first before editing
2. Apply `fieldSx` to all inputs — on `Select` directly, not on `FormControl`
3. Replace enum/status dropdowns with `Autocomplete`
4. Replace any modal header with the `ModalHeader.tsx` pattern (or inline equivalent)
5. Add page-level centered heading to every wizard step
6. Add `SectionHeader` components to group related fields
7. Replace all hardcoded strings with `t?.form?.xxx?.key ?? 'fallback'`
8. Add all new keys to both `en.json`, `ar.json`, and the `RiskDict` type
9. Ensure `borderRadius: '14px'` on all bordered elements, `'6px'` on buttons
10. Use `theme.direction === 'rtl'` for any directional arrows or icons
11. No duplicate fields — if a toggle/choice covers a field, remove the standalone version
12. Run `getDiagnostics` after every file edit to confirm no errors
13. Never use PowerShell `-replace` for file edits — always use `strReplace` or `fsWrite`

Start by listing all components in `src/views/smss/module6/` that still need updating, then work through them one by one.
