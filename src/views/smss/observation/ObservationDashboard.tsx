'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { ObservationStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { PieChart, Pie, Cell, ResponsiveContainer } from '@/libs/Recharts'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildObservationStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const ObservationDashboard = () => {
  const t = useObservationTranslations()
  const [data, setData] = useState<ObservationStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildObservationStatisticsExcelSheets(data), [data])

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get(ENDPOINT_PATHS.observation.statistics)
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const openObservations = (data?.newCount ?? 0) + (data?.inProgressCount ?? 0)
  const closedObservations = (data?.completedCount ?? 0) + (data?.closedCount ?? 0)
  const safeObservations = (data?.suggestionCount ?? 0) + (data?.questionCount ?? 0) + (data?.generalCount ?? 0)
  const unsafeObservations = (data?.hazardCount ?? 0) + (data?.incidentCount ?? 0) + (data?.complaintCount ?? 0)
  const total = data?.totalObservations || 1

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ pb: 6 }}>
        <DashboardToolbar
          title={t?.dashboard?.title ?? 'Observation Management'}
          subtitle={t?.dashboard?.subtitle ?? 'Safety observations, unsafe conditions, and resolution tracking'}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='observation-statistics'
        />

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: t?.dashboard?.totalObservations ?? 'Total Observations', value: data?.totalObservations ?? 0, icon: 'ri-eye-line', color: '#008FFB' },
          { label: t?.dashboard?.openObservations ?? 'Open Observations', value: openObservations, icon: 'ri-error-warning-line', color: '#FEB019' },
          { label: t?.dashboard?.closedObservations ?? 'Closed Observations', value: closedObservations, icon: 'ri-checkbox-circle-line', color: '#00E396' },
          { label: t?.dashboard?.safeObservations ?? 'Safe Observations', value: safeObservations, icon: 'ri-shield-check-line', color: '#00E396' },
          { label: t?.dashboard?.unsafeObservations ?? 'Unsafe Observations', value: unsafeObservations, icon: 'ri-alert-line', color: '#FF4560' }
        ].map(card => (
          <Grid key={card.label as string} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={t?.dashboard?.statusBreakdown ?? 'Observation Status Breakdown'} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                (() => {
                  const items = [
                    { label: t?.dashboard?.safeObservations ?? 'Safe Observations', value: safeObservations, color: '#00E396' },
                    { label: t?.dashboard?.unsafeObservations ?? 'Unsafe Observations', value: unsafeObservations, color: '#FF4560' },
                    { label: t?.dashboard?.openObservations ?? 'Open', value: openObservations, color: '#FEB019' },
                    { label: t?.dashboard?.closedObservations ?? 'Closed', value: closedObservations, color: '#008FFB' },
                    { label: t?.dashboard?.overdueObservations ?? 'Overdue', value: data?.overdueCount ?? 0, color: '#775DD0' },
                    { label: t?.dashboard?.rejectedObservations ?? 'Rejected', value: data?.rejectedCount ?? 0, color: '#F06292' }
                  ].filter(item => item.value > 0)

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center' }}>
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={items.map(({ label, value }) => ({ name: label, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {items.map(item => (
                              <Cell key={item.label} fill={item.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(items.length, 2)}, 1fr)`, gap: 1.5, maxWidth: 420 }}>
                        {items.map(item => (
                          <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500} noWrap>{item.label}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                              {item.value}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((item.value / total) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )
                })()
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={t?.dashboard?.safetyCultureTitle ?? 'Safety Culture Indicator'} />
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
                        safeObservations / total > 0.7
                          ? '#00E396'
                          : safeObservations / total > 0.4
                            ? '#FEB019'
                            : '#FF4560'
                      }
                    >
                      {Math.round((safeObservations / total) * 100)}%
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      {t?.dashboard?.safeObservationRate ?? 'Safe Observation Rate'}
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
                      {safeObservations}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.safe ?? 'Safe'}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#FF456015', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#FF4560'>
                      {unsafeObservations}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.unsafe ?? 'Unsafe'}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#008FFB15', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#008FFB'>
                      {closedObservations}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.resolved ?? 'Resolved'}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: '#775DD015', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#775DD0'>
                      {data?.averageResolutionDays?.toFixed(1) ?? '0.0'}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.avgResolutionDays ?? 'Avg Resolution Days'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Observations by Type */}
      <Grid container spacing={4} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={t?.dashboard?.observationsByType ?? 'Observations by Type'} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                (() => {
                  const typeData = Object.entries(data?.observationsByType ?? {}).filter(([, v]) => v > 0)
                  const typeTotal = typeData.reduce((sum, [, v]) => sum + v, 0) || 1

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
                      <ResponsiveContainer width={200} height={200}>
                        <PieChart>
                          <Pie
                            data={typeData.map(([name, value]) => ({ name, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {typeData.map(([name], i) => (
                              <Cell key={name} fill={['#008FFB', '#00E396', '#FEB019', '#FF4560', '#775DD0', '#F06292', '#2CD9C5', '#8C57FF'][i % 8]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5, maxWidth: 500 }}>
                        {typeData.map(([type, count], i) => (
                          <Box key={type} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: ['#008FFB', '#00E396', '#FEB019', '#FF4560', '#775DD0', '#F06292', '#2CD9C5', '#8C57FF'][i % 8], flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500} noWrap>{type}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                              {count}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((count / typeTotal) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  )
                })()
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default ObservationDashboard
