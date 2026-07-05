'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { EnvironmentalStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { PieChart, Pie, Cell, ResponsiveContainer } from '@/libs/Recharts'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildEnvironmentalStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const EnvironmentalDashboard = () => {
  const t = useEnvironmentalTranslations()
  const [data, setData] = useState<EnvironmentalStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildEnvironmentalStatisticsExcelSheets(data), [data])

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get(ENDPOINT_PATHS.operationsSafety.environmental.statistics.overview)
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const caseTotal = data?.totalCases || 1
  const reqTotal = data?.totalRequirements || 1
  const complianceRate = data?.completionPercentage ?? 0

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ pb: 6 }}>
        <DashboardToolbar
          title={t?.dashboard?.title ?? 'Environmental Monitoring'}
          subtitle={t?.dashboard?.subtitle ?? 'Environmental cases, requirements tracking, and compliance health'}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='environmental-statistics'
        />

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          {
            label: t?.dashboard?.totalCases ?? 'Total Cases',
            value: data?.totalCases ?? 0,
            icon: 'ri-leaf-line',
            color: '#008FFB'
          },
          {
            label: t?.dashboard?.completedCases ?? 'Completed Cases',
            value: data?.completedCases ?? 0,
            icon: 'ri-shield-check-line',
            color: '#00E396'
          },
          {
            label: t?.dashboard?.totalRequirements ?? 'Total Requirements',
            value: data?.totalRequirements ?? 0,
            icon: 'ri-file-list-3-line',
            color: '#775DD0'
          },
          {
            label: t?.dashboard?.approvedRequirements ?? 'Approved Requirements',
            value: data?.approvedRequirements ?? 0,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          }
        ].map(card => (
          <Grid key={card.label as string} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={t?.dashboard?.overallComplianceRate ?? 'Overall Compliance Rate'} />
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
                      {t?.dashboard?.environmentalComplianceRate ?? 'Environmental Compliance Rate'}
                    </Typography>
                  </>
                )}
              </Box>
              <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='primary.main'>
                      {data?.requirementsCompletionPercentage ?? 0}%
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.requirementsCompletion ?? 'Requirements Completion'}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='error.main'>
                      {data?.overdueRequirements ?? 0}
                    </Typography>
                  )}
                  <Typography variant='caption' color='text.secondary'>
                    {t?.dashboard?.overdueRequirements ?? 'Overdue Requirements'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={t?.dashboard?.statusBreakdown ?? 'Status Breakdown'} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 2 }}>
                      {t?.dashboard?.casesDistribution ?? 'Cases Distribution'}
                    </Typography>
                    {(() => {
                      const items = [
                        { label: t?.dashboard?.open ?? 'Open', value: data?.openCases ?? 0, color: '#FEB019' },
                        {
                          label: t?.dashboard?.inProgress ?? 'In Progress',
                          value: data?.inProgressCases ?? 0,
                          color: '#008FFB'
                        },
                        {
                          label: t?.dashboard?.completed ?? 'Completed',
                          value: data?.completedCases ?? 0,
                          color: '#00E396'
                        },
                        { label: t?.dashboard?.closed ?? 'Closed', value: data?.closedCases ?? 0, color: '#775DD0' }
                      ].filter(item => item.value > 0)

                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center' }}>
                          <ResponsiveContainer width={150} height={150}>
                            <PieChart>
                              <Pie
                                data={items.map(({ label, value }) => ({ name: label, value }))}
                                dataKey='value'
                                nameKey='name'
                                innerRadius={45}
                                outerRadius={65}
                                paddingAngle={3}
                              >
                                {items.map(item => (
                                  <Cell key={item.label} fill={item.color} />
                                ))}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <Box
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: `repeat(${Math.min(items.length, 2)}, 1fr)`,
                              gap: 1,
                              maxWidth: 300
                            }}
                          >
                            {items.map(item => (
                              <Box
                                key={item.label}
                                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: '50%',
                                      bgcolor: item.color,
                                      flexShrink: 0
                                    }}
                                  />
                                  <Typography variant='caption' fontWeight={500} noWrap>
                                    {item.label}
                                  </Typography>
                                </Box>
                                <Typography variant='caption' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                                  {item.value}
                                  <Typography
                                    component='span'
                                    variant='caption'
                                    color='text.secondary'
                                    sx={{ ml: 0.5 }}
                                  >
                                    ({Math.round((item.value / caseTotal) * 100)}%)
                                  </Typography>
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      )
                    })()}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 2 }}>
                      {t?.dashboard?.requirementsDistribution ?? 'Requirements Distribution'}
                    </Typography>
                    {(() => {
                      const items = [
                        { label: t?.dashboard?.open ?? 'Open', value: data?.openRequirements ?? 0, color: '#FEB019' },
                        {
                          label: t?.dashboard?.inProgress ?? 'In Progress',
                          value: data?.inProgressRequirements ?? 0,
                          color: '#775DD0'
                        },
                        {
                          label: t?.dashboard?.completed ?? 'Completed',
                          value: data?.completedRequirements ?? 0,
                          color: '#008FFB'
                        },
                        {
                          label: t?.dashboard?.approved ?? 'Approved',
                          value: data?.approvedRequirements ?? 0,
                          color: '#00E396'
                        },
                        {
                          label: t?.dashboard?.overdue ?? 'Overdue',
                          value: data?.overdueRequirements ?? 0,
                          color: '#FF4560'
                        }
                      ].filter(item => item.value > 0)

                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'center' }}>
                          <ResponsiveContainer width={150} height={150}>
                            <PieChart>
                              <Pie
                                data={items.map(({ label, value }) => ({ name: label, value }))}
                                dataKey='value'
                                nameKey='name'
                                innerRadius={45}
                                outerRadius={65}
                                paddingAngle={3}
                              >
                                {items.map(item => (
                                  <Cell key={item.label} fill={item.color} />
                                ))}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <Box
                            sx={{
                              display: 'grid',
                              gridTemplateColumns: `repeat(${Math.min(items.length, 2)}, 1fr)`,
                              gap: 1,
                              maxWidth: 300
                            }}
                          >
                            {items.map(item => (
                              <Box
                                key={item.label}
                                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: '50%',
                                      bgcolor: item.color,
                                      flexShrink: 0
                                    }}
                                  />
                                  <Typography variant='caption' fontWeight={500} noWrap>
                                    {item.label}
                                  </Typography>
                                </Box>
                                <Typography variant='caption' fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                                  {item.value}
                                  <Typography
                                    component='span'
                                    variant='caption'
                                    color='text.secondary'
                                    sx={{ ml: 0.5 }}
                                  >
                                    ({Math.round((item.value / reqTotal) * 100)}%)
                                  </Typography>
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        </Box>
                      )
                    })()}
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Cases by Type */}
      <Grid container spacing={4} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={t?.charts?.casesByType ?? 'Cases by Type'} />
            <CardContent>
              {loading
                ? [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
                : (() => {
                    const typeData = Object.entries(data?.casesByType ?? {}).filter(([, v]) => v > 0)
                    const typeTotal = typeData.reduce((sum, [, v]) => sum + v, 0) || 1

                    return (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          justifyContent: 'center',
                          flexWrap: 'wrap'
                        }}
                      >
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
                                <Cell
                                  key={name}
                                  fill={
                                    [
                                      '#008FFB',
                                      '#00E396',
                                      '#FEB019',
                                      '#FF4560',
                                      '#775DD0',
                                      '#F06292',
                                      '#2CD9C5',
                                      '#8C57FF'
                                    ][i % 8]
                                  }
                                />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5, maxWidth: 500 }}>
                          {typeData.map(([type, count], i) => (
                            <Box
                              key={type}
                              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                <Box
                                  sx={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: '50%',
                                    bgcolor: [
                                      '#008FFB',
                                      '#00E396',
                                      '#FEB019',
                                      '#FF4560',
                                      '#775DD0',
                                      '#F06292',
                                      '#2CD9C5',
                                      '#8C57FF'
                                    ][i % 8],
                                    flexShrink: 0
                                  }}
                                />
                                <Typography variant='body2' fontWeight={500} noWrap>
                                  {type}
                                </Typography>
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
                  })()}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default EnvironmentalDashboard
