'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

interface DonutChartProps {
  series: number[]
  labels: string[]
  colors: string[]
  height?: number
  centerLabel?: string
}

const safe = (v: unknown, d = 0): number => (typeof v === 'number' && !Number.isNaN(v) && isFinite(v) ? v : d)

const DonutChart = ({ series = [], labels = [], colors = [], height = 210, centerLabel }: DonutChartProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const textPrimary = theme.palette.text.primary
  const textSecondary = theme.palette.text.secondary

  const hasData = series.some(v => safe(v) > 0)

  if (!hasData) {
    return (
      <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant='body2' color='text.disabled' fontSize='0.78rem'>
          No data
        </Typography>
      </Box>
    )
  }

  const safeLabels = labels.slice(0, series.length).filter(Boolean)
  const safeColors = colors.filter(Boolean).slice(0, series.length)
  const total = series.reduce((a, b) => a + safe(b), 0)

  const cx = 100
  const cy = 100
  const r = 72
  const strokeW = 22
  const circumference = 2 * Math.PI * r

  let offset = 0
  const arcs = series.map((val, i) => {
    const pct = total > 0 ? safe(val) / total : 0
    const dash = pct * circumference
    const seg = { dash, offset, color: safeColors[i] || safeColors[0] || '#008FFB', label: safeLabels[i] || '', val: safe(val) }
    offset += dash
    return seg
  })

  const legendItems = arcs.filter(a => a.val > 0)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%' }}>
      <Box sx={{ position: 'relative', width: 200, height: 200, flexShrink: 0 }}>
        <svg width={200} height={200} viewBox='0 0 200 200'>
          <circle cx={cx} cy={cy} r={r} fill='none' stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'} strokeWidth={strokeW} />
          {arcs.filter(a => a.dash > 0).map((seg, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill='none'
              stroke={seg.color}
              strokeWidth={strokeW}
              strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
              strokeDashoffset={-seg.offset}
              strokeLinecap='butt'
              transform={`rotate(-90 ${cx} ${cy})`}
              style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
          ))}
        </svg>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Typography fontWeight={900} fontSize='1.5rem' lineHeight={1.1} sx={{ color: textPrimary }}>
            {total.toLocaleString()}
          </Typography>
          <Typography variant='caption' fontWeight={600} fontSize='0.62rem' sx={{ color: textSecondary }}>
            {centerLabel ?? 'Total'}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 0.5, px: 1 }}>
        {legendItems.map((item, i) => (
          <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '4px', bgcolor: item.color, flexShrink: 0 }} />
            <Typography variant='caption' fontSize='0.65rem' fontWeight={600} sx={{ color: textSecondary }}>
              {item.label}
            </Typography>
            <Typography variant='caption' fontSize='0.65rem' fontWeight={800} sx={{ color: textPrimary }}>
              {item.val.toLocaleString()}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default DonutChart
