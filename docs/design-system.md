# EHSS Design System — UI Standard

> This document defines the **single allowed design standard** for all dashboard and statistics screens.  
> Every new screen MUST follow these specifications exactly.

---

## 1. Color Palette

All colors are fixed hex values. Do **not** use MUI theme CSS variables (`var(--mui-palette-*)`) for accent colors — use the palette below directly.

| Role            | Hex                   | Usage                                    |
| --------------- | --------------------- | ---------------------------------------- |
| Risk / Danger   | `#FF4560`             | Risks, incidents, errors, expired items  |
| Warning / Amber | `#FEB019`             | Warnings, pending, in-progress, expiring |
| Success / Green | `#00E396`             | Closed, completed, verified, healthy     |
| Info / Blue     | `#008FFB`             | Tasks, permits, info metrics             |
| Purple          | `#775DD0`             | Investigations, observations, reports    |
| Teal            | `#00B8A9`             | Equipment, operations, environmental     |
| Training Green  | `#00E396` + `#34D399` | Training module                          |
| Primary Purple  | `#8C57FF` + `#A379FF` | Programs, primary actions                |
| First Aid Red   | `#FF6B6B` + `#FF9999` | First aid module                         |
| Audit Gray      | `#6B7280` + `#9CA3AF` | Audit logs, neutral                      |

### Gradient Formula

Every accent color has a gradient: `linear-gradient(135deg, {color}, {lighterVariant})`

```
#FF4560 → linear-gradient(135deg,#FF4560,#FF7B8A)
#FEB019 → linear-gradient(135deg,#FEB019,#FFD166)
#00E396 → linear-gradient(135deg,#00E396,#34D399)
#008FFB → linear-gradient(135deg,#008FFB,#4DB8FF)
#775DD0 → linear-gradient(135deg,#775DD0,#A78BFA)
#00B8A9 → linear-gradient(135deg,#00B8A9,#2DD4BF)
#8C57FF → linear-gradient(135deg,#8C57FF,#A379FF)
```

---

## 2. Card Anatomy

Every card follows this exact structure:

```
┌─────────────────────────────────────┐
│ ████ 4px gradient top bar           │  ← height: 4, background: gradient
├─────────────────────────────────────┤
│  [Avatar]  Title          [Chip]    │  ← Avatar 50×50, borderRadius 14px
│            Subtitle                 │
├─────────────────────────────────────┤
│  ┌───────────────────────────────┐  │
│  │  BIG NUMBER    main label     │  │  ← tinted accent box
│  └───────────────────────────────┘  │
│  label ........................ val  │  ← StatRow (borderBottom divider)
│  label ........................ val  │
│  label ▓▓▓▓▓▓▓░░░░ val (pct%)      │  ← PBar (LinearProgress)
│  [      Open Dashboard →      ]     │  ← outlined Button (ModuleCard only)
└─────────────────────────────────────┘
  ↑ watermark icon bottom-right, opacity 0.05
```

### Card MUI Props

```tsx
<Card
  elevation={0}
  sx={{
    border: '1px solid',
    borderColor: 'divider',
    position: 'relative',
    overflow: 'hidden',
    transition: 'transform 0.2s, box-shadow 0.2s',
    '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${color}1A` }
  }}
>
```

---

## 3. Gradient Top Bar

```tsx
<Box sx={{ height: 4, background: gradient }} />
```

Always the **first child** inside `<Card>`, before `<CardContent>`.

---

## 4. Avatar (Icon)

```tsx
<Avatar
  sx={{
    width: 50,
    height: 50,
    borderRadius: '14px',
    background: gradient,
    boxShadow: `0 8px 20px ${color}35`,
    flexShrink: 0
  }}
>
  <i className={icon} style={{ fontSize: 24, color: '#fff' }} />
</Avatar>
```

- KPI strip cards: `width: 48, height: 48, borderRadius: '12px'`, icon `fontSize: 22`
- Stat mini-cards: `width: 46, height: 46, borderRadius: '12px'`, icon `fontSize: 22`

---

## 5. Main Value Box (Accent Tint)

```tsx
<Box
  sx={{
    mb: 2.5,
    p: 2,
    borderRadius: 2,
    background: `linear-gradient(135deg, ${color}0D, ${color}05)`,
    border: '1px solid',
    borderColor: `${color}20`,
    display: 'flex',
    alignItems: 'center',
    gap: 2
  }}
