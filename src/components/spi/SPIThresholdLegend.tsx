'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
interface Threshold {
  excellent: number
  accepted: number
  medium: number
  high: number
  dangerous: number
}

interface SPIThresholdLegendProps {
  thresholds: Threshold
  dictionary: Record<string, any>
  value?: number
}

const segments: { key: string; labelKey: string; color: string }[] = [
  { key: 'excellent', labelKey: 'excellent', color: '#56CA00' },
  { key: 'accepted', labelKey: 'accepted', color: '#16B1FF' },
  { key: 'medium', labelKey: 'medium', color: '#FFB400' },
  { key: 'high', labelKey: 'high', color: '#FF8C00' },
  { key: 'dangerous', labelKey: 'dangerous', color: '#FF4C51' }
]

const SPIThresholdLegend = ({ thresholds, dictionary, value }: SPIThresholdLegendProps) => {
  const steps = [
    thresholds.excellent,
    thresholds.accepted,
    thresholds.medium,
    thresholds.high,
    thresholds.dangerous === Infinity ? 999999 : thresholds.dangerous
  ]
  const max = steps[steps.length - 1] === 999999 ? steps[steps.length - 2] * 2 : steps[steps.length - 1]
  const pct = (v: number) => Math.min((v / max) * 100, 100)

  return (
    <Box className='w-full'>
      <Box className='flex items-center gap-1'>
        {segments.map((seg, i) => (
          <Box
            key={seg.key}
            className='flex items-center gap-1 px-2 py-0.5 rounded-full'
            sx={{ bgcolor: alpha(seg.color, 0.12) }}
          >
            <Box className='w-1.5 h-1.5 rounded-full shrink-0' sx={{ bgcolor: seg.color }} />
            <Typography variant='caption' sx={{ color: seg.color, fontWeight: 600, fontSize: '0.6rem', lineHeight: 1 }}>
              {dictionary?.spi?.[seg.labelKey] || seg.labelKey}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.55rem', lineHeight: 1 }}>
              {i === 0 ? `≤${steps[i]}` : i === 4 ? `>${steps[i - 1]}` : `${steps[i - 1]}-${steps[i]}`}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ position: 'relative', width: '100%', height: 12, mt: 0.5 }}>
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', borderRadius: '6px', overflow: 'hidden' }}>
          {segments.map((seg, i) => {
            const prevPct = i === 0 ? 0 : pct(steps[i - 1])
            const currPct = pct(steps[i]) - prevPct

            return (
              <Box
                key={seg.key}
                sx={{
                  flex: currPct > 0 ? `${currPct} 1 0` : '0',
                  minWidth: currPct > 0 ? 6 : 0,
                  bgcolor: alpha(seg.color, 0.2),
                  borderRight: i < segments.length - 1 ? `1px solid ${alpha(seg.color, 0.4)}` : 'none'
                }}
              />
            )
          })}
        </Box>
        {segments.map((seg, i) => {
          const left = i === 0 ? 0 : pct(steps[i - 1])

          return (
            <Box
              key={`tick-${seg.key}`}
              sx={{ position: 'absolute', top: 0, left: `${left}%`, width: 1.5, height: '100%', bgcolor: seg.color, transform: 'translateX(-1px)', zIndex: 1 }}
            />
          )
        })}
        {value !== undefined && (
          <Box
            sx={{
              position: 'absolute', top: -3, left: `${pct(value)}%`, transform: 'translateX(-50%)', zIndex: 2, transition: 'left 0.8s ease-out'
            }}
          >
            <Box
              className='flex items-center justify-center'
              sx={{
                width: 18, height: 18, borderRadius: '50%', bgcolor: 'white', border: '2.5px solid',
                borderColor: (() => {
                  const colors = ['#56CA00', '#16B1FF', '#FFB400', '#FF8C00', '#FF4C51']
                  const idx = segments.findIndex((_, j) => {
                    if (j === 0) return value <= steps[j]
                    if (j === segments.length - 1) return value > steps[j - 1]
                    return value > steps[j - 1] && value <= steps[j]
                  })

                  return colors[Math.max(0, idx)]
                })(),
                boxShadow: '0 1px 4px rgba(0,0,0,0.12)'
              }}
            >
              <Box className='w-1.5 h-1.5 rounded-full' sx={{ bgcolor: (() => {
                const colors = ['#56CA00', '#16B1FF', '#FFB400', '#FF8C00', '#FF4C51']
                const idx = segments.findIndex((_, j) => {
                  if (j === 0) return value <= steps[j]
                  if (j === segments.length - 1) return value > steps[j - 1]
                  return value > steps[j - 1] && value <= steps[j]
                })

                return colors[Math.max(0, idx)]
              })() }} />
            </Box>
          </Box>
        )}
      </Box>
      <Box className='flex justify-between mt-0.5'>
        <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.55rem' }}>0</Typography>
        <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.55rem' }}>{max === 999999 ? `${steps[3]}+` : max}</Typography>
      </Box>
    </Box>
  )
}

export default SPIThresholdLegend
