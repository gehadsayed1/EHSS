'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

interface BarChartProps {
  series: { name: string; data: number[] }[]
  categories: string[]
  colors: string[]
  height?: number
  horizontal?: boolean
  distributed?: boolean
  lang?: string
}

const safe = (v: unknown, d = 0): number => (typeof v === 'number' && !Number.isNaN(v) && isFinite(v) ? v : d)

function measureTextWidth(text: string, fontSize = 10): number {
  if (typeof document === 'undefined') return text.length * (fontSize * 0.6)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return text.length * (fontSize * 0.6)
  ctx.font = `600 ${fontSize}px sans-serif`
  return ctx.measureText(text).width
}

const BarChart = ({
  series = [],
  categories = [],
  colors = [],
  height = 200,
  horizontal = true,
  lang = 'en'
}: BarChartProps) => {
  const theme = useTheme()
  const textSecondary = theme.palette.text.secondary
  const isRtl = lang === 'ar'

  const safeCategories = categories.filter(Boolean)
  const safeColors = colors.filter(Boolean)

  const safeData = series.length > 0 && series[0]?.data ? series[0].data.map(v => safe(v)) : []
  const hasData = safeData.some(v => v > 0)

  if (!hasData || safeCategories.length === 0) {
    return (
      <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant='body2' color='text.disabled' fontSize='0.78rem'>
          No data
        </Typography>
      </Box>
    )
  }

  const maxVal = Math.max(...safeData, 1)
  const maxLabelWidth = Math.max(...safeCategories.map(l => measureTextWidth(l, 10)), 0)
  const labelW = Math.min(Math.max(maxLabelWidth + 14, 60), 160)
  const barH = 24
  const gap = 10
  const valueW = 50
  const padL = horizontal ? labelW : 0
  const padR = valueW + 10
  const chartW = horizontal ? padL + padR + 220 : 240
  const totalH = safeCategories.length * (barH + gap) + 10

  return (
    <Box
      sx={{
        width: '100%',
        height: Math.max(height, totalH + 10),
        display: 'flex',
        justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      <svg
        width='100%'
        height={totalH}
        viewBox={`0 0 ${Math.max(chartW, 300)} ${totalH}`}
        preserveAspectRatio='xMidYMid meet'
      >
        {safeData.map((val, i) => {
          const y = i * (barH + gap) + 4
          const barW = (val / maxVal) * 180
          const color = safeColors[i] || safeColors[0] || '#008FFB'

          if (isRtl) {
            const leftEdge = padL
            const barRight = leftEdge + Math.max(barW, 4)
            return (
              <g key={i}>
                <text
                  x={leftEdge + 6}
                  y={y + barH - 6}
                  textAnchor='start'
                  fontSize='10'
                  fontWeight={600}
                  fill={textSecondary}
                >
                  {safeCategories[i]}
                </text>
                <rect x={leftEdge} y={y} width={Math.max(barW, 4)} height={barH} rx={4} fill={color} />
                <text
                  x={barRight + 4}
                  y={y + barH - 6}
                  fontSize='10'
                  fontWeight={800}
                  fill={textSecondary}
                >
                  {val.toLocaleString()}
                </text>
              </g>
            )
          }

          return (
            <g key={i}>
              <text
                x={labelW - 6}
                y={y + barH - 6}
                textAnchor='end'
                fontSize='10'
                fontWeight={600}
                fill={textSecondary}
              >
                {safeCategories[i]}
              </text>
              <rect x={labelW} y={y} width={Math.max(barW, 4)} height={barH} rx={4} fill={color} />
              <text
                x={labelW + Math.max(barW, 4) + 4}
                y={y + barH - 6}
                fontSize='10'
                fontWeight={800}
                fill={textSecondary}
              >
                {val.toLocaleString()}
              </text>
            </g>
          )
        })}
      </svg>
    </Box>
  )
}

export default BarChart
