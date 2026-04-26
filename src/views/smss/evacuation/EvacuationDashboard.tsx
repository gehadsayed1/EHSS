'use client'

import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import LinearProgress from '@mui/material/LinearProgress'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { EvacuationStatistics } from '@/server/queries/dashboardStatisticsQueries'

const ProgressRow = ({
  label,
  value,
  total,
  color
}: {
  label: string
  value: number
  total: number
  color: string
}) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant='body2'>{label}</Typography>
        <Typography variant='body2' fontWeight={600}>
          {value}{' '}
          <Typography component='span' variant='caption' color='text.secondary'>
            ({pct}%)
          </Typography>
        </Typography>
      </Box>
      <LinearProgress
        variant='determinate'
        value={pct}
        sx={{
          height: 8,
          borderRadius: 4,
          bgcolor: 'action.hover',
          '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 }
        }}
      />
    </Box>
  )
}

const EvacuationDashboard = () => {
  const [data, setData] = useState<EvacuationStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Evacuation/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const drillTotal = (data?.completedDrills ?? 0) + (data?.pendingDrills ?? 0) || 1

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#FEB01915',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-run-line' style={{ fontSize: 26, color: '#FEB019' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Evacuation Management
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Drill scheduling, execution, and participant tracking
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Drills', value: data?.totalDrills ?? 0, icon: 'ri-run-line', color: '#FEB019' },
          {
            label: 'Completed Drills',
            value: data?.completedDrills ?? 0,
            icon: 'ri-check-double-line',
            color: '#00E396'
          },
          { label: 'Pending Drills', value: data?.pendingDrills ?? 0, icon: 'ri-time-line', color: '#FF4560' },
          { label: 'Total Participants', value: data?.totalParticipants ?? 0, icon: 'ri-group-line', color: '#008FFB' },
          {
            label: 'Avg. Evacuation Time',
            value: `${data?.averageEvacuationTime ?? 0} min`,
            icon: 'ri-timer-line',
            color: '#775DD0'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Drill Health + Time Metric */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title='Drill Completion Rate' />
            <CardContent>
              {loading ? (
                [1, 2].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow
                    label='Completed Drills'
                    value={data?.completedDrills ?? 0}
                    total={drillTotal}
                    color='#00E396'
                  />
                  <ProgressRow
                    label='Pending Drills'
                    value={data?.pendingDrills ?? 0}
                    total={drillTotal}
                    color='#FF4560'
                  />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Key Metrics' />
            <CardContent>
              <Grid container spacing={3}>
                {[
                  {
                    label: 'Total Participants',
                    value: data?.totalParticipants ?? 0,
                    color: '#008FFB',
                    icon: 'ri-group-line'
                  },
                  {
                    label: 'Avg. Evacuation Time (min)',
                    value: data?.averageEvacuationTime ?? 0,
                    color: '#775DD0',
                    icon: 'ri-timer-line'
                  }
                ].map(m => (
                  <Grid key={m.label} size={{ xs: 6 }}>
                    <Box sx={{ p: 3, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          bgcolor: `${m.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mx: 'auto',
                          mb: 1
                        }}
                      >
                        <i className={m.icon} style={{ fontSize: 20, color: m.color }} />
                      </Box>
                      {loading ? (
                        <Skeleton width={60} height={32} sx={{ mx: 'auto' }} />
                      ) : (
                        <Typography variant='h4' fontWeight={700} color={m.color}>
                          {m.value}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.secondary'>
                        {m.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default EvacuationDashboard
