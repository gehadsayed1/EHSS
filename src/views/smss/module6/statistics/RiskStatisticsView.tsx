'use client'

import { useEffect, useState, useRef } from 'react'

import dynamic from 'next/dynamic'

import { Box, Card, CardContent, CardHeader, Grid, LinearProgress, Skeleton, Typography } from '@mui/material'
import type { ApexOptions } from 'apexcharts'

import { getRiskStatistics } from '@/services/riskService'
import type { RiskStatisticsResponse } from '@/services/riskService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildRiskStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

// ─── Stat Card ────────────────────────────────────────────────────────────────

type StatCardProps = { label: string; value: number; icon: string; color: string; loading: boolean }

const StatCard = ({ label, value, icon, color, loading }: StatCardProps) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3, '&:last-child': { pb: 3 } }}>
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: 2,
          bgcolor: `${color}18`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 26, color }} />
      </Box>
      <Box>
        {loading ? (
          <>
            <Skeleton width={60} height={32} />
            <Skeleton width={100} height={18} />
          </>
        ) : (
          <>
            <Typography variant='h4' fontWeight={700} lineHeight={1.2}>
              {value ?? 0}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {label}
            </Typography>
          </>
        )}
      </Box>
    </CardContent>
  </Card>
)

// ─── Progress Row ─────────────────────────────────────────────────────────────

type ProgressRowProps = { label: string; value: number; total: number; color: string }

