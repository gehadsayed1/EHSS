'use client'

/**
 * Reports Dashboard — SSR + CSR hybrid.
 *
 * Receives initialStatistics from the SSR page.
 * Falls back to a client-side fetch if SSR data is unavailable.
 */

import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'

import type { Locale } from '@configs/i18n'
import { getLocalizedUrl } from '@/utils/i18n'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { ReportStatistics } from '@/types/reports'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY , getCategoryForReport } from '@/configs/reportTaxonomy'
import { mapApiTypeToReportCode } from '@/utils/reportTypeMapper'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { ResponsiveContainer, PieChart, Pie, Cell } from '@/libs/Recharts'

interface Props {
  initialStatistics?: ReportStatistics | null
}

const ACCENT = '#008FFB'
const GREEN = '#00E396'
const PURPLE = '#775DD0'
const ORANGE = '#FEB019'

const ReportsDashboard = ({ initialStatistics }: Props) => {
  const router = useRouter()
  const locale = useLocale()
  const t = useReportsTranslations()
  const [data, setData] = useState<ReportStatistics | null>(initialStatistics ?? null)
  const [loading, setLoading] = useState(!initialStatistics)

  // CSR fallback — only fires when SSR did not provide data
  useEffect(() => {
    if (initialStatistics) return
    axiosInstance
      .get(ENDPOINT_PATHS.reports.statistics)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [initialStatistics])

  const nav = (path: string) => router.push(getLocalizedUrl(path, locale as Locale))

  return (
    <Box sx={{ pb: 6 }}>
      {/* Hero Header */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: `${ACCENT}15`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-chart-line' style={{ fontSize: 28, color: ACCENT }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              {t?.dashboard?.title ?? 'Reports Management'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t?.dashboard?.subtitle ?? 'Generated reports, scheduled reports, and reporting activity'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          {
            label: t?.dashboard?.cards?.totalReports ?? 'Total Reports',
            value: data?.totalReports ?? 0,
            icon: 'ri-file-chart-line',
            color: ACCENT
          },
          {
            label: t?.dashboard?.cards?.generatedThisMonth ?? 'Generated This Month',
            value: data?.generatedThisMonth ?? 0,
            icon: 'ri-calendar-line',
            color: GREEN
          },
          {
            label: t?.dashboard?.cards?.activeSchedules ?? 'Active Schedules',
            value: data?.activeSchedules ?? data?.scheduledReports ?? 0,
            icon: 'ri-calendar-schedule-line',
            color: PURPLE
          },
          {
            label: t?.dashboard?.cards?.activeKpis ?? 'Active KPIs',
            value: data?.activeKpis ?? 0,
            icon: 'ri-bar-chart-line',
            color: ORANGE
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        {/* Reporting Activity — Donut Chart */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', height: '100%', borderRadius: '14px' }}
          >
            <CardHeader title={t?.dashboard?.sections?.reportingActivity ?? 'Reporting Activity'} />
            <CardContent>
              {(() => {
                const activityData = [
                  { name: t?.dashboard?.activity?.totalGenerated ?? 'Total Reports Generated', value: data?.totalReports ?? 0, color: ACCENT },
                  { name: t?.dashboard?.activity?.generatedThisMonth ?? 'Generated This Month', value: data?.generatedThisMonth ?? 0, color: GREEN },
                  { name: t?.dashboard?.activity?.totalSchedules ?? 'Total Schedules', value: data?.totalSchedules ?? 0, color: PURPLE },
                  { name: t?.dashboard?.activity?.totalKpis ?? 'Total KPIs Tracked', value: data?.totalKpis ?? 0, color: ORANGE }
                ].filter(d => d.value > 0)

                if (loading) {
                  return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><Skeleton variant='circular' width={180} height={180} /></Box>
                }

                if (activityData.length === 0) {
                  return <Typography variant='body2' color='text.disabled' textAlign='center' py={4}>{t?.dashboard?.sections?.noData ?? 'No data'}</Typography>
                }

                const total = activityData.reduce((s, d) => s + d.value, 0)

                return (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                    <Box sx={{ position: 'relative', width: { xs: 170, sm: 200 }, height: { xs: 170, sm: 200 } }}>
                      <ResponsiveContainer width='100%' height='100%'>
                        <PieChart>
                          <Pie data={activityData} dataKey='value' nameKey='name' cx='50%' cy='50%' innerRadius={58} outerRadius={85} paddingAngle={3} strokeWidth={0}>
                            {activityData.map((entry, i) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                        <Typography fontWeight={800} fontSize='1.4rem' lineHeight={1.1} sx={{ color: 'text.primary' }}>
                          {total}
                        </Typography>
                        <Typography variant='caption' fontWeight={600} sx={{ color: 'text.secondary' }}>
                          {t?.dashboard?.sections?.total ?? 'Total'}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 2, rowGap: 1, mt: 1.5, px: 1 }}>
                      {activityData.map(d => (
                        <Box key={d.name} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Box sx={{ width: 9, height: 9, borderRadius: '4px', bgcolor: d.color, flexShrink: 0 }} />
                          <Typography variant='caption' fontWeight={600} noWrap sx={{ color: 'text.secondary', maxWidth: 120, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                            {d.name}
                          </Typography>
                          <Typography variant='caption' fontWeight={800} sx={{ color: 'text.primary' }}>
                            {d.value}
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

        {/* Monthly Rate */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
            <CardHeader title={t?.dashboard?.sections?.monthlyRate ?? 'Monthly Generation Rate'} />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 3 }}>
                {loading ? (
                  <Skeleton width={120} height={80} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography variant='h2' fontWeight={800} color={ACCENT} sx={{ fontSize: '3.5rem' }}>
                      {data?.generatedThisMonth ?? 0}
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      {t?.dashboard?.sections?.reportsThisMonth ?? 'Reports This Month'}
                    </Typography>
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                      <Typography variant='body2' color='text.secondary'>
                        <strong>{data?.activeSchedules ?? 0}</strong>{' '}
                        {t?.dashboard?.cards?.activeSchedules ?? 'active schedules'} ·{' '}
                        <strong>{data?.totalReports ?? 0}</strong>{' '}
                        {t?.dashboard?.cards?.totalReports ?? 'total generated'}
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* KPI Summary */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
            <CardHeader
              title={t?.dashboard?.sections?.kpiOverview ?? 'KPI Overview'}
              action={
                <PermissionGate permission={PERMISSIONS.REPORTS.KPIS}>
                  <Button
                    size='small'
                    variant='text'
                    onClick={() => nav('/reports/kpis')}
                    sx={{ textTransform: 'none', borderRadius: '6px' }}
                  >
                    {t?.dashboard?.sections?.viewAll ?? 'View All'}
                  </Button>
                </PermissionGate>
              }
            />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>
                    {t?.kpis?.columns?.target ?? 'Total KPIs'}
                  </Typography>
                  {loading ? (
                    <Skeleton width={40} />
                  ) : (
                    <Chip
                      label={data?.totalKpis ?? 0}
                      size='small'
                      sx={{ bgcolor: `${ORANGE}15`, color: ORANGE, fontWeight: 700 }}
                    />
                  )}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant='body2' color='text.secondary'>
                    {t?.dashboard?.cards?.activeKpis ?? 'Active KPIs'}
                  </Typography>
                  {loading ? (
                    <Skeleton width={40} />
                  ) : (
                    <Chip
                      label={data?.activeKpis ?? 0}
                      size='small'
                      sx={{ bgcolor: `${GREEN}15`, color: GREEN, fontWeight: 700 }}
                    />
                  )}
                </Box>
                {data?.kpisByCategory &&
                  Object.keys(data.kpisByCategory).length > 0 &&
                  Object.entries(data.kpisByCategory)
                    .slice(0, 3)
                    .map(([cat, count]) => (
                      <Box key={cat} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant='body2' color='text.secondary'>
                          {cat}
                        </Typography>
                        <Chip label={count as number} size='small' variant='outlined' />
                      </Box>
                    ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Reports by Category — taxonomy + real API data merged */}
        <Grid size={{ xs: 12 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
            <CardHeader
              title={t?.dashboard?.sections?.reportsByCategory ?? 'Reports by Category'}
              subheader={
                <Typography variant='caption' color='text.secondary'>
                  {loading
                    ? (t?.common?.loading ?? 'Loading…')
                    : (t?.dashboard?.sections?.reportsByCategoryHint ??
                      'Generated reports mapped to taxonomy categories')}
                </Typography>
              }
            />
            <CardContent>
              <Grid container spacing={2}>
                {REPORT_TAXONOMY.map(cat => {
                  // Aggregate generated report counts for this category from API data
                  let generatedCount = 0

                  if (data?.reportsByType) {
                    Object.entries(data.reportsByType).forEach(([apiTypeStr, count]) => {
                      const apiType = Number(apiTypeStr)
                      const code = mapApiTypeToReportCode(apiType)

                      if (code) {
                        const reportCat = getCategoryForReport(code)

                        if (reportCat?.key === cat.key) {
                          generatedCount += count as number
                        }
                      }
                    })
                  }

                  return (
                    <Grid key={cat.key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: generatedCount > 0 ? cat.color : 'divider',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          transition: 'border-color 0.15s',
                          '&:hover': { borderColor: cat.color }
                        }}
                      >
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: '10px',
                            bgcolor: `${cat.color}15`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <i className={cat.icon} style={{ fontSize: 18, color: cat.color }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant='body2' fontWeight={700} noWrap>
                            {cat.name}
                          </Typography>
                          <Typography variant='caption' color='text.secondary' noWrap sx={{ display: 'block' }}>
                            {cat.nameAr}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                          {/* Report definitions count */}
                          <Chip
                            label={cat.reports.length}
                            size='small'
                            sx={{ bgcolor: `${cat.color}15`, color: cat.color, fontWeight: 700, minWidth: 28 }}
                          />
                          {/* Generated count from API — only show when data available */}
                          {!loading && generatedCount > 0 && (
                            <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.65rem' }}>
                              {generatedCount} {t?.dashboard?.sections?.generated ?? 'generated'}
                            </Typography>
                          )}
                          {loading && <Skeleton width={32} height={16} />}
                        </Box>
                      </Box>
                    </Grid>
                  )
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ReportsDashboard
