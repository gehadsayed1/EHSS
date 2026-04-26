'use client'

import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { ReportsStatistics } from '@/server/queries/dashboardStatisticsQueries'

const ReportsDashboard = () => {
  const [data, setData] = useState<ReportsStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Reports/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const extraEntries = data
    ? Object.entries(data).filter(([k]) => !['totalReports', 'generatedThisMonth', 'scheduledReports'].includes(k))
    : []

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
            <i className='ri-file-chart-line' style={{ fontSize: 26, color: '#008FFB' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Reports Management
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Generated reports, scheduled reports, and reporting activity
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Reports', value: data?.totalReports ?? 0, icon: 'ri-file-chart-line', color: '#008FFB' },
          {
            label: 'Generated This Month',
            value: data?.generatedThisMonth ?? 0,
            icon: 'ri-calendar-line',
            color: '#00E396'
          },
          {
            label: 'Scheduled Reports',
            value: data?.scheduledReports ?? 0,
            icon: 'ri-calendar-schedule-line',
            color: '#775DD0'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {extraEntries.length > 0 && (
        <Grid container spacing={4} sx={{ mb: 4 }}>
          {extraEntries.map(([key, value]) => (
            <Grid key={key} size={{ xs: 12, sm: 6, md: 3 }}>
              <ModuleStatCard
                label={key.replace(/([A-Z])/g, ' $1').trim()}
                value={typeof value === 'number' ? value : String(value)}
                icon='ri-bar-chart-line'
                color='#FEB019'
                loading={loading}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Reporting Activity' />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {[
                  {
                    label: 'Total Reports Generated',
                    value: data?.totalReports ?? 0,
                    icon: 'ri-file-chart-line',
                    color: '#008FFB'
                  },
                  {
                    label: 'Generated This Month',
                    value: data?.generatedThisMonth ?? 0,
                    icon: 'ri-calendar-line',
                    color: '#00E396'
                  },
                  {
                    label: 'Scheduled for Future',
                    value: data?.scheduledReports ?? 0,
                    icon: 'ri-calendar-schedule-line',
                    color: '#775DD0'
                  }
                ].map(item => (
                  <Box
                    key={item.label}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 3,
                      p: 2,
                      bgcolor: 'action.hover',
                      borderRadius: 2
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 2,
                        bgcolor: `${item.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className={item.icon} style={{ fontSize: 20, color: item.color }} />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='body2' color='text.secondary'>
                        {item.label}
                      </Typography>
                    </Box>
                    {loading ? (
                      <Skeleton width={50} height={28} />
                    ) : (
                      <Typography variant='h5' fontWeight={700} color={item.color}>
                        {item.value}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Monthly Generation Rate' />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                {loading ? (
                  <Skeleton width={120} height={80} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography variant='h2' fontWeight={800} color='#008FFB' sx={{ fontSize: '3.5rem' }}>
                      {data?.generatedThisMonth ?? 0}
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      Reports This Month
                    </Typography>
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                      <Typography variant='body2' color='text.secondary'>
                        <strong>{data?.scheduledReports ?? 0}</strong> reports scheduled ·{' '}
                        <strong>{data?.totalReports ?? 0}</strong> total generated
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ReportsDashboard
