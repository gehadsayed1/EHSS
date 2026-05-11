'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'

import type { TrainingStatisticsUI } from '@/services/trainingService'

interface Props {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const color = '#008FFB'
const gradient = 'linear-gradient(135deg,#008FFB,#4DB8FF)'

const SessionsChart = ({ statistics, dictionary }: Props) => {
  const t = dictionary.training?.sessions ?? {}
  const d = dictionary.training?.charts ?? {}
  const total = statistics.totalSessions || 1

  const rows = [
    { label: t.completed ?? 'Completed', value: statistics.sessionsStatus.completed, c: '#00E396' },
    { label: t.inProgress ?? 'In Progress', value: statistics.sessionsStatus.inProgress, c: '#008FFB' },
    { label: t.scheduled ?? 'Scheduled', value: statistics.sessionsStatus.scheduled, c: '#FEB019' },
    { label: t.cancelled ?? 'Cancelled', value: statistics.sessionsStatus.cancelled, c: '#FF4560' }
  ]

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${color}1A` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', top: -8, right: -8, opacity: 0.05, pointerEvents: 'none' }}>
        <i className='ri-calendar-event-line' style={{ fontSize: 110, color }} />
      </Box>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 50,
              height: 50,
              borderRadius: '14px',
              background: gradient,
              boxShadow: `0 8px 20px ${color}35`,
              flexShrink: 0
            }}
          >
            <i className='ri-calendar-event-line' style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {d.sessionsStatus ?? 'Sessions Status'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {d.sessionsByStatus ?? 'Sessions by status'}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg,${color}0D,${color}05)`,
            border: '1px solid',
            borderColor: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>
            {statistics.totalSessions}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {d.sessionsStatus ?? 'Total Sessions'}
          </Typography>
        </Box>

        <Box sx={{ mb: 2 }}>
          {rows.map(r => (
            <Box
              key={r.label}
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
                {r.label}
              </Typography>
              <Typography variant='caption' fontWeight={700} color={r.c}>
                {r.value}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box>
          {rows.map(b => {
            const p = Math.round((b.value / total) * 100)
            return (
              <Box key={b.label} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                  <Typography variant='caption' color='text.secondary'>
                    {b.label}
                  </Typography>
                  <Typography variant='caption' fontWeight={700} color={b.c}>
                    {b.value}{' '}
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
                    '& .MuiLinearProgress-bar': { bgcolor: b.c, borderRadius: 3 }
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

export default SessionsChart
