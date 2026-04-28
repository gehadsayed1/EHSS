# Accident Rate Calculator - Usage Examples

## Basic Usage

### Example 1: Simple Calculation

```tsx
import { useAccidentRate, normalizeWorkHours } from '@components/safety'

function SimpleExample() {
  const { loading, result, calculate } = useAccidentRate()

  const handleCalculate = async () => {
    await calculate({
      numberOfAccidents: 5,
      totalWorkHours: normalizeWorkHours('9m') // 9,000,000
    })
  }

  return (
    <div>
      <button onClick={handleCalculate} disabled={loading}>
        Calculate
      </button>
      {result && <p>Rate: {result.frequencyRate}</p>}
    </div>
  )
}
```

### Example 2: With Error Handling

```tsx
import { useAccidentRate } from '@components/safety'

function ErrorHandlingExample() {
  const { loading, error, result, calculate } = useAccidentRate()

  const handleCalculate = async () => {
    try {
      const result = await calculate({
        numberOfAccidents: 10,
        totalWorkHours: 9000000
      })

      console.log('Success:', result)
    } catch (err) {
      console.error('Failed:', err)
    }
  }

  return (
    <div>
      <button onClick={handleCalculate} disabled={loading}>
        {loading ? 'Calculating...' : 'Calculate'}
      </button>

      {error && <div className='error'>{error}</div>}

      {result && (
        <div className='result'>
          <h3>Frequency Rate: {result.frequencyRate}</h3>
          <p>{result.interpretation}</p>
        </div>
      )}
    </div>
  )
}
```

### Example 3: Severity-Based UI

```tsx
import { useAccidentRate, AccidentRateSeverity, SEVERITY_CONFIGS } from '@components/safety'

function SeverityExample() {
  const { result, calculate } = useAccidentRate()

  const severityConfig = result ? SEVERITY_CONFIGS[result.severity] : null

  return (
    <div>
      {result && (
        <div
          style={{
            backgroundColor: severityConfig?.color,
            padding: '20px'
          }}
        >
          <i className={severityConfig?.icon} />
          <span>{severityConfig?.emoji}</span>
          <p>{result.interpretation}</p>
        </div>
      )}
    </div>
  )
}
```

## Advanced Usage

### Example 4: Custom Severity Detection

```tsx
import { detectSeverity, AccidentRateSeverity } from '@components/safety'

function CustomSeverityExample() {
  const checkSafety = (interpretation: string, interpretationAr: string) => {
    const severity = detectSeverity(interpretation, interpretationAr)

    switch (severity) {
      case AccidentRateSeverity.CRITICAL:
        alert('⚠️ Critical safety issue detected!')
        break
      case AccidentRateSeverity.MODERATE:
        console.warn('Moderate safety concern')
        break
      case AccidentRateSeverity.GOOD:
        console.log('✅ Good safety performance')
        break
    }
  }

  return <div>Custom severity handling</div>
}
```

### Example 5: Work Hours Normalization

```tsx
import { normalizeWorkHours } from '@components/safety'

function NormalizationExample() {
  const examples = [
    { input: '9', expected: 9 },
    { input: '9m', expected: 9000000 },
    { input: '9M', expected: 9000000 },
    { input: '9,000,000', expected: 9000000 },
    { input: '9000000', expected: 9000000 }
  ]

  examples.forEach(({ input, expected }) => {
    const result = normalizeWorkHours(input)
    console.log(`${input} → ${result} (expected: ${expected})`)
  })

  return <div>Check console for results</div>
}
```

### Example 6: Batch Calculations

```tsx
import { useAccidentRate } from '@components/safety'

function BatchCalculationExample() {
  const { calculate } = useAccidentRate()
  const [results, setResults] = useState([])

  const calculateBatch = async () => {
    const data = [
      { accidents: 5, hours: 9000000 },
      { accidents: 10, hours: 9000000 },
      { accidents: 15, hours: 9000000 }
    ]

    const batchResults = await Promise.all(
      data.map(({ accidents, hours }) =>
        calculate({
          numberOfAccidents: accidents,
          totalWorkHours: hours
        })
      )
    )

    setResults(batchResults)
  }

  return (
    <div>
      <button onClick={calculateBatch}>Calculate Batch</button>
      {results.map((result, index) => (
        <div key={index}>
          Rate: {result.frequencyRate} - {result.severity}
        </div>
      ))}
    </div>
  )
}
```

### Example 7: Real-time Calculation

```tsx
import { useAccidentRate, normalizeWorkHours } from '@components/safety'
import { useEffect, useState } from 'react'

function RealTimeExample() {
  const [accidents, setAccidents] = useState('')
  const [workHours, setWorkHours] = useState('')
  const { calculate, result } = useAccidentRate()

  useEffect(() => {
    if (accidents && workHours) {
      const timer = setTimeout(() => {
        calculate({
          numberOfAccidents: parseInt(accidents),
          totalWorkHours: normalizeWorkHours(workHours)
        })
      }, 500) // Debounce

      return () => clearTimeout(timer)
    }
  }, [accidents, workHours])

  return (
    <div>
      <input type='number' value={accidents} onChange={e => setAccidents(e.target.value)} placeholder='Accidents' />
      <input value={workHours} onChange={e => setWorkHours(e.target.value)} placeholder='Work Hours (e.g., 9m)' />
      {result && <p>Live Rate: {result.frequencyRate}</p>}
    </div>
  )
}
```

### Example 8: Integration with Dashboard