const ProgressRow = ({ label, value, total, color }: ProgressRowProps) => {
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

const ChartSkeleton = ({ height = 280 }: { height?: number }) => (
  <Box sx={{ p: 2 }}>
    <Skeleton variant='rectangular' width='100%' height={height} sx={{ borderRadius: 2 }} />
  </Box>
)

// ─── Main View ────────────────────────────────────────────────────────────────

type RiskStatisticsViewProps = {

  /**
   * Optional server-side pre-fetched statistics.
   * When provided, the component skips its own initial fetch and renders
   * immediately with data — no loading skeleton on first visit.
   * The getRiskStatistics() import is kept for future manual refresh support.
   */
  initialData?: RiskStatisticsResponse
}

const RiskStatisticsView = ({ initialData }: RiskStatisticsViewProps = {}) => {
  const t = useRiskTranslations()
  const s = t?.statistics
  const printRef = useRef<DashboardPrintButtonHandle>(null)

  const [data, setData] = useState<RiskStatisticsResponse | null>(initialData ?? null)
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialData) return
    getRiskStatistics()
      .then(setData)
      .catch(() => setError(s?.loadFailed ?? '...'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Donut: Risks by Status ──────────────────────────────────────────────────
  const statusItems =
    data?.risksByStatus && typeof data.risksByStatus === 'object' ? Object.entries(data.risksByStatus) : []

  const statusSeries = statusItems.map(([, v]) => v)
  const statusLabels = statusItems.map(([k]) => k)

  const donutOptions: ApexOptions = {
    chart: { type: 'donut' },
    labels: statusLabels,
    colors: ['#FF4560', '#FEB019', '#00E396', '#008FFB', '#775DD0'],
    legend: { position: 'bottom', fontSize: '13px' },
    dataLabels: { enabled: true, formatter: (val: number) => `${Math.round(val)}%` },
    plotOptions: { pie: { donut: { size: '65%' } } },
    stroke: { width: 0 },
    tooltip: { y: { formatter: (val: number) => `${val} ${s?.tooltip?.risks?.replace('{value}', '') ?? ''}`.trim() } }
  }

  // ── Bar: Risks by Level ─────────────────────────────────────────────────────
  // Build color map from both EN and AR enum labels so chart colors work in both locales
  const LEVEL_COLORS_BY_INDEX: Record<string, string> = {
    '0': '#00E396', // Low
    '1': '#FEB019', // Medium
    '2': '#FF4560', // High
    '3': '#7B0000' // Very High
  }

  // Build a label→color map using the current locale's enum translations
  const levelColors: Record<string, string> = {}

  if (t?.enums?.riskLevel) {
    Object.entries(t.enums.riskLevel).forEach(([idx, label]) => {
      levelColors[label] = LEVEL_COLORS_BY_INDEX[idx] ?? '#008FFB'
    })
  }


  // Always include English fallbacks so the chart works even if API returns EN labels on AR locale
  levelColors['Low'] = '#00E396'
  levelColors['Medium'] = '#FEB019'
  levelColors['High'] = '#FF4560'
  levelColors['Very High'] = '#7B0000'

  const levelEntries =
    data?.risksByLevel && typeof data.risksByLevel === 'object' ? Object.entries(data.risksByLevel) : []

  const levelLabels = levelEntries.map(([k]) => k)
  const levelSeries = levelEntries.map(([, v]) => v)
  const levelBarColors = levelLabels.map(l => levelColors[l] ?? '#008FFB')

  const levelBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 6, columnWidth: '50%', distributed: true } },
    colors: levelBarColors,
    xaxis: { categories: levelLabels, labels: { style: { fontSize: '13px' } } },
    yaxis: { labels: { formatter: (v: number) => String(Math.round(v)) } },
    legend: { show: false },
    dataLabels: { enabled: true },
    grid: { borderColor: 'var(--mui-palette-divider)' },
    tooltip: { y: { formatter: (val: number) => `${val} ${s?.tooltip?.risks?.replace('{value}', '') ?? ''}`.trim() } }
  }

  // ── Horizontal Bar: Risks by Department ────────────────────────────────────
  const deptEntries =
    data?.risksByDepartment && typeof data.risksByDepartment === 'object' ? Object.entries(data.risksByDepartment) : []

  const deptLabels = deptEntries.map(([k]) => k)
  const deptSeries = deptEntries.map(([, v]) => v)

  const deptBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
    colors: ['#008FFB'],
    xaxis: { categories: deptLabels, labels: { formatter: (v: string) => String(Math.round(Number(v))) } },
    dataLabels: { enabled: true },
    grid: { borderColor: 'var(--mui-palette-divider)' },
    tooltip: { y: { formatter: (val: number) => `${val} ${s?.tooltip?.risks?.replace('{value}', '') ?? ''}`.trim() } }
  }

  if (error) {
    return (
      <Box sx={{ p: 6, textAlign: 'center' }}>
        <i className='ri-error-warning-line' style={{ fontSize: 48, color: 'var(--mui-palette-error-main)' }} />
        <Typography color='error' variant='h6' sx={{ mt: 2 }}>
          {error}
        </Typography>
      </Box>
    )
  }

  const cardDefs = [
    { label: s?.cards?.totalRisks, key: 'totalRisks', icon: 'ri-shield-line', color: '#008FFB' },
    { label: s?.cards?.openRisks, key: 'openRisks', icon: 'ri-error-warning-line', color: '#FF4560' },
    { label: s?.cards?.inProgress, key: 'inProgressRisks', icon: 'ri-loader-4-line', color: '#FEB019' },
    { label: s?.cards?.closedRisks, key: 'closedRisks', icon: 'ri-checkbox-circle-line', color: '#00E396' },
    { label: s?.cards?.totalControls, key: 'totalControls', icon: 'ri-shield-check-line', color: '#775DD0' },
    { label: s?.cards?.verifiedControls, key: 'verifiedControls', icon: 'ri-verified-badge-line', color: '#00E396' },
    { label: s?.cards?.totalHazards, key: 'totalHazards', icon: 'ri-alert-line', color: '#FF4560' },
    { label: s?.cards?.totalJSAs, key: 'totalJSAs', icon: 'ri-file-list-3-line', color: '#008FFB' }
  ]

  const excelSheets = buildRiskStatisticsExcelSheets(data)

  return (
    <DashboardPrintButton ref={printRef}>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <DashboardToolbar
        title={s?.title ?? 'Risk Statistics'}
        subtitle={s?.subtitle}
        printRef={printRef}
        excelSheets={excelSheets}
        filename='risk-statistics'
        loading={loading}
        primaryColor='#008FFB'
      />

      {/* ── Summary Cards ── */}
      <Grid container spacing={3}>
        {cardDefs.map(card => (
          <Grid key={card.key} size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={card.label ?? ''}
              value={(data as any)?.[card.key] ?? 0}
              icon={card.icon}
              color={card.color}
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>

      {/* ── Charts Row ── */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={s?.charts?.byStatus} />
            <CardContent>
              {loading ? (
                <ChartSkeleton />
              ) : statusSeries.length > 0 ? (
                <AppReactApexCharts
                  type='donut'
                  height={300}
                  width='100%'
                  series={statusSeries}
                  options={donutOptions}
                />
              ) : (
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>{s?.noData}</Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={s?.charts?.byLevel} />
            <CardContent>
              {loading ? (
                <ChartSkeleton />
              ) : levelSeries.length > 0 ? (
                <AppReactApexCharts
                  type='bar'
                  height={300}
                  width='100%'
                  series={[{ name: s?.cards?.totalRisks ?? '', data: levelSeries }]}
                  options={levelBarOptions}
                />
              ) : (
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>{s?.noData}</Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Department Chart + Metrics ── */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={s?.charts?.byDepartment} />
            <CardContent>
              {loading ? (
                <ChartSkeleton height={320} />
              ) : deptSeries.length > 0 ? (
                <AppReactApexCharts
                  type='bar'
                  height={Math.max(280, deptLabels.length * 44)}
                  width='100%'
                  series={[{ name: s?.cards?.totalRisks ?? '', data: deptSeries }]}
                  options={deptBarOptions}
                />
              ) : (
                <Box sx={{ textAlign: 'center', py: 6, color: 'text.disabled' }}>{s?.noData}</Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
            {/* Controls Verification */}
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
              <CardHeader title={s?.charts?.controlsVerification} />
              <CardContent>
                {loading ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Skeleton height={24} />
                    <Skeleton height={24} />
                    <Skeleton height={24} />
                  </Box>
                ) : (
                  <>
                    <ProgressRow
                      label={s?.progress?.verified ?? ''}
                      value={data?.verifiedControls ?? 0}
                      total={data?.totalControls ?? 0}
                      color='#00E396'
                    />
                    <ProgressRow
                      label={s?.progress?.notVerified ?? ''}
                      value={data?.notVerifiedControls ?? 0}
                      total={data?.totalControls ?? 0}
                      color='#FF4560'
                    />
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                      <Typography variant='h5' fontWeight={700}>
                        {data?.totalControls ?? 0}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {s?.progress?.totalControls}
                      </Typography>
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>

            {/* JSA Summary */}
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
              <CardHeader title={s?.charts?.jsaSummary} />
              <CardContent>
                {loading ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Skeleton height={24} />
                    <Skeleton height={24} />
                    <Skeleton height={24} />
                  </Box>
                ) : (
                  <>
                    <ProgressRow
                      label={s?.progress?.approved ?? ''}
                      value={data?.approvedJSAs ?? 0}
                      total={data?.totalJSAs ?? 0}
                      color='#00E396'
                    />
                    <ProgressRow
                      label={s?.progress?.draft ?? ''}
                      value={data?.draftJSAs ?? 0}
                      total={data?.totalJSAs ?? 0}
                      color='#FEB019'
                    />
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                      <Typography variant='h5' fontWeight={700}>
                        {data?.totalJSAs ?? 0}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {s?.progress?.totalJSAs}
                      </Typography>
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>

      {/* ── Hazards Summary ── */}
      <Grid container spacing={3}>
        {[
          { label: s?.cards?.totalHazards, value: data?.totalHazards ?? 0, icon: 'ri-alert-line', color: '#FF4560' },
          {
            label: s?.cards?.openHazards,
            value: data?.openHazards ?? 0,
            icon: 'ri-error-warning-line',
            color: '#FEB019'
          },
          {
            label: s?.cards?.closedHazards,
            value: data?.closedHazards ?? 0,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 4 }}>
            <StatCard
              label={card.label ?? ''}
              value={card.value}
              icon={card.icon}
              color={card.color}
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default RiskStatisticsView
