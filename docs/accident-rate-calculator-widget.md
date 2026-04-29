# Accident Rate Calculator Widget - Documentation

## Overview

The Accident Rate Calculator Widget is a sophisticated, header-integrated micro-component that provides quick accident rate calculations with intelligent visual feedback. It acts as both a calculator and a live safety indicator, enhancing user awareness through visual cues and subtle behavioral nudging.

## Key Features

### 🎯 Smart Safety Assistant

- Acts as a status indicator in the header
- Provides instant visual feedback based on severity
- Attracts attention when safety metrics are concerning

### 🚀 Zero Friction UX

- One-click access from header
- Minimal input required
- Immediate results with animated feedback

### 🌍 Bilingual Support

- Full English and Arabic support
- RTL layout compatibility
- Localized messages and formulas

### 🎨 Visual Feedback System

- **Good (Green)**: Calm UI, no animation
- **Moderate (Orange)**: Pulse animation, warning tone
- **Critical (Red)**: Blinking animation, alert tone

## Architecture

### Component Structure

```
AccidentRateWidget (Header Icon)
    ↓
AccidentRatePopover (Dropdown Panel)
    ↓
useAccidentRate (API Hook)
    ↓
Severity Detection System
```

### File Organization

```
src/components/safety/
├── AccidentRateWidget.tsx      # Header icon with badge
├── AccidentRatePopover.tsx     # Calculator UI panel
├── useAccidentRate.ts          # API integration hook
├── severity.ts                 # Severity detection logic
├── index.ts                    # Public exports
└── README.md                   # Technical documentation
```

## User Flow

### 1. Initial State

- Widget appears as a shield icon in the header
- Green color indicates good status (default)
- No badge or animation

### 2. Opening Calculator

- User clicks the shield icon
- Popover opens below the icon
- Shows calculator form with two inputs

### 3. Input Phase

- **Field 1**: Number of Accidents (integer)
- **Field 2**: Work Hours in Millions (flexible format)
  - Accepts: `9`, `9m`, `9,000,000`
  - Automatically normalizes to actual value

### 4. Calculation

- User clicks "Calculate" button
- Loading state shows spinner
- API call to `/SSMS/api/AccidentRate/calculate`

### 5. Result Display

- Animated number counting to final rate
- Color-coded result box
- Severity interpretation message
- Formula display
- Optional warnings
- Emoji indicator

### 6. Status Update

- Header icon updates to match severity
- Badge appears for moderate/critical
- Animation starts based on severity

## Visual States

### Good Status

```
Icon: 🛡️ (Shield with check)
Color: Green
Badge: Hidden
Animation: None
Message: "Good safety performance"
```

### Moderate Status

```
Icon: ⚠️ (Alert)
Color: Orange
Badge: Visible (orange dot)
Animation: Soft pulse (2s cycle)
Message: "Moderate safety concern"
```

### Critical Status

```
Icon: ⚠️ (Error warning)
Color: Red
Badge: Visible (red dot)
Animation: Blink + scale (1s cycle)
Message: "Critical safety issue"
```

## Input Handling

### Work Hours Normalization

The widget intelligently handles various input formats:

| User Input  | Normalized Value | Description        |
| ----------- | ---------------- | ------------------ |
| `9`         | 9                | Direct number      |
| `9m`        | 9,000,000        | Millions shorthand |
| `9M`        | 9,000,000        | Case insensitive   |
| `9,000,000` | 9,000,000        | Formatted number   |
| `9000000`   | 9,000,000        | Raw number         |

### Validation Rules

- **Accidents**: Must be a positive integer
- **Work Hours**: Must be a positive number
- Both fields required before calculation
- Invalid inputs show error messages

## API Integration

### Endpoint

```
POST /SSMS/api/AccidentRate/calculate
```

### Request Format

```json
{
  "numberOfAccidents": 5,
  "totalWorkHours": 9000000
}
```

### Response Format

```json
{
  "frequencyRate": 0.56,
  "interpretation": "Good safety performance",
  "interpretationAr": "أداء سلامة جيد",
  "formula": "(5 / 9,000,000) × 1,000,000 = 0.56",
  "formulaAr": "(5 / 9,000,000) × 1,000,000 = 0.56",
  "warnings": ["Sample size may be too small"],
  "warningsAr": ["قد يكون حجم العينة صغيرًا جدًا"]
}
```

## Severity Detection

The system automatically detects severity from the API response interpretation fields:

### Detection Logic

```typescript
// Critical patterns
if (text includes "critical" or "خطير" or "high" or "عالي") {
  return CRITICAL
}

// Moderate patterns
if (text includes "moderate" or "متوسط" or "medium" or "وسط") {
  return MODERATE
}

// Default to good
return GOOD
```

### Customization

To adjust severity thresholds, edit `src/components/safety/severity.ts`:

```typescript
export const detectSeverity = (interpretation?: string, interpretationAr?: string): AccidentRateSeverity => {
  const text = `${interpretation || ''} ${interpretationAr || ''}`.toLowerCase()

  // Add custom patterns
  if (text.includes('your-keyword')) {
    return AccidentRateSeverity.CRITICAL
  }

  // ... existing logic
}
```

## Animations

### Header Icon Animations

#### Pulse (Moderate)

```css
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
```

#### Blink + Scale (Critical)

```css
@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

@keyframes scale {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}
```

### Number Counter Animation

The frequency rate animates from 0 to the final value over 1 second using a smooth easing function.

## Responsive Design

### Desktop (≥1024px)

