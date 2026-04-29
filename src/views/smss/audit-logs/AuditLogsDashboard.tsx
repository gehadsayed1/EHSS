'use client'

import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'

// Real API response shape for GET /AuditLogs/statistics
interface ActionStat {
  action: string
  count: number
  successCount: number
  failedCount: number
}

interface AuditLogStatsResponse {
  totalLogs: number
  periodFrom: string
  periodTo: string
  statistics: ActionStat[]
}

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

const AuditLogsDashboard = () => {
  const [data, setData] = useState<AuditLogStatsResponse | null>(null)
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

  // Derive totals from the statistics array
  const totalSuccess = data?.statistics?.reduce((sum, s) => sum + s.successCount, 0) ?? 0
  const totalFailed = data?.statistics?.reduce((sum, s) => sum + s.failedCount, 0) ?? 0
  const successRate =
    totalSuccess + totalFailed > 0 ? Math.round((totalSuccess / (totalSuccess + totalFailed)) * 100) : null

  return (
    <Box sx={{ pb: 6 }}>
      {/* ── Header ── */}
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
            {!loading && data && (
              <Typography variant='caption' color='text.disabled'>
                {fmtDate(data.periodFrom)} → {fmtDate(data.periodTo)}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>

      {/* ── KPI cards ── */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label='Total Logs'
            value={data?.totalLogs ?? 0}
            icon='ri-file-list-3-line'
            color='#775DD0'
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label='Successful Actions'
            value={totalSuccess}
            icon='ri-checkbox-circle-line'
            color='#00E396'
            loading={loading}
            subtitle={successRate !== null ? `${successRate}% success rate` : undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label='Failed Actions'
            value={totalFailed}
            icon='ri-error-warning-line'
            color='#FF4560'
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* ── Action distribution + summary ── */}
      <Grid container spacing={4}>
        {/* Action breakdown */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Action Distribution' />
            <CardContent sx={{ pt: 0 }}>
              {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <Box key={i}>
                      <Skeleton width={100} height={16} sx={{ mb: 0.5 }} />
                      <Skeleton width='100%' height={8} sx={{ borderRadius: 4 }} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {data?.statistics?.map(stat => {
                    const successPct = stat.count > 0 ? Math.round((stat.successCount / stat.count) * 100) : 0
                    return (
                      <Box key={stat.action}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant='body2' fontWeight={700} fontFamily='monospace'>
                              {stat.action}
                            </Typography>
                            <Chip
                              label={stat.count.toLocaleString()}
                              size='small'
                              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Typography variant='caption' color='success.main' fontWeight={600}>
                              ✓ {stat.successCount.toLocaleString()}
                            </Typography>
                            {stat.failedCount > 0 && (
                              <Typography variant='caption' color='error.main' fontWeight={600}>
                                ✗ {stat.failedCount.toLocaleString()}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Box sx={{ position: 'relative', height: 6, bgcolor: 'error.lighter', borderRadius: 3 }}>
                          <Box
                            sx={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              height: '100%',
                              width: `${successPct}%`,
                              bgcolor: 'success.main',
                              borderRadius: 3,
                              transition: 'width 0.4s ease'
                            }}
                          />
                        </Box>
                      </Box>
                    )
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Summary */}
        <Grid size={{ xs: 12, md: 5 }}>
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
                    label: 'Successful Actions',
                    value: totalSuccess,
                    icon: 'ri-checkbox-circle-line',
                    color: '#00E396'
                  },
                  { label: 'Failed Actions', value: totalFailed, icon: 'ri-error-warning-line', color: '#FF4560' }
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
                        {item.value.toLocaleString()}
                      </Typography>
                    )}
                  </Box>
                ))}

                {/* Period info */}
                {!loading && data && (
                  <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant='caption' color='text.secondary' display='block' mb={0.5} fontWeight={600}>
                      Tracking Period
                    </Typography>
                    <Typography variant='body2'>
                      {fmtDate(data.periodFrom)} → {fmtDate(data.periodTo)}
                    </Typography>
                  </Box>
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
