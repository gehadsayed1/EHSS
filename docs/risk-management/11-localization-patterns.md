# 🌐 Risk Management — Localization Patterns (v1.0)

## Overview

The Risk Management module uses a **custom dictionary-based i18n system** — no next-i18next, no react-intl.
Two separate problems must be solved:

1. **UI strings** — labels, buttons, column headers, error messages
2. **API data** — name fields returned by the backend in a single language (usually Arabic)

---

## 1. LocaleProvider Setup

### Rule: Every route that renders Risk Management components MUST be wrapped in `<LocaleProvider>`

There are two route groups that render Risk Management components:

| Route group                                 | Layout file                                                 | Covers                                                             |
| ------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| `/[lang]/(modules)/risk-management/*`       | `src/app/[lang]/(modules)/risk-management/layout.tsx`       | All module pages (listing, controls, hazards, JSA, stats, reviews) |
| `/[lang]/(dashboard)/(private)/apps/risk/*` | `src/app/[lang]/(dashboard)/(private)/apps/risk/layout.tsx` | Risk list app + all detail pages (`/apps/risk/[id]/*`)             |

### Pattern

```tsx
// layout.tsx (Server Component)
import { LocaleProvider } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { normalizeLocale } from '@/lib/locale'

export default async function Layout({ children, params }) {
  const { lang } = await params
  const locale = normalizeLocale(lang) // 'en' | 'ar'
  return <LocaleProvider locale={locale}>{children}</LocaleProvider>
}
```

### ❌ NEVER do this

