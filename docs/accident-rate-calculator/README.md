# Accident Rate Calculator — Architecture & UI/UX Reference

> Last updated: April 2026  
> Location: `src/components/safety/`  
> Integration point: `src/components/layout/vertical/NavbarContent.tsx`

---

## What It Is

A header-embedded micro-widget that lets any user instantly calculate the **accident frequency rate** for a given period. It doubles as a live safety status indicator — the header icon changes color and animates based on the severity of the last calculation result.

Formula:

```
Frequency Rate = (Number of Accidents / Total Work Hours) × 1,000,000
```

---

## File Structure

```
src/components/safety/
├── AccidentRateWidget.tsx    ← Header icon, badge, popper trigger
├── AccidentRatePopover.tsx   ← Calculator UI (form + result display)
├── useAccidentRate.ts        ← API hook + normalizeWorkHours utility
├── severity.ts               ← Severity enum, configs, detection logic
└── index.ts                  ← Barrel exports
```

---

## Component Architecture

```
NavbarContent.tsx
  └── AccidentRateWidget          ← IconButton + Badge + Popper
        └── AccidentRatePopover   ← Paper with form / result
              └── useAccidentRate ← axios POST → API
                    └── detectSeverity (severity.ts)
```

### Data Flow

```
User fills form
  ↓
handleCalculate()
  ↓
useAccidentRate.calculate({ numberOfAccidents, totalWorkHours })
  ↓
axiosInstance.post('https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate', payload)
  ↓
AccidentRateResponse { frequencyRate, interpretation, interpretationAr, formula, formulaAr, warnings, warningsAr }
  ↓
detectSeverity(interpretation, interpretationAr) → AccidentRateSeverity
  ↓
AccidentRateResult = { ...response, severity }
  ↓
onResultChange(result) → AccidentRateWidget updates icon color + animation
```

---

## API

### Endpoint

```
POST https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate
```

Registered in `src/configs/endpointPaths.ts`:

```ts
accidentRate: {
  calculate: 'https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate'
}
```

> Note: The hook currently uses the URL directly (not via `ENDPOINT_PATHS`). This is a known deviation — future refactor should use `ENDPOINT_PATHS.accidentRate.calculate`.

### Request

```ts
interface AccidentRateRequest {
  numberOfAccidents: number // integer ≥ 0
  totalWorkHours: number // actual hours (not millions) — see normalizeWorkHours below
}
```

### Response

```ts
interface AccidentRateResponse {
  frequencyRate: number // calculated rate
  interpretation: string // English severity message
  interpretationAr: string // Arabic severity message
  formula: string // English formula string e.g. "(5 / 9,000,000) × 1,000,000 = 0.56"
  formulaAr: string // Arabic formula string
  warnings?: string[] // optional English warnings
  warningsAr?: string[] // optional Arabic warnings
}
```

### `normalizeWorkHours` Utility

The user enters hours in raw form (e.g. `9000000`). The utility multiplies by 1,000,000 — **but note: in the current implementation the popover passes the raw value directly without calling `normalizeWorkHours`**. The user is expected to enter the actual total hours.

```ts
// Exported from useAccidentRate.ts — available for external use
export const normalizeWorkHours = (input: string | number): number => {
  if (typeof input === 'number') return input * 1_000_000
  const cleaned = input.trim().replace(/,/g, '')
  return (parseFloat(cleaned) || 0) * 1_000_000
}
```

---

## Severity System (`severity.ts`)

Three severity levels, each with a full visual config:

```ts
enum AccidentRateSeverity {
  GOOD = 'good',
  MODERATE = 'moderate',
  CRITICAL = 'critical'
}
```

| Severity | MUI Color | Icon                    | Emoji | Animation  |
| -------- | --------- | ----------------------- | ----- | ---------- |
| GOOD     | `success` | `ri-shield-check-line`  | 🙂    | none       |
| MODERATE | `warning` | `ri-alert-line`         | 😐    | pulse (2s) |
| CRITICAL | `error`   | `ri-error-warning-line` | 😨    | blink (1s) |

### Detection Logic

```ts
detectSeverity(interpretation?: string, interpretationAr?: string): AccidentRateSeverity
```

Concatenates both language strings, lowercases, then pattern-matches:

