'use client'

import { Card, CardContent, Box, Typography, Avatar, LinearProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  expired: number
  expiringSoon: number
}

const color = '#FF4560'
const gradient = 'linear-gradient(135deg,#FF4560,#FF7B8A)'

export const LicensesChart = ({ expired, expiringSoon }: Props) => {
  const dictionary = useDictionary()
  const d = dictionary['navigation'].dashboardComps
  const total = expired + expiringSoon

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
        <i className='ri-file-shield-line' style={{ fontSize: 96, color }} />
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
            <i className='ri-file-shield-line' style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {d.licenses_status}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {d.expiring_soon} & {d.expired}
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
            {d.licenses_status}
          </Typography>
        </Box>

        {[
          { label: d.expired, value: expired, c: '#FF4560' },
          { label: d.expiring_soon, value: expiringSoon, c: '#FEB019' }
        ].map(r => (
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
          {[
            { label: d.expired, value: expired, c: '#FF4560' },
            { label: d.expiring_soon, value: expiringSoon, c: '#FEB019' }
          ].map(b => {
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
