import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export interface BarItem {
  label: string
  value: number
  color: string
}

interface Props {
  title: string
  total: number
  totalLabel?: string
  icon: string
  color: string
  bars: BarItem[]
  lang?: string
}

const CHART_HEIGHT = 180
const BAR_MAX_WIDTH = 36

export function VerticalBarCard({ title, total, totalLabel, icon, color, bars, lang }: Props) {
  const maxVal = Math.max(...bars.map(b => b.value), 1)
  const isRtl = lang === 'ar'
  const gradient = `linear-gradient(135deg,${color},${color}BB)`

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', top: -6, right: -6, opacity: 0.04, pointerEvents: 'none' }}>
        <i className={icon} style={{ fontSize: 80, color }} />
      </Box>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                flexShrink: 0,
                background: `${color}16`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.06)`
              }}
            >
              <i className={icon} style={{ fontSize: 18, color }} />
            </Box>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.2 }}>
              {title}
            </Typography>
          </Box>
          <Box sx={{ textAlign: isRtl ? 'left' : 'right', flexShrink: 0 }}>
            <Typography sx={{ fontWeight: 900, fontSize: '1.35rem', lineHeight: 1, color }}>
              {total.toLocaleString()}
            </Typography>
            {totalLabel && (
              <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.65rem', display: 'block' }}>
                {totalLabel}
              </Typography>
            )}
          </Box>
        </Box>

        {/* SVG vertical bars */}
        <Box sx={{ width: '100%', height: CHART_HEIGHT, position: 'relative' }}>
          <svg
            width='100%'
            height={CHART_HEIGHT}
            viewBox={`0 0 ${Math.max(bars.length * 60, 120)} ${CHART_HEIGHT}`}
            preserveAspectRatio='xMidYMid meet'
            style={{ display: 'block' }}
          >
            {bars.map((b, i) => {
              const barH = (b.value / maxVal) * (CHART_HEIGHT - 56)
              const x = i * 60 + 8
              const w = BAR_MAX_WIDTH

              return (
                <g key={i}>
                  <rect
                    x={x}
                    y={CHART_HEIGHT - 24 - barH}
                    width={w}
                    height={Math.max(barH, 2)}
                    rx={3}
                    ry={3}
                    fill={b.color}
                    style={{ transition: 'height 0.3s' }}
                  />
                  <text
                    x={x + w / 2}
                    y={barH > 24 ? CHART_HEIGHT - 24 - barH / 2 : CHART_HEIGHT - 28 - barH}
                    textAnchor='middle'
                    fill={barH > 24 ? '#fff' : b.color}
                    fontWeight={800}
                    fontSize={11}
                    fontFamily='inherit'
                  >
                    {b.value}
                  </text>
                  <text
                    x={x + w / 2}
                    y={CHART_HEIGHT - 4}
                    textAnchor='middle'
                    fill='currentColor'
                    opacity={0.65}
                    fontWeight={500}
                    fontSize={9}
                    fontFamily='inherit'
                  >
                    {b.label.length > 10 ? b.label.slice(0, 8) + '…' : b.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </Box>

        {/* Mini legend row */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            pt: 0.5,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          {bars.map((b, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '2px', flexShrink: 0, bgcolor: b.color }} />
              <Typography noWrap sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
                {b.label}
                <Typography component='span' sx={{ fontSize: '0.7rem', fontWeight: 800, color: 'text.primary', ml: 0.3 }}>
                  {b.value}
                </Typography>
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}
