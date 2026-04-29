# UI Design System — Risk Management Module

> Reference implementation: `src/views/smss/module6/list/AddRiskModal.tsx`  
> and `src/views/smss/module6/list/RiskTable.tsx`

---

## 1. Border Radius Rules

| Element                            | Border Radius     |
| ---------------------------------- | ----------------- |
| All inputs, selects, autocompletes | `14px`            |
| Cards, boxes, modal containers     | `14px`            |
| Accordions                         | `14px !important` |
| Buttons (all)                      | `6px`             |

No exceptions.

---

## 2. Field Style (`fieldSx`)

Apply to every `TextField`, `Select`, and `Autocomplete`:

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

> **Select fields:** Apply `fieldSx` directly on `<Select>`, NOT on `<FormControl>`.

---

## 3. Status / Enum Dropdowns

Always use `<Autocomplete>` for status and enum dropdowns — not `<Select>`. This gives rich option rendering with icons and descriptions.

```tsx
const STATUS_META: Record<string, { icon: string; color: string; descKey: string }> = {
  '0': { icon: 'ri-checkbox-blank-circle-line', color: 'success', descKey: 'statusOpenDesc' },
  '1': { icon: 'ri-loader-4-line', color: 'info', descKey: 'statusInProgressDesc' },
  '2': { icon: 'ri-eye-line', color: 'warning', descKey: 'statusMonitoredDesc' },
  '3': { icon: 'ri-lock-line', color: 'error', descKey: 'statusClosedDesc' }
}

// renderOption: 32×32 colored badge + body1 label + body2 description
```

---

## 4. Section Header Component

Used inside wizard steps to separate logical groups of fields:

```tsx
const SectionHeader = ({ icon, color, title, subtitle }: SectionHeaderProps) => (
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

---

## 5. Step Heading (Wizard)

Required at the top of every wizard step:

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

---

## 6. Modal Container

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

---

## 7. Modal Header

- Full width, `flexShrink: 0`
- `::before` — 5px gradient left accent bar
- `::after` — decorative radial glow top-right
- 52×52 icon badge (`borderRadius: '14px'`, gradient fill)
- Gradient text title + small status Chip
- Close button: `borderRadius: '14px'`, 90° rotation on hover + red tint
- Color: `primary` for Add, `warning` for Edit

---

## 8. Stepper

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

---

## 9. Buttons

```tsx
// Primary action
<Button
  variant='contained'
  sx={{
    background: 'linear-gradient(135deg, primary.main, primary.dark)',
    boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
    borderRadius: '6px',
    textTransform: 'none',
    fontWeight: 700,
  }}
>

// Cancel / secondary
<Button variant='outlined' sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}>

// Loading state
<Button startIcon={saving ? <CircularProgress size={16} /> : undefined} disabled={saving}>
```

---

## 10. Typography Scale

| Element                   | Variant   | fontWeight      |
| ------------------------- | --------- | --------------- |
| Step heading              | `h5`      | 700             |
| Section header title      | `h6`      | 700             |
| Section header subtitle   | `body2`   | 400             |
| Dropdown option primary   | `body1`   | 500             |
| Dropdown option secondary | `body2`   | 400             |
| Table column header       | `caption` | 700 (uppercase) |
| Table cell primary        | `body2`   | 600             |
| Table cell secondary      | `caption` | 400             |

---

## 11. RTL Support

All directional icons and layout must respect the active text direction:

```tsx
import { useTheme } from '@mui/material/styles'

const theme = useTheme()
const isRtl = theme.direction === 'rtl'

// Back button arrow: points right in RTL
const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'

// Next button arrow: points left in RTL
const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'
```

For flex layouts, use `flexDirection: isRtl ? 'row-reverse' : 'row'` where needed.

---

## 12. Table Scrollbar Style

```tsx
'&::-webkit-scrollbar': { height: 6 },
'&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
'&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
'&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
scrollbarWidth: 'thin',
scrollbarColor: 'var(--mui-palette-divider) transparent'
```

---

## 13. Risk Score Display

Risk score is calculated as: `score = (likelihood + 1) × (severity + 1)` — range 1–36.

| Score | Level     | Color     |
| ----- | --------- | --------- |
| 1–4   | Low       | `success` |
| 5–12  | Medium    | `warning` |
| 13–24 | High      | `error`   |
| 25–36 | Very High | `#FF4560` |

Pure calculation lives in `src/utils/riskCalculation.ts`.

---

## 14. Hazard Icon Display

Hazard icons are images stored at `/images/` paths. Display with a fallback:

```tsx
{
  risk.hazardIconUrl ? (
    <Box
      component='img'
      src={risk.hazardIconUrl}
      alt={risk.hazardIcon}
      sx={{ width: 36, height: 36, objectFit: 'contain' }}
    />
  ) : (
    <i className='ri-alert-line' style={{ fontSize: 24, color: 'warning.main' }} />
  )
}
```
