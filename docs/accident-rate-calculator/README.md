# Accident Rate Calculator Widget

A sophisticated, production-ready micro-widget for calculating and displaying accident rates with intelligent visual feedback and behavioral nudging.

## 🎯 Overview

The Accident Rate Calculator is a header-integrated widget that acts as both a calculator and a live safety indicator. It provides instant visual feedback based on accident rate severity and supports both English and Arabic (RTL).

## 📁 Architecture

```
src/components/safety/
├── AccidentRateWidget.tsx      # Main header icon component
├── AccidentRatePopover.tsx     # Dropdown calculator UI
├── useAccidentRate.ts          # API logic & state management
├── severity.ts                 # Severity system & detection
├── index.ts                    # Public exports
└── README.md                   # This file
```

## 🚀 Features

### Core Functionality

- ✅ Quick accident rate calculation via API
- ✅ Live safety status indicator
- ✅ Intelligent severity detection (Good/Moderate/Critical)
- ✅ Animated visual feedback
- ✅ Bilingual support (EN/AR with RTL)
- ✅ Flexible work hours input (9, 9m, 9,000,000)
- ✅ Animated number counting
- ✅ Warning system support

### UX Design

- ✅ Zero-friction access (1-click)
- ✅ Minimal input effort
- ✅ Immediate visual feedback
- ✅ Non-intrusive but noticeable when critical
- ✅ Smooth animations and transitions
- ✅ Responsive design

### Visual Feedback System

#### Good Status (Green)

- Icon: `ri-shield-check-line`
- Color: Success green
- Animation: None
- Emoji: 🙂

#### Moderate Status (Orange)

- Icon: `ri-alert-line`
- Color: Warning orange
- Animation: Soft pulse
- Emoji: 😐

#### Critical Status (Red)

- Icon: `ri-error-warning-line`
- Color: Error red
- Animation: Blinking + scale
- Emoji: 😨

## 📦 Installation

The widget is already integrated into the navbar. No additional installation required.

## 🔧 Usage

### Basic Integration

The widget is automatically included in the vertical navbar:

```tsx
// src/components/layout/vertical/NavbarContent.tsx
import AccidentRateWidget from '@components/safety/AccidentRateWidget'

;<div className='flex items-center'>
  <HomeButton />
  <LanguageDropdown />
  <ModeDropdown />
  <ShortcutsDropdown shortcuts={shortcuts} />
  <AccidentRateWidget /> {/* ← Widget here */}
  <NotificationsDropdown />
  <UserDropdown />
</div>
```

### Using the Hook Directly

```tsx
import { useAccidentRate, normalizeWorkHours } from '@components/safety'

function MyComponent() {
  const { loading, error, result, calculate, reset } = useAccidentRate()

  const handleCalculate = async () => {
    const normalizedHours = normalizeWorkHours('9m') // 9,000,000

    const result = await calculate({
      numberOfAccidents: 5,
      totalWorkHours: normalizedHours
    })

    console.log(result.severity) // 'good' | 'moderate' | 'critical'
    console.log(result.frequencyRate) // 0.56
  }
}
```

### Custom Severity Detection

```tsx
import { detectSeverity, AccidentRateSeverity } from '@components/safety'

const severity = detectSeverity('This is a critical safety issue', 'هذه مشكلة سلامة خطيرة')

console.log(severity) // AccidentRateSeverity.CRITICAL
```

## 🎨 Customization

### Changing Severity Thresholds

Edit `src/components/safety/severity.ts`:

```typescript
export const detectSeverity = (interpretation?: string, interpretationAr?: string): AccidentRateSeverity => {
  const text = `${interpretation || ''} ${interpretationAr || ''}`.toLowerCase()

  // Add your custom patterns here
  if (text.includes('your-critical-keyword')) {
    return AccidentRateSeverity.CRITICAL
  }

  // ... rest of logic
}
```

### Customizing Animations

Edit animation keyframes in `AccidentRateWidget.tsx`:

