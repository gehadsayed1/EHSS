# Accident Rate Calculator - Architecture Guide

## Component Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                    Dashboard Header                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ NavbarContent                                         │  │
│  │  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐  │  │
│  │  │Home│ │Lang│ │Mode│ │Shrt│ │🛡️ │ │🔔 │ │👤 │  │  │
│  │  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘  │  │
│  │                              ▲                        │  │
│  │                              │                        │  │
│  │                    AccidentRateWidget                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                                  │
                                  │ onClick
                                  ▼
                    ┌──────────────────────────┐
                    │   Popper (Dropdown)      │
                    │  ┌────────────────────┐  │
                    │  │AccidentRatePopover │  │
                    │  │                    │  │
                    │  │  [Calculator UI]   │  │
                    │  │                    │  │
                    │  └────────────────────┘  │
                    └──────────────────────────┘
```

## Data Flow

```
User Input
    │
    ▼
AccidentRatePopover
    │
    ├─► normalizeWorkHours() ──► Normalize input format
    │
    ▼
useAccidentRate Hook
    │
    ├─► calculate() ──► API Call
    │                      │
    │                      ▼
    │                  axios POST /SSMS/api/AccidentRate/calculate
    │                      │
    │                      ▼
    │                  Backend Response
    │                      │
    ├─► detectSeverity() ◄─┘
    │       │
    │       ▼
    │   SEVERITY_CONFIGS
    │       │
    ▼       ▼
AccidentRateResult
    │
    ├─► AccidentRatePopover (Display)
    │
    └─► AccidentRateWidget (Icon Update)
```

## State Management

```
┌─────────────────────────────────────────────────────────┐
│                  useAccidentRate Hook                    │
│                                                          │
│  State:                                                  │
│  ├─ loading: boolean                                    │
│  ├─ error: string | null                                │
│  └─ result: AccidentRateResult | null                   │
│                                                          │
│  Actions:                                                │
│  ├─ calculate(data) → Promise<AccidentRateResult>       │
│  └─ reset() → void                                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
                          │
                          │ provides
                          ▼
┌─────────────────────────────────────────────────────────┐
│              AccidentRatePopover                         │
│                                                          │
│  Local State:                                            │
│  ├─ accidents: string                                   │
│  ├─ workHours: string                                   │
│  └─ displayRate: number (animated)                      │
│                                                          │
│  Effects:                                                │
│  ├─ Animate counter on result change                    │
│  └─ Notify parent of result changes                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
                          │
                          │ onResultChange
                          ▼
┌─────────────────────────────────────────────────────────┐
│              AccidentRateWidget                          │
│                                                          │
│  Local State:                                            │
│  ├─ open: boolean                                       │
│  ├─ currentSeverity: AccidentRateSeverity               │
│  └─ tooltipOpen: boolean                                │
│                                                          │
│  Renders:                                                │
│  ├─ IconButton with Badge                               │
│  ├─ Tooltip                                              │
│  └─ Popper with AccidentRatePopover                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Module Dependencies

```
AccidentRateWidget.tsx
    │
    ├─► @mui/material (IconButton, Badge, Popper, etc.)
    ├─► next/navigation (useParams)
    ├─► @core/hooks/useSettings
    ├─► @configs/i18n (Locale type)
    ├─► @configs/themeConfig
    ├─► ./AccidentRatePopover
    ├─► ./severity (SEVERITY_CONFIGS, AccidentRateSeverity)
    └─► ./useAccidentRate (AccidentRateResult type)

AccidentRatePopover.tsx
    │
    ├─► @mui/material (Paper, Typography, TextField, etc.)
    ├─► next/navigation (useParams)
    ├─► @core/hooks/useSettings
    ├─► @configs/i18n (Locale type)
    ├─► ./useAccidentRate (hook + normalizeWorkHours)
    └─► ./severity (SEVERITY_CONFIGS)

useAccidentRate.ts
    │
    ├─► react (useState, useCallback)
    ├─► @/libs/axios (axiosInstance)
    └─► ./severity (detectSeverity, AccidentRateSeverity)

severity.ts
    │
    └─► No external dependencies (pure logic)
```

## Type System

```typescript
// Core Types
interface AccidentRateRequest {
  numberOfAccidents: number
  totalWorkHours: number
}

interface AccidentRateResponse {
  frequencyRate: number
  interpretation: string
  interpretationAr: string
  formula: string
  formulaAr: string
  warnings?: string[]
  warningsAr?: string[]
}

interface AccidentRateResult extends AccidentRateResponse {
  severity: AccidentRateSeverity // ← Added by hook
}

// Severity System
enum AccidentRateSeverity {
  GOOD = 'good',
  MODERATE = 'moderate',
  CRITICAL = 'critical'
}

interface SeverityConfig {
  severity: AccidentRateSeverity
  color: 'success' | 'warning' | 'error'
  icon: string
  emoji: string
  animation: 'none' | 'pulse' | 'blink'
}
```

