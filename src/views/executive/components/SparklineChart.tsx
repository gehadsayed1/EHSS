'use client'

import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface SparklineChartProps {
  /** Percentage value 0–100 */
  value: number
  /** Display label below the percentage */
  label: string
  /** Accent colour */
  color: string
  /** Raw value / total to show as subtitle */
  rawValue?: number
  rawTotal?: number
  height?: number
}

const SparklineChart = ({ value, label, color, rawValue, rawTotal, height = 200 }: SparklineChartProps) => {
  const theme = useTheme()
  const safe = (v: unknown, d = 0) => (typeof v === 'number' && !Number.isNaN(v) ? v : d)
  const pct = Math.max(0, Math.min(100, Math.round(safe(value))))

  // Generate a subtle fake sparkline trend up to the current value
  // In a real implementation you'd pass historical data; here we synthesise for visual appeal
  const points = 8
  const sparkData = Array.from({ length: points }, (_, i) => {
    const progress = i / (points - 1)
    const jitter = (Math.sin(i * 1.7) * 0.12 + Math.cos(i * 2.3) * 0.08) * pct
    return Math.round(Math.max(0, Math.min(100, pct * progress + jitter)))
  })
  sparkData[points - 1] = pct

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'area',
      sparkline: { enabled: true },
      foreColor: theme.palette.text.disabled,
      animations: { enabled: true, easing: 'easeinout', speed: 900 }
    },
    colors: [color],
    fill: {
      type: 'gradient',
      gradient: {
        shade: theme.palette.mode === 'dark' ? 'dark' : 'light',
        type: 'vertical',
        shadeIntensity: 0.4,
        gradientToColors: [color],
        opacityFrom: 0.5,
        opacityTo: 0.05,
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: 2.5 },
    tooltip: { fixed: { enabled: false } },
    yaxis: { min: 0, max: 100 }
  }

  return (
    <Box sx={{ textAlign: 'center', position: 'relative' }}>
      {/* Percentage label */}
      <Box sx={{ mb: 0.5 }}>
        <Typography variant='h3' fontWeight={900} sx={{ color, lineHeight: 1, fontSize: { xs: '1.8rem', md: '2rem' } }}>
          {pct}%
        </Typography>
        {rawValue != null && rawTotal != null && (
          <Typography variant='caption' color='text.disabled' fontWeight={500}>
            {rawValue}/{rawTotal}
          </Typography>
        )}
      </Box>

      {/* Sparkline */}
      <AppReactApexCharts
        type='area'
        height={height - 64}
        width='100%'
        series={[{ data: sparkData }]}
        options={options}
      />

      <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ display: 'block', mt: 0.5 }}>
        {label}
      </Typography>
    </Box>
  )
}

export default SparklineChart
