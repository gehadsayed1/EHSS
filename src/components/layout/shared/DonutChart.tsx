'use client'

import { Card, CardContent, Box, Typography, Avatar, LinearProgress } from '@mui/material'

type Props = {
  labels: string[]
  title: string
  series: number[]
  colors?: string[]
  icon?: string
  subtitle?: string
}

const defaultColors = ['#008FFB', '#00E396', '#FEB019', '#FF4560', '#775DD0']

export const DonutChart = ({
  labels,
  title,
  series,
  colors = defaultColors,
  icon = 'ri-pie-chart-2-line',
  subtitle
}: Props) => {
  const total = series.reduce((a, b) => a + b, 0)
  const mainColor = colors[0] ?? '#008FFB'
  const gradient = `linear-gradient(135deg,${mainColor},${mainColor}CC)`

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${mainColor}20` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
        <i className={icon} style={{ fontSize: 96, color: mainColor }} />
      </Box>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 50,
              height: 50,
              borderRadius: '14px',
              background: gradient,
              boxShadow: `0 8px 20px ${mainColor}35`,
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant='caption' color='text.secondary'>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg,${mainColor}0D,${mainColor}05)`,
            border: '1px solid',
            borderColor: `${mainColor}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant='h3' fontWeight={900} color={mainColor} lineHeight={1}>
            {total}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {title}
          </Typography>
        </Box>

        {labels.map((label, i) => (
          <Box
            key={label}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              py: 0.5,
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='caption' color='text.secondary'>
              {label}
            </Typography>
            <Typography variant='caption' fontWeight={700} color={colors[i] ?? mainColor}>
              {series[i] ?? 0}
            </Typography>
          </Box>
        ))}

        <Box sx={{ mt: 2 }}>
          {labels.map((label, i) => {
            const p = total > 0 ? Math.round(((series[i] ?? 0) / total) * 100) : 0
            const c = colors[i] ?? mainColor
            return (
              <Box key={label} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                  <Typography variant='caption' color='text.secondary'>
                    {label}
                  </Typography>
                  <Typography variant='caption' fontWeight={700} color={c}>
                    {series[i] ?? 0}{' '}
                    <Typography component='span' variant='caption' color='text.disabled'>
                      ({p}%)
                    </Typography>
                  </Typography>
                </Box>
                <LinearProgress
                  variant='determinate'
                  value={p}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: 'action.hover',
                    '& .MuiLinearProgress-bar': { bgcolor: c, borderRadius: 3 }
                  }}
                />
              </Box>
            )
          })}
        </Box>
      </CardContent>
    </Card>
  )
}
