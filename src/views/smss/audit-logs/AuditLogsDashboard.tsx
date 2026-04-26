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
import type { AuditLogStatistics } from '@/server/queries/dashboardStatisticsQueries'

const AuditLogsDashboard = () => {
  const [data, setData] = useState<AuditLogStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/AuditLogs/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  // Build dynamic entries from any extra fields returned by the API
  const extraEntries = data
    ? Object.entries(data).filter(([k]) => !['totalLogs', 'todayLogs', 'uniqueUsers'].includes(k))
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
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-list-3-line' style={{ fontSize: 26, color: '#775DD0' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Audit Logs
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              System activity tracking, user actions, and audit trail
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Logs', value: data?.totalLogs ?? 0, icon: 'ri-file-list-3-line', color: '#775DD0' },
          { label: "Today's Logs", value: data?.todayLogs ?? 0, icon: 'ri-calendar-check-line', color: '#008FFB' },
          { label: 'Unique Users', value: data?.uniqueUsers ?? 0, icon: 'ri-user-line', color: '#00E396' }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Extra dynamic stats from API */}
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
            <CardHeader title='Activity Summary' />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {[
                  {
                    label: 'Total System Logs',
                    value: data?.totalLogs ?? 0,
                    icon: 'ri-file-list-3-line',
                    color: '#775DD0'
                  },
                  {
                    label: "Today's Activity",
                    value: data?.todayLogs ?? 0,
                    icon: 'ri-calendar-check-line',
                    color: '#008FFB'
                  },
                  {
                    label: 'Active Users Tracked',
                    value: data?.uniqueUsers ?? 0,
                    icon: 'ri-user-follow-line',
                    color: '#00E396'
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
            <CardHeader title='Daily Activity Rate' />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                {loading ? (
                  <Skeleton width={120} height={80} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography variant='h2' fontWeight={800} color='#775DD0' sx={{ fontSize: '3.5rem' }}>
                      {data?.todayLogs ?? 0}
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      Logs Recorded Today
                    </Typography>
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                      <Typography variant='body2' color='text.secondary'>
                        Out of <strong>{data?.totalLogs ?? 0}</strong> total logs by{' '}
                        <strong>{data?.uniqueUsers ?? 0}</strong> unique users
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

export default AuditLogsDashboard
