'use client'

import { Card, CardContent, Box, Typography, Avatar, LinearProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: number
  inProgress: number
  closed: number
}

const color = '#008FFB'
const gradient = 'linear-gradient(135deg,#008FFB,#4DB8FF)'

export const TasksChart = ({ open, inProgress, closed }: Props) => {
  const dictionary = useDictionary()
  const d = dictionary['dashboard']
  const total = open + inProgress + closed

  const rows = [
    { label: d.tasksStatus.categories[0], value: open, c: '#FEB019' },
    { label: d.tasksStatus.categories[1], value: inProgress, c: '#008FFB' },
    { label: d.tasksStatus.categories[2], value: closed, c: '#00E396' }
  ]

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
        <i className='ri-task-line' style={{ fontSize: 96, color }} />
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
            <i className='ri-task-line' style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {d.tasksStatus.title}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {d.tasksStatus.name}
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
            {total}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {d.tasksStatus.name}
          </Typography>
        </Box>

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

        <Box sx={{ mt: 2 }}>
          {rows.map(b => {
            const p = total > 0 ? Math.round((b.value / total) * 100) : 0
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
