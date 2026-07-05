'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import LinearProgress from '@mui/material/LinearProgress'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend
} from '@/libs/Recharts'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { EquipmentStatisticsDTO } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildEquipmentStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

const safeNum = (v: number | undefined | null): number =>
  v == null || isNaN(v) || !isFinite(v) ? 0 : v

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
          {safeNum(value)}{' '}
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

const EquipmentDashboard = () => {
  const t = useEquipmentTranslations()
  const d = t.dashboard
  const [data, setData] = useState<EquipmentStatisticsDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildEquipmentStatisticsExcelSheets(data), [data])

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get(ENDPOINT_PATHS.equipment.statistics.overview)
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = safeNum(data?.totalEquipments) || 1
  const outOfServiceTotal = safeNum(data?.damagedCount) + safeNum(data?.expiredCount)
  const dueTotal = safeNum(data?.overdueCalibrations) + safeNum(data?.upcomingPpms)

  const donutData = [
    { name: d.healthScore.ready, value: safeNum(data?.readyCount), color: '#00E396' },
    { name: d.healthScore.needsMaint, value: safeNum(data?.needsMaintenanceCount), color: '#FEB019' },
    { name: d.healthScore.outOfService, value: outOfServiceTotal, color: '#FF4560' }
  ].filter(item => item.value > 0)

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
    if (!active || !payload?.length) return null

    return (
      <Box
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          px: 2,
          py: 1,
          boxShadow: 4
        }}
      >
        <Typography variant='body2' fontWeight={600}>
          {payload[0].name}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {payload[0].value} ({total > 0 ? Math.round((payload[0].value / total) * 100) : 0}%)
        </Typography>
      </Box>
    )
  }

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ pb: 6 }}>
        <DashboardToolbar
          title={d.title}
          subtitle={d.subtitle}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='equipment-statistics'
        />

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: d.stats.total, value: safeNum(data?.totalEquipments), icon: 'ri-tools-line', color: '#008FFB' },
          { label: d.stats.ready, value: safeNum(data?.readyCount), icon: 'ri-checkbox-circle-line', color: '#00E396' },
          {
            label: d.stats.needsMaintenance,
            value: safeNum(data?.needsMaintenanceCount),
            icon: 'ri-settings-3-line',
            color: '#FEB019'
          },
          { label: d.stats.outOfService, value: outOfServiceTotal, icon: 'ri-close-circle-line', color: '#FF4560' },
          {
            label: d.stats.actionRequired,
            value: dueTotal,
            icon: 'ri-alarm-warning-line',
            color: '#FF4560'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={d.donutChart.title} />
            <CardContent>
              {loading ? (
                <Skeleton variant='circular' width={180} height={180} sx={{ mx: 'auto' }} />
              ) : donutData.length > 0 ? (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <ResponsiveContainer width='100%' height={220}>
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx='50%'
                        cy='50%'
                        innerRadius={60}
                        outerRadius={90}
                        dataKey='value'
                        nameKey='name'
                      >
                        {donutData.map(entry => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip content={<CustomTooltip />} />
                      <Legend
                        verticalAlign='bottom'
                        formatter={(value: string) => (
                          <Typography variant='caption' color='text.secondary'>
                            {value}
                          </Typography>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography variant='body2' color='text.secondary' textAlign='center'>
                  {t.common.noResults}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={d.statusDistribution.title} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow
                    label={d.statusDistribution.ready}
                    value={safeNum(data?.readyCount)}
                    total={total}
                    color='#00E396'
                  />
                  <ProgressRow
                    label={d.statusDistribution.needsMaintenance}
                    value={safeNum(data?.needsMaintenanceCount)}
                    total={total}
                    color='#FEB019'
                  />
                  <ProgressRow
                    label={d.statusDistribution.outOfService}
                    value={outOfServiceTotal}
                    total={total}
                    color='#FF4560'
                  />
                  <ProgressRow
                    label={d.statusDistribution.maintenanceCalibrationsDue}
                    value={dueTotal}
                    total={total}
                    color='#775DD0'
                  />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={d.healthScore.title} />
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 2 }}>
                {loading ? (
                  <Skeleton width={100} height={80} sx={{ mx: 'auto' }} />
                ) : (
                  <>
                    <Typography
                      variant='h2'
                      fontWeight={800}
                      color={
                        safeNum(data?.readyCount) / total > 0.7
                          ? '#00E396'
                          : safeNum(data?.readyCount) / total > 0.4
                            ? '#FEB019'
                            : '#FF4560'
                      }
                    >
                      {Math.round((safeNum(data?.readyCount) / total) * 100)}%
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      {d.healthScore.readyRate}
                    </Typography>
                  </>
                )}
              </Box>
              <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {[
                  { label: d.healthScore.ready, value: safeNum(data?.readyCount), color: '#00E396' },
                  { label: d.healthScore.needsMaint, value: safeNum(data?.needsMaintenanceCount), color: '#FEB019' },
                  { label: d.healthScore.outOfService, value: outOfServiceTotal, color: '#FF4560' }
                ].map(m => (
                  <Box
                    key={m.label}
                    sx={{ flex: 1, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}
                  >
                    {loading ? (
                      <Skeleton height={28} />
                    ) : (
                      <Typography variant='h5' fontWeight={700} color={m.color}>
                        {m.value}
                      </Typography>
                    )}
                    <Typography variant='caption' color='text.secondary'>
                      {m.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default EquipmentDashboard
