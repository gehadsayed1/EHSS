# Translations & i18n

> The Risk Management module uses a custom dictionary-based i18n system.  
> No `next-i18next`, no `react-intl` — just a typed context + hook.

---

## 1. How It Works

```
src/data/dictionaries/en.json   ← English strings
src/data/dictionaries/ar.json   ← Arabic strings
        ↓
DictionaryContext (React Context)
        ↓
useRiskTranslations() hook
        ↓
t?.table?.columns?.risk ?? 'Risk'
```

The dictionary is loaded server-side based on the `[lang]` route segment and injected via `DictionaryContext`.

---

## 2. The Hook

```ts
// src/hooks/useRiskTranslations.ts
import { useDictionary } from '@/contexts/DictionaryContext'

export const useRiskTranslations = () => {
  const dict = useDictionary()
  return (dict as any)?.risk as RiskDict | undefined
}
```

Usage in components:

```tsx
const t = useRiskTranslations()

// Always use optional chaining + fallback
<Typography>{t?.table?.title ?? 'Risk Register'}</Typography>
<Button>{t?.table?.addNew ?? 'Add Risk'}</Button>
<Typography>{t?.common?.loading ?? 'Loading...'}</Typography>
```

Never use hardcoded English strings in components. Always go through `t?.`.

---

## 3. Translation Namespace Structure

All risk translations live under the `risk` key in `en.json` / `ar.json`:

```json
{
  "risk": {
    "common": { ... },
    "enums": { ... },
    "table": { ... },
    "detail": { ... },
    "form": { ... },
    "controls": { ... },
    "assessment": { ... },
    "review": { ... },
    "jsa": { ... },
    "hazard": { ... },
    "statistics": { ... }
  }
}
```

---

## 4. Key Namespaces

### `common` — Shared across all sub-modules

```json
{
  "noResults": "No results found",
  "noResultsHint": "Try adjusting your filters",
  "refresh": "Refresh",
  "cancel": "Cancel",
  "delete": "Delete",
  "edit": "Edit",
  "view": "View",
  "save": "Save",
  "add": "Add",
  "create": "Create",
  "update": "Update",
  "close": "Close",
  "back": "Back",
  "next": "Next",
  "loading": "Loading...",
  "saving": "Saving...",
  "deleting": "Deleting...",
  "notSpecified": "Not specified",
  "confirmDeleteTitle": "Confirm Delete",
  "confirmDeleteMessage": "Are you sure you want to delete this item?",
  "deleteSuccess": "Deleted successfully",
  "deleteFailed": "Delete failed",
  "loadFailed": "Failed to load data",
  "saveFailed": "Failed to save"
}
```

### `enums` — Enum label maps

```json
{
  "likelihood": {
    "0": "Rare", "1": "Unlikely", "2": "Possible",
    "3": "Likely", "4": "Very Likely", "5": "Almost Certain"
  },
  "severity": {
    "0": "Notable", "1": "Minor", "2": "Serious",
    "3": "Major", "4": "Catastrophic", "5": "Disastrous"
  },
  "riskLevel": {
    "0": "Low", "1": "Medium", "2": "High", "3": "Very High"
  },
  "riskStatus": {
    "0": "Open", "1": "In Progress", "2": "Monitored", "3": "Closed"
  },
  "controlType": { ... },
  "verificationStatus": { ... },
  "jsaStatus": { ... },
  "hazardStatus": { ... }
}
```

### `table` — Listing page strings

```json
{
  "title": "Risk Register",
  "addNew": "Add Risk",
  "columns": {
    "risk": "Risk",
    "scope": "Scope",
    "hazard": "Hazard",
    "owner": "Owner",
    "status": "Status",
    "created": "Created",
    "action": "Actions"
  },
  "filter": {
    "searchLabel": "Search risks...",
    "status": "Status",
    "department": "Department",
    "allStatuses": "All Statuses",
    "allDepartments": "All Departments",
    "clearAll": "Clear All"
  },
  "delete": {
    "title": "Delete Risk",
    "message": "This action cannot be undone.",
    "success": "Risk deleted successfully",
    "failed": "Failed to delete risk"
  },
  "snackbar": {
    "created": "Risk created successfully",
    "updated": "Risk updated successfully",
    "loadFailed": "Failed to load risks",
    "statusUpdated": "Status updated",
    "statusUpdateFailed": "Failed to update status"
  }
}
```

### `form` — Wizard form strings

```json
{
  "addTitle": "Add New Risk",
  "editTitle": "Edit Risk",
  "steps": {
    "type": "Risk Type",
    "basic": "Basic Info",
    "responsible": "Responsible Party",
    "location": "Location",
    "risk": "Risk Details",
    "review": "Review"
  },
  "basicInfo": {
    "title": "Title (EN)",
    "titleAr": "Title (AR)",
    "description": "Description (EN)",
    "descriptionAr": "Description (AR)"
  }
}
```

---

## 5. Accessing Enum Labels

```tsx
const t = useRiskTranslations()

// Get label for a status value
const statusLabel = t?.enums?.riskStatus?.[String(risk.status)] ?? risk.statusName

// Get label for likelihood
const likelihoodLabel = t?.enums?.likelihood?.[String(assessment.likelihood)] ?? String(assessment.likelihood)
```

---

## 6. RTL Layout

The app supports Arabic (RTL) and English (LTR). The `[lang]` segment drives the direction.

```tsx
import { useTheme } from '@mui/material/styles'

const theme = useTheme()
const isRtl = theme.direction === 'rtl'
```

Key RTL considerations:

- Arrow icons must flip: use `isRtl` to swap `ri-arrow-left-line` ↔ `ri-arrow-right-line`
- Flex row layouts may need `flexDirection: isRtl ? 'row-reverse' : 'row'`
- `dir='rtl'` on Arabic text blocks: `<Typography dir='rtl'>{risk.titleAr}</Typography>`
- MUI handles most layout mirroring automatically via `theme.direction`

---

## 7. Bilingual Field Display

Many entities have both English and Arabic fields. Display both:

```tsx
;<Typography variant='body2' fontWeight={600}>
  {risk.title}
</Typography>
{
  risk.titleAr && (
    <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
      {risk.titleAr}
    </Typography>
  )
}
```

---

## 8. Adding New Translation Keys

1. Add the key to `src/data/dictionaries/en.json` under the `risk` namespace
2. Add the Arabic equivalent to `src/data/dictionaries/ar.json`
3. Add the TypeScript type to `RiskDict` in `src/hooks/useRiskTranslations.ts`
4. Use in component: `t?.yourNamespace?.yourKey ?? 'Fallback'`

Never add keys to only one language file — always update both.

---

## 9. Locale Context

The risk management module has its own locale context for passing the current locale to client components:

```tsx
// src/app/[lang]/(modules)/risk-management/_context/LocaleContext.tsx
export const useLocale = () => useContext(LocaleContext)

// Usage in components
const locale = useLocale()
// Used for locale-specific API calls, e.g. controls with locale param
```
