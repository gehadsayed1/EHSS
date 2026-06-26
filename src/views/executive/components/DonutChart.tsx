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
  lang?: string
}

const safe = (v: unknown, d = 0): number => (typeof v === 'number' && !Number.isNaN(v) && isFinite(v) ? v : d)

const DonutChart = ({
  series = [],
  labels = [],
  colors = [],
  height = 210,
  centerLabel,
  lang = 'en'
}: DonutChartProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const textPrimary = theme.palette.text.primary
  const textSecondary = theme.palette.text.secondary
  const isRtl = lang === 'ar'
  const isAr = lang === 'ar'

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
    const seg = {
      dash,
      offset,
      color: safeColors[i] || safeColors[0] || '#008FFB',
      label: safeLabels[i] || '',
      val: safe(val)
    }
    offset += dash
    return seg
  })

  const legendItems = arcs.filter(a => a.val > 0)

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        height: '100%',
        width: '100%',
        maxWidth: 320,
        mx: 'auto'
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: { xs: 160, sm: 200 },
          height: { xs: 160, sm: 200 },
          flexShrink: 0
        }}
      >
        <svg width='100%' height='100%' viewBox='0 0 200 200' preserveAspectRatio='xMidYMid meet'>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill='none'
            stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}
            strokeWidth={strokeW}
          />
          {arcs
            .filter(a => a.dash > 0)
            .map((seg, i) => (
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
          <Typography fontWeight={isAr ? 900 : 900} fontSize={isAr ? '1.6rem' : '1.5rem'} lineHeight={1.1} sx={{ color: textPrimary }}>
            {total.toLocaleString()}
          </Typography>
          <Typography variant='caption' fontWeight={isAr ? 700 : 600} fontSize={isAr ? '0.8rem' : '0.72rem'} sx={{ color: textSecondary }}>
            {centerLabel ?? 'Total'}
          </Typography>
        </Box>
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: { xs: 1.25, sm: 2 },
          rowGap: { xs: 0.75, sm: 1 },
          mt: 1.25,
          px: 1.5,
          width: '100%',
          flexDirection: isRtl ? 'row-reverse' : 'row'
        }}
      >
        {legendItems.map((item, i) => (
          <Box
            key={i}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: { xs: 0.5, sm: 0.75 },
              minWidth: { xs: '45%', sm: 'auto' },
              width: { xs: 'auto', sm: 'auto' },
              overflow: 'hidden'
            }}
          >
            <Box sx={{ width: 10, height: 10, borderRadius: '5px', bgcolor: item.color, flexShrink: 0 }} />
            <Typography
              variant='caption'
              fontSize={isAr ? '0.85rem' : '0.75rem'}
              fontWeight={isAr ? 700 : 600}
              sx={{ color: textSecondary, overflowWrap: 'break-word', wordBreak: 'break-word' }}
            >
              {item.label}
            </Typography>
            <Typography variant='caption' fontSize={isAr ? '0.85rem' : '0.75rem'} fontWeight={isAr ? 900 : 800} sx={{ color: textPrimary, flexShrink: 0, ml: 'auto' }}>
              {item.val.toLocaleString()}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default DonutChart
