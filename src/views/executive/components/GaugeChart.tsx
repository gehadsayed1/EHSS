'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

interface GaugeChartProps {
  value: number
  total: number
  label: string
  color: string
  height?: number
  lang?: string
}

const safeNum = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && !Number.isNaN(v) && isFinite(v) ? v : fallback

const GaugeChart = ({ value, total, label, color, height = 200, lang = 'en' }: GaugeChartProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const isAr = lang === 'ar'
  const textSecondary = theme.palette.text.secondary

  const safeVal = safeNum(value)
  const safeTotal = safeNum(total) > 0 ? safeNum(total) : 1
  const percentage = Math.min(100, Math.max(0, Math.round((safeVal / safeTotal) * 100)))

  const cx = 100
  const cy = 110
  const r = 68
  const strokeW = 14
  const circ = Math.PI * r
  const filled = (percentage / 100) * circ
  const trackColor = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height, width: '100%' }}>
      <Box sx={{ position: 'relative', width: { xs: 160, sm: 200 }, height: { xs: 104, sm: 130 }, flexShrink: 0 }}>
        <svg width='100%' height='100%' viewBox='0 0 200 130' preserveAspectRatio='xMidYMid meet'>
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill='none'
            stroke={trackColor}
            strokeWidth={strokeW}
            strokeLinecap='round'
          />
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill='none'
            stroke={color}
            strokeWidth={strokeW}
            strokeLinecap='round'
            strokeDasharray={`${filled} ${circ}`}
            style={{ transition: 'stroke-dasharray 0.8s ease' }}
          />
          <text x={cx} y={cy - 6} textAnchor='middle' fontSize='24' fontWeight={900} fill={color}>
            {percentage}%
          </text>
        </svg>
      </Box>
      <Typography variant='caption' fontWeight={isAr ? 800 : 700} fontSize={isAr ? '0.85rem' : '0.78rem'} sx={{ color: textSecondary, textAlign: 'center' }}>
        {safeVal.toLocaleString()} / {safeTotal.toLocaleString()}
      </Typography>
    </Box>
  )
}

export default GaugeChart