## Animation System

```
┌─────────────────────────────────────────────────────────┐
│                   Animation Layers                       │
│                                                          │
│  Layer 1: Header Icon                                   │
│  ├─ Pulse (Moderate)                                    │
│  │  └─ @keyframes pulse { 0%→100%: opacity 1→0.7→1 }   │
│  └─ Blink + Scale (Critical)                            │
│     ├─ @keyframes blink { 0%→100%: opacity 1→0.3→1 }   │
│     └─ @keyframes scale { 0%→100%: scale 1→1.05→1 }    │
│                                                          │
│  Layer 2: Badge                                          │
│  └─ Pulse on severity change                            │
│     └─ @keyframes badgePulse { 0%→100%: scale 1→1.3→1 }│
│                                                          │
│  Layer 3: Number Counter                                 │
│  └─ Count-up animation (JavaScript)                     │
│     └─ setInterval with easing (1000ms duration)        │
│                                                          │
│  Layer 4: Result Display                                 │
│  └─ Fade transition (MUI Fade)                          │
│     └─ 300ms ease-in-out                                │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Event Flow

```
User Interaction Flow:
═══════════════════════

1. User clicks shield icon
   │
   ├─► setOpen(true)
   ├─► setTooltipOpen(false)
   └─► Popper opens
       │
       └─► AccidentRatePopover renders

2. User enters data
   │
   ├─► setAccidents(value)
   └─► setWorkHours(value)

3. User clicks Calculate
   │
   ├─► normalizeWorkHours(workHours)
   ├─► calculate({ accidents, hours })
   │   │
   │   ├─► setLoading(true)
   │   ├─► axios.post(...)
   │   ├─► detectSeverity(response)
   │   ├─► setResult(result)
   │   └─► setLoading(false)
   │
   └─► onResultChange(result)
       │
       └─► setCurrentSeverity(result.severity)
           │
           └─► Icon updates with new color/animation

4. User clicks New Calculation
   │
   ├─► setAccidents('')
   ├─► setWorkHours('')
   ├─► setDisplayRate(0)
   └─► reset()
       │
       └─► setResult(null)
           │
           └─► onResultChange(null)
               │
               └─► setCurrentSeverity(GOOD)

5. User clicks outside
   │
   └─► handleClose()
       │
       └─► setOpen(false)
```

## API Integration Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend Layer                        │
│                                                          │
│  useAccidentRate Hook                                   │
│  └─► calculate(data)                                    │
│      └─► axiosInstance.post(...)                        │
│          │                                               │
└──────────┼───────────────────────────────────────────────┘
           │
           │ HTTP POST
           │ Authorization: Bearer {token}
           │ Content-Type: application/json
           │
┌──────────▼───────────────────────────────────────────────┐
│                   Axios Interceptor                      │
│                                                          │
│  ├─► Add auth token from session                        │
│  ├─► Set headers                                         │
│  └─► Handle errors                                       │
│                                                          │
└──────────┬───────────────────────────────────────────────┘
           │
           │ POST /SSMS/api/AccidentRate/calculate
           │ { numberOfAccidents, totalWorkHours }
           │
┌──────────▼───────────────────────────────────────────────┐
│                    Backend API                           │
│                                                          │
│  ├─► Validate input                                      │
│  ├─► Calculate frequency rate                            │
│  ├─► Determine interpretation                            │
│  ├─► Generate warnings (if any)                          │
│  └─► Return response                                     │
│                                                          │
└──────────┬───────────────────────────────────────────────┘
           │
           │ Response: AccidentRateResponse
           │
┌──────────▼───────────────────────────────────────────────┐
│                    Frontend Layer                        │
│                                                          │
│  useAccidentRate Hook                                   │
│  ├─► detectSeverity(response)                           │
│  ├─► setResult({ ...response, severity })               │
│  └─► Return result                                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Severity Detection Flow

```
API Response
    │
    ├─ interpretation: "This is a critical safety issue"
    └─ interpretationAr: "هذه مشكلة سلامة خطيرة"
        │
        ▼
detectSeverity(interpretation, interpretationAr)
        │
        ├─► Combine both strings
        ├─► Convert to lowercase
        └─► Pattern matching
            │
            ├─► Contains "critical" or "خطير" or "high" or "عالي"
            │   └─► Return CRITICAL
            │
            ├─► Contains "moderate" or "متوسط" or "medium" or "وسط"
            │   └─► Return MODERATE
            │
            └─► Default
                └─► Return GOOD
