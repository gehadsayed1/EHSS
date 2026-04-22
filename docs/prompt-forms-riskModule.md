# Risk Management Module — UI Unification & Translation Prompt (v3.0)

## Context

Next.js 15 app, MUI v6, TypeScript, custom i18n via `DictionaryContext` + `useRiskTranslations` hook.
Translations live in `src/data/dictionaries/en.json` and `ar.json` under the `risk` namespace.
Access pattern: `t?.form?.basicInfo?.myKey ?? 'Fallback'`

The Risk Management module lives at `src/views/smss/module6/`.
The **Add Risk wizard** (`AddRiskModal.tsx`) and all its steps are fully redesigned and are the **gold reference implementation**.

---

## Design System — Rules to Follow Everywhere

### Borders & Shape

- All inputs, selects, autocompletes, cards, boxes, modal containers, accordions: `borderRadius: '14px'`
- Buttons only: `borderRadius: '6px'`
- No exceptions — including accordion `borderRadius: '14px !important'`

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
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}
```

> **Select fields:** Apply `fieldSx` directly on `<Select>`, NOT on `<FormControl>`. The Select IS the OutlinedInput root — child selectors won't reach it from FormControl.

> **Enum/status dropdowns:** Always use `<Autocomplete>` instead of `<Select>` — matches the shape of location/department fields exactly, and supports rich option rendering with icons + descriptions.

### Status Dropdown Pattern (Autocomplete with icons + descriptions)

```tsx
const STATUS_META: Record<string, { icon: string; color: string; descKey: string }> = {
  '0': { icon: 'ri-checkbox-blank-circle-line', color: 'success', descKey: 'statusOpenDesc' },
  '1': { icon: 'ri-loader-4-line', color: 'info', descKey: 'statusInProgressDesc' },
  '2': { icon: 'ri-eye-line', color: 'warning', descKey: 'statusMonitoredDesc' },
  '3': { icon: 'ri-lock-line', color: 'error', descKey: 'statusClosedDesc' }
}
// renderOption: 32×32 colored badge + body1 label + body2 description from t?.form?.riskStatusSection
```

### Section Headers

```tsx
const SectionHeader = ({ icon, color, title, subtitle }) => (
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
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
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

### Page-Level Step Heading (required at the top of every wizard step)

```tsx
<Box sx={{ textAlign: 'center', mb: 2 }}>
  <Box
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 52,
      height: 52,
      borderRadius: '14px',
      bgcolor: `${color}.lighter`,
      mb: 2
    }}
  >
    <i className={icon} style={{ fontSize: 26, color: `var(--mui-palette-${color}-main)` }} />
  </Box>
  <Typography variant='h5' fontWeight={700} gutterBottom>
    {title}
  </Typography>
  <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
    {subtitle}
  </Typography>
</Box>
```

### Typography Scale

- Step heading: `variant='h5'`, `fontWeight={700}` (reduced from h4 for compact fit)
- Section header title: `variant='h6'`, `fontWeight={700}`
- Section header subtitle: `variant='body2'`
- Dropdown option primary: `variant='body1'`, `fontWeight={500}`
- Dropdown option secondary: `variant='body2'`, `color='text.secondary'`
- Dropdown option caption: `variant='caption'`, `color='text.disabled'`

### Modal Container

```tsx
sx={{
  position: 'absolute', top: '50%', left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
  maxWidth: '1200px',
  height: '95vh', maxHeight: '95vh',
  bgcolor: 'background.paper',
  borderRadius: '14px',
  overflow: 'hidden',
  display: 'flex', flexDirection: 'column'
}}
```

Content area: `sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}`

### Stepper

```tsx
sx={{
  '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem' },
  '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, fontSize: '0.85rem' },
  '& .MuiStepConnector-line': { borderTopWidth: 2 },
  '& .MuiStepIcon-root': { fontSize: '1.4rem' },
  '& .MuiStepIcon-root.Mui-active': { color: 'primary.main', fontSize: '1.5rem' },
  '& .MuiStepIcon-root.Mui-completed': { color: 'success.main', fontSize: '1.4rem' }
}}
```

### Modal Header

- `width: '100%'`, `flexShrink: 0` — always full width
- `::before` — 5px gradient left accent bar
- `::after` — decorative radial glow top-right
- 52×52 icon badge (`borderRadius: '14px'`, gradient fill)
- Gradient text title + small status Chip
- Close button: `borderRadius: '14px'`, 90° rotation on hover + red tint
- Color: `primary` for Add, `warning` for Edit

### Buttons

- Primary: gradient fill + glow shadow, `borderRadius: '6px'`
- Secondary/cancel: outlined, `borderRadius: '6px'`
- Loading: `CircularProgress` size 16 as `startIcon`
- `textTransform: 'none'`, `fontWeight: 600` or `700`

### RTL Arrow Direction

All directional icons and layout must respect the active text direction. Use `theme.direction` from `useTheme()`:

```tsx
import { useTheme } from '@mui/material/styles'

const theme = useTheme()
const isRtl = theme.direction === 'rtl'

// Back button arrow: points right in RTL (going back = going right)
const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'

// Next button arrow: points left in RTL (going forward = going left)
const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'
```

**Layout direction rules:**

- Use `insetInlineStart` / `insetInlineEnd` instead of `left` / `right` for positioned elements — these auto-flip in RTL
- Use `marginInlineEnd` instead of `marginRight` for icon spacing inside buttons
- MUI `flexDirection: 'row'` with `justifyContent: 'space-between'` auto-flips in RTL — Back button naturally moves to the right side
- The `ModalHeader` accent bar uses `insetInlineStart: 0` so it appears on the correct side in both LTR and RTL

**Already implemented in:**

- `ModalFooter.tsx` — `backArrow` / `nextArrow` via `theme.direction`
- `ModalHeader.tsx` — `insetInlineStart` for accent bar, `insetInlineEnd` for glow
- `ResponsiblePartyForm.tsx` — `marginInlineEnd` for toggle button icons

### Cards / Selection Cards

- `borderRadius: '14px'`, `border: '2px solid'`, `borderColor: 'divider'`
- Equal height: Grid `alignItems='stretch'`, card `width: '100%'`
- Selected: color tint bg + glow shadow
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

### Step Rules

- Every step = separate component file, one concern only
- Every step has a page-level centered heading (icon + h5 + body1 subtitle)
- Long steps get split — never scroll-heavy single steps
- No duplicate fields — if a toggle/choice covers a field, remove the standalone version above it

### Wizard Step Names (from `t?.form?.steps`)

All step labels come from `useRiskTranslations` — never hardcode step names:

```ts
const s = t?.form?.steps
// keys: type, basicInfo, ownership, locationExposure, statusSubmit, sdsSections, review
```

### Current Add Risk Wizard Steps

**Create mode — Other risk (6 steps):**
| Step | Component | `t?.form?.steps` key | Icon | Color |
|------|-----------|----------------------|------|-------|
| 0 | `RiskTypeSelector` | `type` | `ri-list-check-3` | primary |
| 1 | `BasicInfoForm` | `basicInfo` | `ri-file-list-3-line` | primary |
| 2 | `ResponsiblePartyForm` | `ownership` | `ri-team-line` | info |
| 3 | `LocationInfoForm` | `locationExposure` | `ri-map-pin-2-line` | success |
| 4 | `OtherRiskForm` | `statusSubmit` | `ri-send-plane-line` | primary |
| 5 | `ReviewStep` | `review` | `ri-checkbox-circle-line` | success |

**Create mode — Chemical risk (7 steps):**
| Step | Component | `t?.form?.steps` key | Icon | Color |
|------|-----------|----------------------|------|-------|
| 0 | `RiskTypeSelector` | `type` | `ri-list-check-3` | primary |
| 1 | `BasicInfoForm` | `basicInfo` | `ri-file-list-3-line` | primary |
| 2 | `ResponsiblePartyForm` | `ownership` | `ri-team-line` | info |
| 3 | `LocationInfoForm` | `locationExposure` | `ri-map-pin-2-line` | success |
| 4 | `ChemicalDetailsForm` | `statusSubmit` | `ri-send-plane-line` | primary |
| 5 | `ChemicalRiskForm` | `sdsSections` | `ri-flask-line` | warning |
| 6 | `ReviewStep` | `review` | `ri-checkbox-circle-line` | success |

**Edit mode — Other risk (5 steps, same as create minus Risk Type selector):**
| Step | Component | `t?.form?.steps` key |
|------|-----------|----------------------|
| 0 | `BasicInfoForm` | `basicInfo` |
| 1 | `ResponsiblePartyForm` | `ownership` |
| 2 | `LocationInfoForm` | `locationExposure` |
| 3 | `OtherRiskForm` | `statusSubmit` |
| 4 | `ReviewStep` | `review` |

**Edit mode — Chemical risk (6 steps):**
| Step | Component | `t?.form?.steps` key |
|------|-----------|----------------------|
| 0 | `BasicInfoForm` | `basicInfo` |
| 1 | `ResponsiblePartyForm` | `ownership` |
| 2 | `LocationInfoForm` | `locationExposure` |
| 3 | `ChemicalDetailsForm` | `statusSubmit` |
| 4 | `ChemicalRiskForm` | `sdsSections` |
| 5 | `ReviewStep` | `review` |

---

## Translation Rules

### How it works

- Hook: `const t = useRiskTranslations()` from `@/hooks/useRiskTranslations`
- Access: `t?.form?.basicInfo?.myKey ?? 'Fallback English'`
- Files: `src/data/dictionaries/en.json` and `ar.json` under `risk.form`
- Type: `src/hooks/useRiskTranslations.ts` — add new keys as `Record<string, string>`

### Rules

- Every user-visible string MUST use a translation key
- Add to BOTH `en.json` and `ar.json`
- Add to `RiskDict` type in `useRiskTranslations.ts`
- Use `?? 'fallback'` for safety

### Already Translated Namespaces (do not duplicate)

- `form.steps`: type, basicInfo, ownership, locationExposure, statusSubmit, sdsSections, review
- `form.type`: selectTitle, selectHint, chemical/chemicalDesc/chemicalFeature1-4, other/otherDesc/otherFeature1-4
- `form.basicInfo`: all field labels, sectionRiskIdentityTitle/Subtitle, sectionHazardTitle/Subtitle, sectionOwnershipTitle/Subtitle, responsibleParty fields, searchDepartment/User/Site, selectActivity, riskOwnerLabel, responsibleDepartmentLabel
- `form.locationInfo`: sectionLocationTitle/Subtitle, sectionExposureTitle/Subtitle, exposureMechanismEn/Ar
- `form.responsibleParty`: pageTitle, pageSubtitle, sectionTitle, sectionSubtitle
- `form.riskStatusSection`: sectionTitle, sectionSubtitle, statusOpen/InProgress/Monitored/Closed, statusOpenDesc/InProgressDesc/MonitoredDesc/ClosedDesc
- `form.addTitle`, `form.editTitle`, `form.addDescription`, `form.editDescription`
- `form.implementationDueDate`, `form.status`
- `form.editChemicalTitle`, `form.editChemicalCollapse`, `form.editChemicalExpand`, `form.collapseBtn`, `form.editChemicalBtn`
- `common`: cancel, back, next, save, add, update, close, loading, saving, edit

---

## Architecture Rules (MUST follow)

- **URL is the only source of truth** for page, pageSize, filters, search, sorting
- Use `parsePage()`, `parsePageSize()`, `toUiPage()`, `toUrlPage()` from `src/lib/pagination.ts` — never inline math
- SSR queries: `serverFetch` with `next: { tags: [CACHE_TAGS.xxx] }` in `src/server/queries/`
- Mutations: Server Actions only (`'use server'`), `revalidateTag(tag)` single argument, in `src/server/actions/`
- No `axios` in UI components for mutations
- DTO separation: `RiskListItemDTO` for tables, `RiskDataType` for forms/detail
- Lookup data (departments, users, sites, activities) fetched **server-side** in `page.tsx` via `src/server/queries/lookupQueries.ts` — no client-side `useEffect` fetches for reference data

### SSR Lookup Flow

```
page.tsx (Server Component)
  └── Promise.all([fetchRisks, fetchDepartments, fetchUsers, fetchSites, fetchActivities])
        └── RiskList → RiskListTable → AddRiskModal
              ├── BasicInfoForm          (no lookup props needed)
              ├── ResponsiblePartyForm   (departments, users)
              └── LocationInfoForm       (sites, activities)
```

---

## Critical Rules Learned from This Codebase

1. **Never use PowerShell `-replace` for file edits** — causes UTF-8 corruption. Always use `strReplace` or `fsWrite`.
2. **`strReplace` on large blocks** — if the block was written compactly (single-line sx), the match must be exact. Read the file first if unsure.
3. **Duplicate component definitions** — when using `strReplace` to replace imports, the old body may remain. Always verify with `getDiagnostics` and read the file if errors appear.
4. **`borderRadius` on accordions** — use `'14px !important'` to override MUI's default accordion border radius.
5. **`borderRadius: 2`** (MUI numeric shorthand = 8px) — always replace with `'14px'` explicitly.
6. **No `FormHelperTextProps`** — deprecated in MUI v6, use `slotProps.formHelperText` instead.
7. **Grid spacing**: Use `spacing={2}` in all form Grid containers — not 3.
8. **Multiline rows**: `rows={2}` for short fields, `rows={3}` for longer ones.
9. **Font sizes**: `fieldSx` uses `0.875rem` for labels and inputs. Page headings use `variant='h5'`. Section header icons are 40×40px / fontSize 18.

---

## Files Already Done (reference for style)

| File                                                     | What it demonstrates                                         |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| `ModalHeader.tsx`                                        | Full-width header, gradient, chip badge, RTL close           |
| `ModalFooter.tsx`                                        | Step dots, RTL arrows, gradient submit                       |
| `RiskTypeSelector.tsx`                                   | Equal-height cards, translated chips                         |
| `BasicInfoForm.tsx`                                      | Page heading, SectionHeader, fieldSx, hazard Select          |
| `ResponsiblePartyForm.tsx`                               | Toggle group, no duplicate fields                            |
| `LocationInfoForm.tsx`                                   | Two-section form, SSR props                                  |
| `OtherRiskForm.tsx`                                      | Status Autocomplete with icons + descriptions, SectionHeader |
| `ChemicalDetailsForm.tsx`                                | Same as OtherRiskForm but for chemical type                  |
| `ChemicalRiskForm.tsx`                                   | SDS accordions with 14px radius, progress bar                |
| `AddRiskModal.tsx`                                       | Full wizard wiring, 95vh height, minHeight:0                 |
| `src/server/queries/lookupQueries.ts`                    | SSR lookups with cache tags                                  |
| `src/views/smss/module6/list/hooks/useFormValidation.ts` | Step names from translations                                 |

All files are at `src/views/smss/module6/list/components/` unless noted.

---

## Task

Apply the exact same design system and translation pattern to **all remaining forms and modals** in `src/views/smss/module6/`:

1. Read each target component first before editing
2. Apply `fieldSx` to all inputs — on `Select` directly, not `FormControl`
3. Replace enum/status dropdowns with `Autocomplete` + `STATUS_META` pattern
4. Replace modal headers with the `ModalHeader.tsx` pattern
5. Add page-level centered heading to every wizard step
6. Add `SectionHeader` to group related fields
7. Replace all hardcoded strings with `t?.form?.xxx?.key ?? 'fallback'`
8. Add all new keys to both `en.json`, `ar.json`, and `RiskDict` type
9. `borderRadius: '14px'` everywhere — including accordions (`'14px !important'`), never `borderRadius: 2`
10. RTL arrows via `theme.direction === 'rtl'`
11. No duplicate fields
12. Run `getDiagnostics` after every file edit
13. Never use PowerShell `-replace` — use `strReplace` or `fsWrite` only

Start by listing all components in `src/views/smss/module6/` that still need updating, then work through them one by one.
