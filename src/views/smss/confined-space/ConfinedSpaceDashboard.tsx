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
import type { ConfinedSpaceStatistics } from '@/server/queries/dashboardStatisticsQueries'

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

const ConfinedSpaceDashboard = () => {
  const [data, setData] = useState<ConfinedSpaceStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/ConfinedSpace/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = data?.totalPermits || 1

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
              bgcolor: '#008FFB15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-shield-2-line' style={{ fontSize: 26, color: '#008FFB' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Confined Space Management
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Permit tracking and entry management overview
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* KPI Row */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Permits', value: data?.totalPermits ?? 0, icon: 'ri-file-shield-2-line', color: '#008FFB' },
          {
            label: 'Active Permits',
            value: data?.activePermits ?? 0,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          },
          { label: 'Pending Permits', value: data?.pendingPermits ?? 0, icon: 'ri-time-line', color: '#FEB019' },
          {
            label: 'Expired Permits',
            value: data?.expiredPermits ?? 0,
            icon: 'ri-close-circle-line',
            color: '#FF4560'
          },
          {
            label: 'Completed Permits',
            value: data?.completedPermits ?? 0,
            icon: 'ri-check-double-line',
            color: '#775DD0'
          },
          { label: 'Total Entries', value: data?.totalEntries ?? 0, icon: 'ri-door-open-line', color: '#008FFB' }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Permit Status Breakdown */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title='Permit Status Breakdown' />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label='Active' value={data?.activePermits ?? 0} total={total} color='#00E396' />
                  <ProgressRow label='Pending' value={data?.pendingPermits ?? 0} total={total} color='#FEB019' />
                  <ProgressRow label='Completed' value={data?.completedPermits ?? 0} total={total} color='#775DD0' />
                  <ProgressRow label='Expired' value={data?.expiredPermits ?? 0} total={total} color='#FF4560' />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Entry Summary' />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box
                  sx={{ p: 3, bgcolor: 'action.hover', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 3 }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: '#008FFB15',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <i className='ri-door-open-line' style={{ fontSize: 22, color: '#008FFB' }} />
                  </Box>
                  <Box>
                    {loading ? (
                      <Skeleton width={60} height={32} />
                    ) : (
                      <Typography variant='h4' fontWeight={700}>
                        {data?.totalEntries ?? 0}
                      </Typography>
                    )}
                    <Typography variant='body2' color='text.secondary'>
                      Total Entries Recorded
                    </Typography>
                  </Box>
                </Box>
                <Box
                  sx={{ p: 3, bgcolor: 'action.hover', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 3 }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      bgcolor: '#00E39615',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <i className='ri-shield-check-line' style={{ fontSize: 22, color: '#00E396' }} />
                  </Box>
                  <Box>
                    {loading ? (
                      <Skeleton width={60} height={32} />
                    ) : (
                      <Typography variant='h4' fontWeight={700}>
                        {data?.activePermits ?? 0}
                      </Typography>
                    )}
                    <Typography variant='body2' color='text.secondary'>
                      Currently Active Permits
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ConfinedSpaceDashboard