```tsx
import { useAccidentRate, AccidentRateSeverity } from '@components/safety'
import { Card, CardContent, Typography } from '@mui/material'

function DashboardWidget() {
  const { result, calculate } = useAccidentRate()

  useEffect(() => {
    // Auto-calculate on mount with default values
    calculate({
      numberOfAccidents: 5,
      totalWorkHours: 9000000
    })
  }, [])

  const getSeverityColor = () => {
    if (!result) return 'grey'

    switch (result.severity) {
      case AccidentRateSeverity.GOOD:
        return 'success.main'
      case AccidentRateSeverity.MODERATE:
        return 'warning.main'
      case AccidentRateSeverity.CRITICAL:
        return 'error.main'
    }
  }

  return (
    <Card>
      <CardContent>
        <Typography variant='h6'>Safety Status</Typography>
        {result && (
          <>
            <Typography variant='h3' sx={{ color: getSeverityColor() }}>
              {result.frequencyRate.toFixed(2)}
            </Typography>
            <Typography variant='body2'>{result.interpretation}</Typography>
          </>
        )}
      </CardContent>
    </Card>
  )
}
```

### Example 9: Custom Animation

```tsx
import { useAccidentRate } from '@components/safety'
import { motion } from 'framer-motion'

function AnimatedExample() {
  const { result } = useAccidentRate()

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {result && (
        <motion.h1 initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
          {result.frequencyRate}
        </motion.h1>
      )}
    </motion.div>
  )
}
```

### Example 10: Export Results

```tsx
import { useAccidentRate } from '@components/safety'

function ExportExample() {
  const { result } = useAccidentRate()

  const exportToCSV = () => {
    if (!result) return

    const csv = [
      ['Frequency Rate', 'Interpretation', 'Formula'],
      [result.frequencyRate, result.interpretation, result.formula]
    ]
      .map(row => row.join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'accident-rate.csv'
    a.click()
  }

  const exportToJSON = () => {
    if (!result) return

    const json = JSON.stringify(result, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'accident-rate.json'
    a.click()
  }

  return (
    <div>
      <button onClick={exportToCSV}>Export CSV</button>
      <button onClick={exportToJSON}>Export JSON</button>
    </div>
  )
}
```

## Testing Examples

### Example 11: Unit Test

```tsx
import { renderHook, act } from '@testing-library/react'
import { useAccidentRate, normalizeWorkHours } from '@components/safety'

describe('useAccidentRate', () => {
  it('should calculate accident rate', async () => {
    const { result } = renderHook(() => useAccidentRate())

    await act(async () => {
      await result.current.calculate({
        numberOfAccidents: 5,
        totalWorkHours: 9000000
      })
    })

    expect(result.current.result).toBeDefined()
    expect(result.current.result?.frequencyRate).toBeGreaterThan(0)
  })

  it('should normalize work hours', () => {
    expect(normalizeWorkHours('9m')).toBe(9000000)
    expect(normalizeWorkHours('9M')).toBe(9000000)
    expect(normalizeWorkHours('9,000,000')).toBe(9000000)
  })
})
```

### Example 12: Integration Test

```tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AccidentRateWidget from './AccidentRateWidget'

describe('AccidentRateWidget', () => {
  it('should open popover on click', () => {
    render(<AccidentRateWidget />)

    const button = screen.getByRole('button')
    fireEvent.click(button)

    expect(screen.getByText('Accident Rate Calculator')).toBeInTheDocument()
  })

  it('should calculate and display result', async () => {
    render(<AccidentRateWidget />)

    fireEvent.click(screen.getByRole('button'))

    fireEvent.change(screen.getByLabelText('Number of Accidents'), {
      target: { value: '5' }
    })
    fireEvent.change(screen.getByLabelText('Work Hours (Millions)'), {
      target: { value: '9m' }
    })

    fireEvent.click(screen.getByText('Calculate'))

    await waitFor(() => {
      expect(screen.getByText(/Frequency Rate/i)).toBeInTheDocument()
    })
  })
})
```

## Common Patterns

### Pattern 1: Loading State

```tsx
const { loading, calculate } = useAccidentRate()

return <button disabled={loading}>{loading ? 'Calculating...' : 'Calculate'}</button>
```

### Pattern 2: Error Boundary

```tsx
const { error, reset } = useAccidentRate()

if (error) {
  return (
    <div>
      <p>Error: {error}</p>
      <button onClick={reset}>Try Again</button>
    </div>
  )
}
```

### Pattern 3: Conditional Rendering

```tsx
const { result } = useAccidentRate()

return (
  <>
    {!result && <CalculatorForm />}
    {result && <ResultDisplay result={result} />}
  </>
)
```

### Pattern 4: Memoization

```tsx
const memoizedResult = useMemo(() => {
  if (!result) return null

  return {
    ...result,
    formattedRate: result.frequencyRate.toFixed(2)
  }
}, [result])
```

### Pattern 5: Callback Handling

```tsx
const handleResult = useCallback((result: AccidentRateResult) => {
  console.log('New result:', result)

  // Track analytics
  analytics.track('accident_rate_calculated', {
    rate: result.frequencyRate,
    severity: result.severity
  })
}, [])

return <AccidentRatePopover onResultChange={handleResult} />
```

## Tips & Tricks

### Tip 1: Debounce Input

Use debouncing for real-time calculations to avoid excessive API calls.

### Tip 2: Cache Results

Store calculation results in localStorage for quick access.

### Tip 3: Validate Early

Validate inputs before making API calls to save bandwidth.

### Tip 4: Use TypeScript

Leverage TypeScript for type safety and better IDE support.

### Tip 5: Monitor Performance

Use React DevTools to monitor component re-renders.

---

For more examples, see the [Technical README](./README.md) and [Full Documentation](../../docs/accident-rate-calculator-widget.md).