>
  <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>
    {mainValue}
  </Typography>
  <Typography variant='body2' color='text.secondary' fontWeight={500}>
    {mainLabel}
  </Typography>
</Box>
```

---

## 6. Stat Row

```tsx
<Box
  sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    py: 0.5,
    borderBottom: '1px solid',
    borderColor: 'divider'
  }}
>
  <Typography variant='caption' color='text.secondary'>
    {label}
  </Typography>
  <Typography variant='caption' fontWeight={700} color={color ?? 'text.primary'}>
    {value}
  </Typography>
</Box>
```

---

## 7. Progress Bar (PBar)

```tsx
<Box sx={{ mb: 1.5 }}>
  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography variant='caption' fontWeight={700} color={color}>
      {value}{' '}
      <Typography component='span' variant='caption' color='text.disabled'>
        ({pct}%)
      </Typography>
    </Typography>
  </Box>
  <LinearProgress
    variant='determinate'
    value={pct}
    sx={{
      height: 6,
      borderRadius: 3,
      bgcolor: 'action.hover',
      '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
    }}
  />
</Box>
```

---

## 8. Status Chip

```tsx
<Chip
  label={statusLabel}
  size='small'
  sx={{
    bgcolor: `${stColor}18`,
    color: stColor,
    fontWeight: 700,
    fontSize: '0.68rem',
    height: 22,
    flexShrink: 0
  }}
/>
```

Status color map:

- `healthy` → `#00E396`
- `warning` → `#FEB019`
- `critical` → `#FF4560`

---

## 9. Open Dashboard Button

```tsx
<Button
  fullWidth
  variant='outlined'
  size='small'
  component='a'
  href={href}
  endIcon={<i className='ri-arrow-right-line' style={{ fontSize: 13 }} />}
  sx={{
    borderColor: `${color}35`,
    color,
    fontWeight: 700,
    borderRadius: 2,
    fontSize: '0.78rem',
    '&:hover': { borderColor: color, bgcolor: `${color}08` }
  }}
>
  {openDashboardLabel}
</Button>
```

---

## 10. Watermark Icon

```tsx
<Box sx={{ position: 'absolute', top: -8, right: -8, opacity: 0.05, pointerEvents: 'none' }}>
  <i className={icon} style={{ fontSize: 110, color }} />
</Box>
```

For smaller cards (KPI strip): `bottom: -10, right: -10, fontSize: 72–80`.

---

## 11. Hero Banner

Every dashboard page starts with a full-width hero banner:

```tsx
<Box
  sx={{
    p: { xs: 3, md: 5 },
    borderRadius: 3,
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, var(--mui-palette-primary-main) 0%, var(--mui-palette-primary-dark) 100%)'
  }}
>
  {/* decorative circles */}
  <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.07, pointerEvents: 'none' }}>
    <i className={moduleIcon} style={{ fontSize: 180, color: '#fff' }} />
  </Box>
  <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
    {/* glass avatar */}
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: 3,
        background: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <i className={moduleIcon} style={{ fontSize: 32, color: '#fff' }} />
    </Box>
    <Box>
      <Typography variant='overline' sx={{ color: 'rgba(255,255,255,0.65)', letterSpacing: 3, fontSize: '0.7rem' }}>
        {overline}
      </Typography>
      <Typography variant='h3' fontWeight={800} sx={{ color: '#fff', lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
</Box>
```

---

## 12. Section Header

Used to separate logical groups of cards within a page:

```tsx
<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
  <Box
    sx={{
      width: 46,
      height: 46,
      borderRadius: 2,
      flexShrink: 0,
      background: `linear-gradient(135deg, ${color}, ${color}BB)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: `0 6px 18px ${color}35`
    }}
  >
    <i className={icon} style={{ fontSize: 22, color: '#fff' }} />
  </Box>
  <Box sx={{ flex: 1 }}>
    <Typography variant='h5' fontWeight={800} color={color}>
      {title}
    </Typography>
    <Typography variant='caption' color='text.secondary'>
      {subtitle}
    </Typography>
  </Box>
  <Divider sx={{ flex: 1, borderColor: `${color}20` }} />
