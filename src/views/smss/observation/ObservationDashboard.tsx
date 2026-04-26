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
import type { ObservationStatistics } from '@/server/queries/dashboardStatisticsQueries'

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

const ObservationDashboard = () => {
  const [data, setData] = useState<ObservationStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Observation/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = data?.totalObservations || 1

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#008FFB15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-eye-line' style={{ fontSize: 26, color: '#008FFB' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Observation Management
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Safety observations, unsafe conditions, and resolution tracking
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Observations', value: data?.totalObservations ?? 0, icon: 'ri-eye-line', color: '#008FFB' },
          {
            label: 'Open Observations',
            value: data?.openObservations ?? 0,
            icon: 'ri-error-warning-line',
            color: '#FEB019'
          },
          {
            label: 'Closed Observations',
            value: data?.closedObservations ?? 0,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          },
          {
            label: 'Safe Observations',
            value: data?.safeObservations ?? 0,
            icon: 'ri-shield-check-line',
            color: '#00E396'
          },
          {
            label: 'Unsafe Observations',
            value: data?.unsafeObservations ?? 0,
            icon: 'ri-alert-line',
            color: '#FF4560'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title='Observation Status Breakdown' />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow
                    label='Safe Observations'
                    value={data?.safeObservations ?? 0}
                    total={total}
                    color='#00E396'
                  />
                  <ProgressRow
                    label='Unsafe Observations'
                    value={data?.unsafeObservations ?? 0}
                    total={total}
                    color='#FF4560'
                  />
                  <ProgressRow label='Open' value={data?.openObservations ?? 0} total={total} color='#FEB019' />
                  <ProgressRow label='Closed' value={data?.closedObservations ?? 0} total={total} color='#008FFB' />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Safety Culture Indicator' />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 2 }}>
                {loading ? (
                  <Skeleton width={120} height={80} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography
                      variant='h2'
                      fontWeight={800}
                      color={
                        (data?.safeObservations ?? 0) / total > 0.7
                          ? '#00E396'
                          : (data?.safeObservations ?? 0) / total > 0.4
                            ? '#FEB019'
                            : '#FF4560'
                      }
                    >
                      {Math.round(((data?.safeObservations ?? 0) / total) * 100)}%
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      Safe Observation Rate
                    </Typography>
                  </>
                )}
              </Box>
              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#00E39615', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#00E396'>
                      {data?.safeObservations ?? 0}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    Safe
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#FF456015', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#FF4560'>
                      {data?.unsafeObservations ?? 0}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    Unsafe
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#008FFB15', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#008FFB'>
                      {data?.closedObservations ?? 0}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    Resolved
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ObservationDashboard