```typescript
sx={{
  animation: 'yourCustomAnimation 2s ease-in-out infinite',
  '@keyframes yourCustomAnimation': {
    '0%, 100%': { /* start/end state */ },
    '50%': { /* middle state */ }
  }
}}
```

## 🌐 API Integration

### Endpoint

```
POST /SSMS/api/AccidentRate/calculate
```

### Request

```json
{
  "numberOfAccidents": 5,
  "totalWorkHours": 9000000
}
```

### Response

```json
{
  "frequencyRate": 0.56,
  "interpretation": "Good safety performance",
  "interpretationAr": "أداء سلامة جيد",
  "formula": "(Accidents / Work Hours) × 1,000,000",
  "formulaAr": "(الحوادث / ساعات العمل) × 1,000,000",
  "warnings": ["Optional warning message"],
  "warningsAr": ["رسالة تحذير اختيارية"]
}
```

## 🔢 Work Hours Input Formats

The widget supports multiple input formats:

| Input       | Normalized Value |
| ----------- | ---------------- |
| `9`         | 9                |
| `9m`        | 9,000,000        |
| `9M`        | 9,000,000        |
| `9,000,000` | 9,000,000        |
| `9000000`   | 9,000,000        |

## 🎭 Severity Detection Logic

The system automatically detects severity from API response:

### Critical Triggers

- English: "critical", "high"
- Arabic: "خطير", "عالي"

### Moderate Triggers

- English: "moderate", "medium"
- Arabic: "متوسط", "وسط"

### Good (Default)

- English: "good", "low"
- Arabic: "جيد", "منخفض"

## 🧪 Testing

### Manual Testing Checklist

- [ ] Widget appears in header
- [ ] Icon changes color based on severity
- [ ] Popover opens on click
- [ ] Input validation works
- [ ] Work hours normalization works (9m → 9,000,000)
- [ ] API call succeeds
- [ ] Number animation plays
- [ ] Severity detection works
- [ ] Warnings display correctly
- [ ] Reset button works
- [ ] RTL layout works in Arabic
- [ ] Responsive on mobile
- [ ] Animations perform smoothly
- [ ] Dark mode compatibility

### Test Scenarios

#### Scenario 1: Good Status

```
Accidents: 1
Work Hours: 9m
Expected: Green icon, no animation
```

#### Scenario 2: Moderate Status

```
Accidents: 10
Work Hours: 9m
Expected: Orange icon, pulse animation
```

#### Scenario 3: Critical Status

```
Accidents: 50
Work Hours: 9m
Expected: Red icon, blink + scale animation
```

## 🐛 Troubleshooting

### Widget not appearing

- Check that `AccidentRateWidget` is imported in `NavbarContent.tsx`
- Verify authentication token is present

### API errors

- Check network tab for request/response
- Verify endpoint URL in `endpointPaths.ts`
- Ensure user has proper permissions

### Animations not working

- Check browser compatibility (CSS animations)
- Verify theme mode (light/dark) is set correctly

### RTL issues

- Verify `locale` param is 'ar'
- Check MUI theme RTL configuration

## 📝 Best Practices

1. **Performance**: Widget uses React.memo internally for optimal re-renders
2. **Accessibility**: All interactive elements have proper ARIA labels
3. **Error Handling**: All API errors are caught and displayed to user
4. **Type Safety**: Full TypeScript coverage with strict types
5. **Responsive**: Mobile-first design with breakpoint handling

## 🔮 Future Enhancements

Potential improvements:

- [ ] Historical data tracking
- [ ] Trend visualization
- [ ] Comparison with industry benchmarks
- [ ] Export calculation results
- [ ] Keyboard shortcuts
- [ ] Sound notifications for critical status
- [ ] Integration with dashboard widgets
- [ ] Batch calculations

## 📄 License

Part of the EHSS Safety Management System.

## 👥 Support

For issues or questions, contact the development team.