</Box>
```

---

## 13. Alert Banner

Shown when there are actionable items (overdue tasks, expired items, etc.):

```tsx
<Box
  sx={{
    p: 2,
    borderRadius: 2,
    border: '1px solid',
    borderColor: '#FF456030',
    bgcolor: '#FF45600A',
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap'
  }}
>
  <i className='ri-alarm-warning-line' style={{ fontSize: 20, color: '#FF4560' }} />
  <Typography variant='body2' fontWeight={700} color='#FF4560'>
    Action Required
  </Typography>
  <Divider orientation='vertical' flexItem />
  <Chip
    label={`${count} Overdue Tasks`}
    size='small'
    sx={{ bgcolor: '#FF456018', color: '#FF4560', fontWeight: 700, height: 24 }}
  />
</Box>
```

---

## 14. Grid Layout

| Context              | Spacing                  | Column sizes              |
| -------------------- | ------------------------ | ------------------------- |
| KPI strip (6 items)  | `spacing={3}`            | `xs:12, sm:6, md:4, lg:2` |
| Module cards (3-col) | `spacing={3}`            | `xs:12, sm:6, lg:4`       |
| Charts (2-col)       | `spacing={3}`            | `xs:12, md:6`             |
| Stat mini-cards      | `spacing={3}`            | `xs:12, sm:6, md:4, lg:2` |
| Page sections        | `gap: 5` on parent `Box` | —                         |

---

## 15. Typography Scale

| Element         | Variant     | fontWeight |
| --------------- | ----------- | ---------- |
| Main KPI number | `h3`        | 900        |
| Card title      | `subtitle1` | 700        |
| Section title   | `h5`        | 800        |
| Stat row label  | `caption`   | 400        |
| Stat row value  | `caption`   | 700        |
| Progress label  | `caption`   | 400 / 700  |
| Hero title      | `h3`        | 800        |
| Hero overline   | `overline`  | 400        |

---

## 16. Icon Library

All icons use **Remix Icon** (`ri-*` classes). Usage:

```tsx
<i className='ri-shield-line' style={{ fontSize: 24, color: '#fff' }} />
```

Common module icons:
| Module | Icon |
|---|---|
| Risk | `ri-shield-line` |
| Incidents | `ri-first-aid-kit-line` |
| Tasks | `ri-task-line` |
| Observations | `ri-eye-line` |
| Training | `ri-book-open-line` |
| Documents | `ri-file-text-line` |
| Equipment | `ri-tools-line` |
| Environmental | `ri-leaf-line` |
| Confined Space | `ri-file-shield-2-line` |
| Evacuation | `ri-run-line` |
| First Aid | `ri-first-aid-kit-line` |
| Reports | `ri-file-chart-line` |
| Audit Logs | `ri-file-list-3-line` |

---

## 17. Key Files Reference

| File                                                         | Purpose                                          |
| ------------------------------------------------------------ | ------------------------------------------------ |
| `src/views/landing/LandingDashboardView.tsx`                 | Master reference — all design patterns live here |
| `src/components/card-statistics/Vertical.tsx`                | Stat card with trend                             |
| `src/components/dashboard/CompanyProfileCompletionChart.tsx` | Radial-style completion card                     |
| `src/components/dashboard/LicensesChart.tsx`                 | Two-item breakdown card                          |
| `src/components/layout/shared/DonutChart.tsx`                | Generic multi-item breakdown card                |
| `src/server/queries/dashboardStatisticsQueries.ts`           | All statistics SSR queries                       |
| `src/data/dictionaries/en.json` + `ar.json`                  | All translation keys                             |

---

## 18. Rules

- ❌ No ApexCharts / ReactApexChart — use `LinearProgress` + stat rows
- ❌ No hardcoded fake data — always wire real API data
- ❌ No `var(--mui-palette-*)` for accent colors — use hex values from palette
- ❌ No `Card elevation > 0` — always `elevation={0}` with manual border
- ✅ Every card has a gradient top bar
- ✅ Every card has a watermark icon (opacity 0.05)
- ✅ Every card has hover lift (`translateY(-4px)`) + colored shadow
- ✅ All text uses `useDictionary()` — no hardcoded English strings
- ✅ All pages start with a Hero Banner
- ✅ Logical groups separated by `SectionHeader`