- Popover width: 400px
- Full feature set
- Hover effects enabled

### Tablet (768px - 1023px)

- Popover width: 400px
- Touch-optimized interactions

### Mobile (<768px)

- Popover width: 100% (full screen)
- Larger touch targets
- Simplified animations

## Accessibility

### Keyboard Navigation

- Tab to focus icon button
- Enter/Space to open popover
- Tab through form fields
- Escape to close popover

### Screen Readers

- Proper ARIA labels on all interactive elements
- Status announcements for calculation results
- Error messages are announced

### Color Contrast

- All text meets WCAG AA standards
- Icons have sufficient contrast
- Focus indicators are visible

## Localization

### English (EN)

```typescript
{
  title: "Accident Rate Calculator",
  accidents: "Number of Accidents",
  workHours: "Work Hours (Millions)",
  calculate: "Calculate",
  calculating: "Calculating...",
  newCalculation: "New Calculation",
  frequencyRate: "Frequency Rate",
  formula: "Formula"
}
```

### Arabic (AR)

```typescript
{
  title: "حاسبة معدل الحوادث",
  accidents: "عدد الحوادث",
  workHours: "ساعات العمل (بالملايين)",
  calculate: "احسب",
  calculating: "جاري الحساب...",
  newCalculation: "حساب جديد",
  frequencyRate: "معدل التكرار",
  formula: "الصيغة"
}
```

## Integration Guide

### Adding to Header

The widget is already integrated in `src/components/layout/vertical/NavbarContent.tsx`:

```tsx
<div className='flex items-center'>
  <HomeButton />
  <LanguageDropdown />
  <ModeDropdown />
  <ShortcutsDropdown shortcuts={shortcuts} />
  <AccidentRateWidget /> {/* ← Widget here */}
  <NotificationsDropdown />
  <UserDropdown />
</div>
```

### Using in Custom Components

```tsx
import { useAccidentRate, normalizeWorkHours } from '@components/safety'

function CustomComponent() {
  const { loading, error, result, calculate } = useAccidentRate()

  const handleCalculate = async () => {
    try {
      const result = await calculate({
        numberOfAccidents: 10,
        totalWorkHours: normalizeWorkHours('9m')
      })

      console.log('Severity:', result.severity)
      console.log('Rate:', result.frequencyRate)
    } catch (err) {
      console.error('Calculation failed:', err)
    }
  }

  return (
    <button onClick={handleCalculate} disabled={loading}>
      Calculate
    </button>
  )
}
```

## Performance Considerations

### Optimization Techniques

- React.memo for component memoization
- Debounced input handling
- Lazy loading of popover content
- CSS animations (GPU accelerated)
- Minimal re-renders

### Bundle Size

- Core widget: ~8KB (gzipped)
- No heavy dependencies
- Tree-shakeable exports

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Full support
- IE11: ❌ Not supported

## Testing Checklist

### Functional Tests

- [ ] Widget renders in header
- [ ] Popover opens/closes correctly
- [ ] Input validation works
- [ ] API call succeeds
- [ ] Results display correctly
- [ ] Reset functionality works
- [ ] Error handling works

### Visual Tests

- [ ] Icon colors match severity
- [ ] Animations play smoothly
- [ ] Badge appears for moderate/critical
- [ ] Number counter animates
- [ ] RTL layout works in Arabic
- [ ] Dark mode compatibility

### Responsive Tests

- [ ] Desktop layout (1920px)
- [ ] Laptop layout (1366px)
- [ ] Tablet layout (768px)
- [ ] Mobile layout (375px)

### Accessibility Tests

- [ ] Keyboard navigation
- [ ] Screen reader compatibility
- [ ] Color contrast ratios
- [ ] Focus indicators

## Troubleshooting

### Common Issues

#### Widget not visible

**Problem**: Widget doesn't appear in header
**Solution**: Check that `AccidentRateWidget` is imported in `NavbarContent.tsx`

#### API errors

**Problem**: Calculation fails with error
**Solution**:

1. Check network tab for request/response
2. Verify endpoint in `endpointPaths.ts`
3. Ensure authentication token is valid

#### Animations not working

**Problem**: No pulse or blink animation
**Solution**:

1. Check browser CSS animation support
2. Verify severity detection is working
3. Check theme mode (light/dark)

#### RTL issues

**Problem**: Layout broken in Arabic
**Solution**:

1. Verify `locale` param is 'ar'
2. Check MUI theme RTL configuration
3. Test with `dir="rtl"` on html element

## Best Practices

### Do's ✅

- Use the widget for quick calculations
- Trust the severity detection
- Provide context in warnings
- Test with real data
- Monitor API performance

### Don'ts ❌

- Don't modify core severity logic without testing
- Don't bypass input normalization
- Don't remove animations (UX critical)
- Don't hardcode translations
- Don't ignore error states

## Future Enhancements

### Planned Features

- Historical data tracking
- Trend visualization
- Benchmark comparisons
- Export functionality
- Keyboard shortcuts
- Sound notifications
- Dashboard integration
- Batch calculations

### Potential Improvements

- Offline support
- Calculation history
- Custom formulas
- Advanced filters
- Real-time updates
- Mobile app integration

## Support

For technical support or feature requests:

- Development Team: [Contact Info]
- Documentation: `/docs/accident-rate-calculator-widget.md`
- Technical README: `/src/components/safety/README.md`

---

**Version**: 1.0.0  
**Last Updated**: 2026-04-28  
**Maintained By**: EHSS Development Team