| Pattern (EN)         | Pattern (AR)   | Result   |
| -------------------- | -------------- | -------- |
| `critical`, `high`   | `خطير`, `عالي` | CRITICAL |
| `moderate`, `medium` | `متوسط`, `وسط` | MODERATE |
| _(default)_          | _(default)_    | GOOD     |

---

## AccidentRateWidget — Header Icon

**File:** `src/components/safety/AccidentRateWidget.tsx`

### Behavior

- Renders as an `IconButton` in the header between `ShortcutsDropdown` and `NotificationsDropdown`
- On mount: shows a bouncing welcome tooltip ("Calculate Accident Rate - Click here!") after 2 seconds, auto-hides after 8 seconds
- Click: toggles the `AccidentRatePopover` via MUI `Popper` (placement: `bottom-end`)
- After a calculation: icon color + animation update to match severity

### Icon States

| State           | Icon                    | Color        | Badge                 | Animation               |
| --------------- | ----------------------- | ------------ | --------------------- | ----------------------- |
| Default / GOOD  | `ri-shield-check-line`  | text primary | hidden                | none                    |
| Welcome popup   | `ri-shield-check-line`  | text primary | visible (primary dot) | wiggle (0.5s)           |
| MODERATE result | `ri-alert-line`         | warning      | visible (warning dot) | pulse (2s)              |
| CRITICAL result | `ri-error-warning-line` | error        | visible (error dot)   | blink (1s) + scale (1s) |

### Welcome Tooltip

Appears 2 seconds after page load, disappears at 8 seconds or when the user clicks the icon. Uses a bouncing animation and primary color background.

### Popper

- Desktop: `width: 420px`, `placement: bottom-end`
- Mobile (`xs`): full width, `preventOverflow` with `layoutPadding`
- Wrapped in `ClickAwayListener` — closes on outside click
- `Fade` transition with `transformOrigin` based on placement

---

## AccidentRatePopover — Calculator UI

**File:** `src/components/safety/AccidentRatePopover.tsx`

### Two Phases

The popover has two distinct views toggled by whether `result` is set:

**Phase 1 — Input Form** (when `result === null`)

**Phase 2 — Result Display** (when `result !== null`)

Both phases use `<Fade>` transitions (200ms / 300ms).

---

### Phase 1: Input Form

#### Work Hours Mode Toggle

A `ToggleButtonGroup` lets the user choose how to enter work hours:

| Mode     | Label         | Behavior                                                    |
| -------- | ------------- | ----------------------------------------------------------- |
| `manual` | Manual / يدوي | Single number field for direct hours entry                  |
| `auto`   | Auto / تلقائي | Date range picker + hours/day → auto-calculates total hours |

#### Manual Mode Fields

| Field               | Type     | Validation  |
| ------------------- | -------- | ----------- |
| Number of Accidents | `number` | integer ≥ 0 |
| Work Hours          | `number` | ≥ 0         |

#### Auto Mode Fields

| Field            | Type     | Notes                                          |
| ---------------- | -------- | ---------------------------------------------- |
| From Date        | `date`   | —                                              |
| To Date          | `date`   | `min` = fromDate                               |
| Hours/Day        | `number` | 0.5–24, step 0.5, default 8                    |
| Edit Final Hours | `number` | Editable override of the auto-calculated value |

Auto-calculation logic (runs in `useEffect` when dates or hours/day change):

```ts
diffDays = ceil(abs(to - from) / (1000 * 60 * 60 * 24))
totalHours = diffDays × hoursPerDay
```

An info `Alert` shows the calculated hours before the editable override field.

#### Calculate Button

Disabled when `accidents` or `workHours` is empty, or while `loading`. Shows `CircularProgress size={18}` as `startIcon` during loading.

---

### Phase 2: Result Display

#### Frequency Rate Box

```
┌─────────────────────────────────────────┐
│  Frequency Rate / معدل التكرار          │
│                                         │
│  [animated counter → final value] [emoji]│
└─────────────────────────────────────────┘
```

- Background: `alpha(palette[severityColor].main, 0.1)`
- Border: `2px solid palette[severityColor].main`
- Number animates from 0 to final value over 1 second (16ms interval, linear increment)
- Hover: `scale(1.05)` on the number