- Add `LocaleProvider` inside a `'use client'` component
- Nest two `LocaleProvider` wrappers (the inner one wins, but it's confusing)
- Use `useParams()` to get locale in a layout — always use `params` prop

---

## 2. UI Strings — Translation Hook

### Hook

```ts
// src/hooks/useRiskTranslations.ts
const t = useRiskTranslations()
// Returns dict.risk namespace from en.json / ar.json
```

### Usage pattern

```tsx
// Always optional-chain + English fallback
<Typography>{t?.table?.title ?? 'Risk Register'}</Typography>
<Button>{t?.common?.save ?? 'Save'}</Button>
```

### Namespace structure

```
t?.common.*          — shared: loading, save, cancel, delete, etc.
t?.enums.*           — enum labels: riskStatus, likelihood, severity, riskLevel, etc.
t?.table.*           — listing page: columns, filters, actions, snackbar
t?.form.*            — wizard form: steps, fields, sections
t?.detail.*          — detail page: tabs, breadcrumb
t?.controls.*        — control measures
t?.assessment.*      — risk assessments
t?.review.*          — reviews
t?.jsa.*             — job safety analysis
t?.hazard.*          — hazard identification
t?.statistics.*      — statistics dashboard
t?.overview.*        — risk overview section
```

### Adding new keys

1. Add to `src/data/dictionaries/en.json` under the `risk` namespace
2. Add Arabic equivalent to `src/data/dictionaries/ar.json`
3. Add TypeScript type to `RiskDict` in `src/hooks/useRiskTranslations.ts`
4. Use: `t?.yourNamespace?.yourKey ?? 'Fallback'`

**Never add to only one file — always update both.**

---

## 3. Current Locale — useLocale Hook

### Hook

```ts
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
const locale = useLocale() // 'en' | 'ar'
const isAr = locale === 'ar'
```

> **Note:** The context file is `LocaleContext.ts` (not `.tsx`) — it exports no JSX directly.

### When to use

- Switching between bilingual data fields (`title` vs `titleAr`)
- Choosing `name` vs `nameAr` from lookup arrays
- Passing locale to API calls

### Alternative (outside LocaleProvider)

Some components (JSAListTable, HazardListTable, HazardDetailView) use `useParams()` instead because they existed before `LocaleProvider` was added to all routes:

```ts
const { lang: locale } = useParams()
const isAr = locale === 'ar'
```

Both approaches work. Prefer `useLocale()` for new code — it's typed and throws a clear error if the provider is missing.

---

## 4. Enum Labels — Always Use Translation Enum

The API returns enum name fields (`statusName`, `riskStatusName`, `effectivenessResultName`, `controlTypeName`) in **Arabic regardless of locale**. Never display these directly.

### ✅ CORRECT

```tsx
// Status chip
<Chip label={t?.enums?.riskStatus?.[String(risk.status)] ?? risk.statusName} />

// Risk level
<Chip label={getRiskLevelLabel(level, t?.enums?.riskLevel)} />

// Effectiveness
<Chip label={t?.enums?.effectiveness?.[String(r.effectivenessResult)] ?? r.effectivenessResultName} />

// Hazard status
<Chip label={t?.enums?.hazardStatus?.[String(hazard.status)] ?? hazard.statusName} />

// Control type
import { getControlTypeName } from '@/constants/controlTypes'
<Chip label={getControlTypeName(ctrl.controlType, isAr ? 'ar' : 'en')} />
```

### ❌ WRONG

```tsx
<Chip label={risk.statusName} />           // Arabic from API
<Chip label={getRiskLevelLabel(level)} />  // Always English
<Chip label={ctrl.controlTypeName} />      // Arabic from API
```

### Enum key map

| Field                                  | Translation path                                |
| -------------------------------------- | ----------------------------------------------- |
| `risk.status` (0-3)                    | `t?.enums?.riskStatus?.['0']` … `['3']`         |
| `risk.riskLevel` (0-3)                 | `t?.enums?.riskLevel?.['0']` … `['3']`          |
| `assessment.inherentLikelihood` (0-5)  | `t?.enums?.likelihood?.['0']` … `['5']`         |
| `assessment.inherentSeverity` (0-5)    | `t?.enums?.severity?.['0']` … `['5']`           |
| `assessment.decision` (0-2)            | `t?.enums?.decision?.['0']` … `['2']`           |
| `assessment.effectivenessResult` (0-2) | `t?.enums?.effectiveness?.['0']` … `['2']`      |
| `control.verificationStatus` (0-2)     | `t?.enums?.verificationStatus?.['0']` … `['2']` |
| `control.controlType` (0-4)            | `getControlTypeName(type, locale)`              |
| `hazard.status` (0-3)                  | `t?.enums?.hazardStatus?.['0']` … `['3']`       |
| `jsa.status` (0-2)                     | `t?.enums?.jsaStatus?.['0']` … `['2']`          |

---

## 5. API Name Fields — Lookup Map Pattern

The API returns single-language name fields (`departmentName`, `locationName`, `riskOwnerName`, `createdByName`, `responsibleUserName`, etc.) in Arabic. The correct fix is to resolve names from the pre-fetched lookup arrays which have both `name` (EN) and `nameAr` (AR).

### Step 1 — Build lookup maps (once, with useMemo)

```tsx
import { useMemo } from 'react'

const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
const siteMap = useMemo(() => new Map(sites.map(s => [s.id, s])), [sites])
const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users])
const actMap = useMemo(() => new Map(activities.map(a => [String(a.id), a])), [activities])
```

### Step 2 — Resolver functions

```tsx
const isAr = locale === 'ar'

const resolveDept = (id: string | null | undefined, fallback: string | null | undefined) => {
  if (id) {
    const d = deptMap.get(id)
    if (d) return isAr ? d.nameAr || d.name : d.name
  }
  return fallback ?? null
}
const resolveSite = (id: string | null | undefined, fallback: string | null | undefined) => {
  if (id) {
    const s = siteMap.get(id)
    if (s) return isAr ? s.nameAr || s.name : s.name
  }
  return fallback ?? null
}
const resolveUser = (id: string | null | undefined, fallback: string | null | undefined) => {
  if (id) {
    const u = userMap.get(id)
    if (u) return isAr ? u.fullNameAr || u.fullName : u.fullName
  }
  return fallback ?? null
}
const resolveActivity = (id: number | null | undefined, fallback: string | null | undefined) => {
  if (id != null) {
    const a = actMap.get(String(id))
    if (a) return isAr ? a.nameAr || a.name : a.name
  }
  return fallback ?? null
}
```

### Step 3 — Use in JSX

```tsx
// Instead of: {risk.departmentName}
{
  resolveDept(risk.departmentId, risk.departmentName)
}

// Instead of: {risk.locationName}
{
  resolveSite(risk.locationId, risk.locationName)
}

// Instead of: {risk.riskOwnerName}
{
  resolveUser(risk.riskOwnerId, risk.riskOwnerName)
}

// Instead of: {risk.activityName}
{
  resolveActivity(risk.activityId, risk.activityName)
}
```

### Where lookup data comes from

| Component              | Source                                                                     |
| ---------------------- | -------------------------------------------------------------------------- |
| `RiskTable`            | Props from `RiskListTable` (SSR-fetched + CSR fallback)                    |
| `OverviewSection`      | `useRiskDetail()` context (fetched in `RiskDetailLayout`)                  |
| `ControlsSection`      | `useRiskDetail()` context                                                  |
| `ControlDetailsDialog` | `useRiskDetail()` context                                                  |
| `JSAListTable`         | SSR props + CSR fallback via `getDepartmentsCached()` / `getSitesCached()` |
| `HazardListTable`      | SSR props + CSR fallback via `getSitesCached()`                            |
| `ControlsListTable`    | SSR props + CSR fallback via `getUsersCached()` / `getDepartmentsCached()` |

### Fallback rule

If the entity ID is not found in the lookup map (e.g. system accounts not returned by `/Users/paged`), the resolver falls back to the API string. **Never hide data** — show the API value as-is even if it's in the wrong language. Hiding data is worse than showing Arabic on an English page.

---

## 6. Bilingual Data Fields (title/titleAr, description/descriptionAr)

Many entities have both EN and AR text fields stored in the database. Display rules:

### In listings (primary + secondary)

```tsx
// Primary: locale-appropriate
;<Typography variant='body2' fontWeight={600}>
  {isAr && risk.titleAr ? risk.titleAr : risk.title}
</Typography>
// Secondary: opposite locale (only on EN, to show AR subtitle)
{
  !isAr && risk.titleAr && (
    <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
      {risk.titleAr}
    </Typography>
  )
}
```

### In detail/overview (single value)

```tsx
{
  locale === 'ar' && risk.titleAr ? risk.titleAr : risk.title
}
```

### In forms (always show both fields)

Forms always show both EN and AR input fields regardless of locale — users need to fill both languages:

```tsx
<TextField label={f?.titleEn ?? 'Title (EN)'} value={formData.title} />
<TextField label={f?.titleAr ?? 'Title (AR)'} value={formData.titleAr} inputProps={{ dir: 'rtl' }} />
```

---

## 7. RiskDetailContext — Shared Lookup Data

The detail page layout fetches lookup arrays once and shares them via context so all tab components (Overview, Controls, Assessments, Reviews) can resolve names without duplicate fetches.

```tsx
// RiskDetailContext.ts
export interface RiskDetailContextValue {
  risk: RiskDataType
  refreshRisk: () => void
  departments: Department[]
  users: User[]
  sites: Site[]
  activities: Activity[]
}

// Usage in any detail tab component
const { departments, users, sites, activities } = useRiskDetail()
```

---

## 8. SSR Pages — Pass Locale to API

When the backend supports a `lang` or `locale` query parameter, pass it from the SSR page:

```tsx
// page.tsx (Server Component)
const { lang } = await params
const locale = normalizeLocale(lang)

const data = await fetchControls({
  Page: parsePage(params),
  PageSize: parsePageSize(params),
  locale: locale // ← pass to API
})
```

For APIs that don't support locale (like `/Risk/paged`), resolve names client-side using the lookup map pattern instead.

---

## 9. Checklist for New Components

When building a new Risk Management component, verify:

- [ ] Route is covered by a `LocaleProvider` layout
- [ ] UI strings use `t?.namespace?.key ?? 'Fallback'`
- [ ] Enum labels use `t?.enums?.*?.[String(value)]` — never the API's `*Name` field
- [ ] Bilingual data fields (`title`/`titleAr`) switch by locale
- [ ] API name fields (`departmentName`, `locationName`, etc.) resolved via lookup maps
- [ ] `getControlTypeName(type, isAr ? 'ar' : 'en')` — never hardcoded `'en'`
- [ ] `getRiskLevelLabel(level, t?.enums?.riskLevel)` — always pass labels
- [ ] No hardcoded Arabic strings in component code
- [ ] Both `en.json` and `ar.json` updated when adding new translation keys
