# Accident Rate Calculator - Quick Start Guide

## 🚀 5-Minute Setup

The widget is already integrated! Just ensure your backend API is ready.

## ✅ Pre-Integration Checklist

- [x] Widget added to header
- [x] API endpoint configured
- [x] TypeScript types defined
- [x] Severity system configured
- [x] Bilingual support enabled
- [x] Animations implemented
- [x] Documentation complete

## 🎯 For End Users

### How to Use (3 Steps)

1. **Open Calculator**
   - Click the shield icon (🛡️) in the header

2. **Enter Data**
   - Number of Accidents: `5`
   - Work Hours: `9m` (or `9,000,000`)

3. **View Results**
   - See frequency rate with color indicator
   - Read interpretation message
   - Check for warnings

### Input Formats

| Format    | Example     | Meaning         |
| --------- | ----------- | --------------- |
| Direct    | `9`         | 9 hours         |
| Millions  | `9m`        | 9,000,000 hours |
| Formatted | `9,000,000` | 9,000,000 hours |

### Status Colors

- 🟢 **Green** = Good safety performance
- 🟠 **Orange** = Moderate concern (pulses)
- 🔴 **Red** = Critical issue (blinks)

## 💻 For Developers

### Quick Import

```tsx
import { useAccidentRate, normalizeWorkHours } from '@components/safety'
```

### Basic Usage

```tsx
function MyComponent() {
  const { loading, result, calculate } = useAccidentRate()

  const handleCalculate = async () => {
    await calculate({
      numberOfAccidents: 5,
      totalWorkHours: normalizeWorkHours('9m')
    })
  }

  return (
    <button onClick={handleCalculate} disabled={loading}>
      {loading ? 'Calculating...' : 'Calculate'}
    </button>
  )
}
```

### With Results

```tsx
function ResultsExample() {
  const { result } = useAccidentRate()

  if (!result) return null

  return (
    <div>
      <h2>Rate: {result.frequencyRate}</h2>
      <p>Status: {result.severity}</p>
      <p>{result.interpretation}</p>
    </div>
  )
}
```

## 🔌 Backend Integration

### Endpoint Required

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
  "warnings": [],
  "warningsAr": []
}
```

### Severity Keywords

Include these in `interpretation` field:

- **Critical**: "critical", "high", "خطير", "عالي"
- **Moderate**: "moderate", "medium", "متوسط", "وسط"
- **Good**: "good", "low", "جيد", "منخفض"

## 🧪 Testing

### Manual Test

1. Open your app
2. Look for shield icon in header
3. Click it
4. Enter: Accidents = `5`, Hours = `9m`
5. Click Calculate
6. Verify result displays

### API Test

```bash
curl -X POST http://your-api/SSMS/api/AccidentRate/calculate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"numberOfAccidents":5,"totalWorkHours":9000000}'
```

## 🐛 Troubleshooting

### Widget Not Visible

**Check**: `src/components/layout/vertical/NavbarContent.tsx`

```tsx
<AccidentRateWidget /> // Should be here
```

### API Error

**Check**: Network tab in DevTools

- Verify endpoint URL
- Check auth token
- Confirm request format

### No Animation

**Check**: Browser console for errors

- Verify CSS animations supported
- Check theme mode

### Wrong Language

**Check**: URL parameter

- English: `/en/...`
- Arabic: `/ar/...`

## 📚 Documentation

- **Quick Start**: This file
- **Technical Docs**: [README.md](./README.md)
- **Examples**: [EXAMPLES.md](./EXAMPLES.md)
- **Architecture**: [ARCHITECTURE.md](./ARCHITECTURE.md)
- **User Guide**: [../../docs/accident-rate-calculator-widget.md](../../docs/accident-rate-calculator-widget.md)

## 🎓 Learning Path

### Beginner

1. Read this Quick Start
2. Try the widget in the UI
3. Review basic examples

### Intermediate

1. Read technical README
2. Study the hook implementation
3. Try custom implementations

### Advanced

1. Review architecture guide
2. Understand severity system
3. Extend with custom features

## 💡 Common Use Cases

### Use Case 1: Dashboard Widget

```tsx
import { useAccidentRate } from '@components/safety'

function DashboardCard() {
  const { result, calculate } = useAccidentRate()

  useEffect(() => {
    calculate({ numberOfAccidents: 5, totalWorkHours: 9000000 })
  }, [])

  return <Card>{result?.frequencyRate}</Card>
}
```

### Use Case 2: Report Generation

```tsx
import { useAccidentRate } from '@components/safety'

function Report() {
  const { result } = useAccidentRate()

  const exportPDF = () => {
    // Use result data for PDF
    generatePDF({
      rate: result.frequencyRate,
      interpretation: result.interpretation
    })
  }

  return <button onClick={exportPDF}>Export</button>
}
```

### Use Case 3: Real-time Monitoring

```tsx
import { useAccidentRate } from '@components/safety'

function Monitor() {
  const { calculate } = useAccidentRate()

  useEffect(() => {
    const interval = setInterval(() => {
      fetchLatestData().then(data => {
        calculate(data)
      })
    }, 60000) // Every minute

    return () => clearInterval(interval)
  }, [])

  return <div>Monitoring...</div>
}
```

## 🔥 Pro Tips

1. **Use Shortcuts**: Type `9m` instead of `9,000,000`
2. **Check Warnings**: Always read warning messages
3. **Reset Often**: Use "New Calculation" for fresh start
4. **Monitor Icon**: Watch header icon for status changes
5. **Test Both Languages**: Verify EN and AR work correctly

## 📞 Support

### Need Help?

- Check [EXAMPLES.md](./EXAMPLES.md) for code samples
- Review [README.md](./README.md) for technical details
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for deep dive

### Found a Bug?

1. Check browser console
2. Verify API response
3. Review error message
4. Contact development team

### Want to Contribute?

1. Read architecture guide
2. Follow code style
3. Add tests
4. Update documentation

## ✨ Next Steps

### For Users

- [ ] Try calculating different scenarios
- [ ] Understand severity indicators
- [ ] Learn keyboard shortcuts

### For Developers

- [ ] Implement backend endpoint
- [ ] Test with real data
- [ ] Add analytics tracking
- [ ] Monitor performance

### For Product Team

- [ ] Gather user feedback
- [ ] Track usage metrics
- [ ] Plan enhancements
- [ ] Update training materials

## 🎉 You're Ready!

The Accident Rate Calculator is ready to use. Start by clicking the shield icon in your header!

---

**Quick Links**:

- [Technical README](./README.md)
- [Code Examples](./EXAMPLES.md)
- [Architecture Guide](./ARCHITECTURE.md)
- [User Documentation](../../docs/accident-rate-calculator-widget.md)
- [Implementation Summary](../../ACCIDENT_RATE_WIDGET_SUMMARY.md)