#### Interpretation Alert

MUI `Alert` with `severity={severityConfig.color}` and the severity icon. Displays `result.interpretation` (EN) or `result.interpretationAr` (AR) based on locale.

Animations on the Alert itself:

- MODERATE: `pulse 2s ease-in-out infinite` (opacity 1 → 0.7)
- CRITICAL: `blink 1s ease-in-out infinite` (opacity 1 → 0.5)

#### Warnings

If `result.warnings` / `result.warningsAr` are non-empty, each warning renders as a `warning` severity `Alert`.

#### New Calculation Button

Calls `handleReset()` which clears all state (form fields, result, severity) and calls `useAccidentRate.reset()`.

---

## i18n

The component uses **hardcoded bilingual strings** (not the dictionary system). Locale is read via `useParams()`:

```ts
const { lang: locale } = useParams()
const isArabic = locale === 'ar'
```

All strings are inline ternaries:

```tsx
{
  isArabic ? 'حاسبة معدل الحوادث' : 'Accident Rate Calculator'
}
{
  isArabic ? 'عدد الحوادث' : 'Number of Accidents'
}
{
  isArabic ? 'ساعات العمل' : 'Work Hours'
}
{
  isArabic ? 'احسب' : 'Calculate'
}
{
  isArabic ? 'حساب جديد' : 'New Calculation'
}
```

> This is a deviation from the project standard (which uses `useDictionary()`). Future work: migrate strings to `en.json` / `ar.json` under a `safetyWidget` namespace.

---

## Layout Integration

**File:** `src/components/layout/vertical/NavbarContent.tsx`

```tsx
import AccidentRateWidget from '@components/safety/AccidentRateWidget'

// In the right-side icon row:
<HomeButton />
<LanguageDropdown />
<ModeDropdown />
<ShortcutsDropdown shortcuts={shortcuts} />
<AccidentRateWidget />          {/* ← here */}
<NotificationsDropdown />
<UserDropdown />
```

---

## Exports (`index.ts`)

```ts
export { default as AccidentRateWidget } from './AccidentRateWidget'
export { default as AccidentRatePopover } from './AccidentRatePopover'
export { useAccidentRate, normalizeWorkHours } from './useAccidentRate'
export { AccidentRateSeverity, SEVERITY_CONFIGS, detectSeverity } from './severity'
export type { AccidentRateRequest, AccidentRateResponse, AccidentRateResult } from './useAccidentRate'
export type { SeverityConfig } from './severity'
```

---

## UX Flow Summary

```
Page loads
  → 2s delay → welcome tooltip appears (bouncing, primary color)
  → 8s → tooltip auto-hides
  → User clicks shield icon
  → Popper opens (Fade in, bottom-end)
  → User enters accidents count
  → User selects Manual or Auto mode for work hours
  → User clicks Calculate
  → Loading spinner on button
  → API responds
  → Fade out form → Fade in result
  → Animated counter counts up to frequency rate
  → Interpretation alert (with animation if moderate/critical)
  → Optional warnings shown
  → Header icon updates color + animation
  → User clicks "New Calculation" → resets to form
  → User clicks outside → popper closes (result + severity persist in widget)
```

---

## Known Deviations from Project Standards

| Issue                                    | Standard           | Current                  | Fix                                                           |
| ---------------------------------------- | ------------------ | ------------------------ | ------------------------------------------------------------- |
| Hardcoded strings                        | `useDictionary()`  | Inline ternaries         | Migrate to `en.json`/`ar.json` under `safetyWidget` namespace |
| API URL in hook                          | `ENDPOINT_PATHS.*` | Hardcoded URL string     | Use `ENDPOINT_PATHS.accidentRate.calculate`                   |
| `normalizeWorkHours` not used in popover | Utility exported   | Popover passes raw value | Decide: remove utility or use it consistently                 |

---

## Adding a New Severity Level

1. Add value to `AccidentRateSeverity` enum in `severity.ts`
2. Add a `SeverityConfig` entry to `SEVERITY_CONFIGS`
3. Add detection pattern to `detectSeverity()`
4. Add animation keyframes to `AccidentRateWidget.tsx` and `AccidentRatePopover.tsx` if needed
