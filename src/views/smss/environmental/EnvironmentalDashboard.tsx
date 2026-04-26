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
import type { EnvironmentalStatistics } from '@/server/queries/dashboardStatisticsQueries'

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

const EnvironmentalDashboard = () => {
  const [data, setData] = useState<EnvironmentalStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Environmental/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const readingTotal = (data?.compliantReadings ?? 0) + (data?.nonCompliantReadings ?? 0) || 1
  const complianceRate = Math.round(((data?.compliantReadings ?? 0) / readingTotal) * 100)

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#00E39615',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-leaf-line' style={{ fontSize: 26, color: '#00E396' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Environmental Monitoring
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Compliance readings, monitoring points, and environmental health
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Readings', value: data?.totalReadings ?? 0, icon: 'ri-leaf-line', color: '#00E396' },
          {
            label: 'Compliant Readings',
            value: data?.compliantReadings ?? 0,
            icon: 'ri-shield-check-line',
            color: '#00E396'
          },
          {
            label: 'Non-Compliant',
            value: data?.nonCompliantReadings ?? 0,
            icon: 'ri-close-circle-line',
            color: '#FF4560'
          },
          {
            label: 'Active Monitoring Points',
            value: data?.activeMonitoringPoints ?? 0,
            icon: 'ri-map-pin-line',
            color: '#775DD0'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Compliance Rate' />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                {loading ? (
                  <Skeleton width={120} height={100} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography
                      variant='h1'
                      fontWeight={800}
                      color={complianceRate >= 80 ? '#00E396' : complianceRate >= 60 ? '#FEB019' : '#FF4560'}
                      sx={{ fontSize: '4rem' }}
                    >
                      {complianceRate}%
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      Environmental Compliance Rate
                    </Typography>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title='Readings Breakdown' />
            <CardContent>
              {loading ? (
                [1, 2, 3].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow
                    label='Compliant Readings'
                    value={data?.compliantReadings ?? 0}
                    total={readingTotal}
                    color='#00E396'
                  />
                  <ProgressRow
                    label='Non-Compliant Readings'
                    value={data?.nonCompliantReadings ?? 0}
                    total={readingTotal}
                    color='#FF4560'
                  />
                  <Box
                    sx={{
                      mt: 3,
                      p: 2,
                      bgcolor: 'action.hover',
                      borderRadius: 2,
                      display: 'flex',
                      justifyContent: 'space-around'
                    }}
                  >
                    <Box sx={{ textAlign: 'center' }}>
                      {loading ? (
                        <Skeleton width={50} height={32} />
                      ) : (
                        <Typography variant='h5' fontWeight={700} color='primary.main'>
                          {data?.totalReadings ?? 0}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.secondary'>
                        Total Readings
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'center' }}>
                      {loading ? (
                        <Skeleton width={50} height={32} />
                      ) : (
                        <Typography variant='h5' fontWeight={700} color='#775DD0'>
                          {data?.activeMonitoringPoints ?? 0}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.secondary'>
                        Active Points
                      </Typography>
                    </Box>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default EnvironmentalDashboard