```

## Responsive Behavior

```
Desktop (≥1024px)
┌─────────────────────────────────────────────────────────┐
│  Header: Full width                                      │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐     │
│  │Home│ │Lang│ │Mode│ │Shrt│ │🛡️ │ │🔔 │ │👤 │     │
│  └────┘ └────┘ └────┘ └────┘ └────┘ └────┘ └────┘     │
│                              │                           │
│                              ▼                           │
│                    ┌──────────────────┐                 │
│                    │  Popover (400px) │                 │
│                    │  ┌────────────┐  │                 │
│                    │  │Calculator  │  │                 │
│                    │  └────────────┘  │                 │
│                    └──────────────────┘                 │
└─────────────────────────────────────────────────────────┘

Mobile (<768px)
┌───────────────────────────────┐
│  Header: Compact              │
│  ┌──┐ ┌──┐ ┌──┐ ┌──┐ ┌──┐   │
│  │🏠│ │🌐│ │🛡️│ │🔔│ │👤│   │
│  └──┘ └──┘ └──┘ └──┘ └──┘   │
│           │                   │
│           ▼                   │
│  ┌─────────────────────────┐ │
│  │ Popover (Full Width)    │ │
│  │ ┌─────────────────────┐ │ │
│  │ │   Calculator        │ │ │
│  │ └─────────────────────┘ │ │
│  └─────────────────────────┘ │
└───────────────────────────────┘
```

## Performance Optimization

```
┌─────────────────────────────────────────────────────────┐
│                  Optimization Strategy                   │
│                                                          │
│  1. Component Memoization                                │
│     └─► React.memo on pure components                   │
│                                                          │
│  2. Callback Memoization                                 │
│     └─► useCallback for event handlers                  │
│                                                          │
│  3. State Optimization                                   │
│     └─► Minimal state updates                           │
│                                                          │
│  4. Animation Performance                                │
│     ├─► CSS animations (GPU accelerated)                │
│     └─► requestAnimationFrame for counter               │
│                                                          │
│  5. Bundle Optimization                                  │
│     ├─► Tree-shakeable exports                          │
│     └─► No heavy dependencies                           │
│                                                          │
│  6. Lazy Loading                                         │
│     └─► Popover content only when opened                │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Error Handling Strategy

```
┌─────────────────────────────────────────────────────────┐
│                    Error Boundaries                      │
│                                                          │
│  Level 1: Input Validation                               │
│  ├─► Empty fields → Disable button                      │
│  ├─► Invalid numbers → Show error                       │
│  └─► Out of range → Show warning                        │
│                                                          │
│  Level 2: API Errors                                     │
│  ├─► Network error → Show error message                 │
│  ├─► 401 Unauthorized → Redirect to login               │
│  ├─► 403 Forbidden → Show permission error              │
│  ├─► 500 Server error → Show retry option               │
│  └─► Timeout → Show timeout message                     │
│                                                          │
│  Level 3: Runtime Errors                                 │
│  ├─► Parsing error → Fallback to default                │
│  ├─► Animation error → Skip animation                   │
│  └─► Render error → Show error boundary                 │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Testing Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Testing Layers                        │
│                                                          │
│  Unit Tests                                              │
│  ├─► normalizeWorkHours()                               │
│  ├─► detectSeverity()                                   │
│  └─► SEVERITY_CONFIGS                                   │
│                                                          │
│  Hook Tests                                              │
│  ├─► useAccidentRate - calculate()                      │
│  ├─► useAccidentRate - reset()                          │
│  └─► useAccidentRate - error handling                   │
│                                                          │
│  Component Tests                                         │
│  ├─► AccidentRateWidget - render                        │
│  ├─► AccidentRateWidget - open/close                    │
│  ├─► AccidentRatePopover - form submission              │
│  └─► AccidentRatePopover - result display               │
│                                                          │
│  Integration Tests                                       │
│  ├─► Full user flow                                     │
│  ├─► API integration                                    │
│  └─► Severity detection                                 │
│                                                          │
│  E2E Tests                                               │
│  ├─► Complete calculation flow                          │
│  ├─► Multiple calculations                              │
│  └─► Error scenarios                                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Security Layers                        │
│                                                          │
│  1. Authentication                                       │
│     └─► JWT token via axios interceptor                 │
│                                                          │
│  2. Input Validation                                     │
│     ├─► Client-side validation                          │
│     └─► Type checking (TypeScript)                      │
│                                                          │
│  3. XSS Protection                                       │
│     └─► React automatic escaping                        │
│                                                          │
│  4. CSRF Protection                                      │
│     └─► Auth token in headers                           │
│                                                          │
│  5. Data Privacy                                         │
│     ├─► No sensitive data in localStorage               │
│     └─► No logging of sensitive info                    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

This architecture is designed for:

- **Scalability**: Easy to extend with new features
- **Maintainability**: Clear separation of concerns
- **Performance**: Optimized for speed and efficiency
- **Reliability**: Robust error handling
- **Security**: Multiple layers of protection
