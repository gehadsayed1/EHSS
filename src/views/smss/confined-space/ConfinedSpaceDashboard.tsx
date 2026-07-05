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

import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { ConfinedSpaceStatistics } from '@/services/operations-safety-services/confinedSpace'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildConfinedSpaceStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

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
  const t = useConfinedSpaceTranslations()
  const [data, setData] = useState<ConfinedSpaceStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildConfinedSpaceStatisticsExcelSheets(data), [data])

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get(ENDPOINT_PATHS.operationsSafety.confinedSpace.statistics.overview)
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = data?.totalPermits || 1

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ pb: 6 }}>
        <DashboardToolbar
          title={t.dashboard.title}
          subtitle={t.dashboard.subtitle}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='confined-space-statistics'
        />

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: t.dashboard.totalPermits, value: data?.totalPermits ?? 0, icon: 'ri-door-open-line', color: '#FEB019' },
          { label: t.dashboard.activePermits, value: data?.activePermits ?? 0, icon: 'ri-play-circle-line', color: '#008FFB' },
          { label: t.dashboard.inProgress, value: data?.inProgressPermits ?? 0, icon: 'ri-time-line', color: '#775DD0' },
          { label: t.dashboard.completed, value: data?.completedPermits ?? 0, icon: 'ri-check-double-line', color: '#00E396' }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={t.dashboard.permitStatusBreakdown} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label={t.dashboard.draft} value={total - data?.inProgressPermits! - data?.completedPermits! - data?.closedPermits! || 0} total={total} color='#FEB019' />
                  <ProgressRow label={t.dashboard.inProgress} value={data?.inProgressPermits ?? 0} total={total} color='#008FFB' />
                  <ProgressRow label={t.dashboard.completed} value={data?.completedPermits ?? 0} total={total} color='#00E396' />
                  <ProgressRow label={t.dashboard.closed} value={data?.closedPermits ?? 0} total={total} color='#775DD0' />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={t.dashboard.workerSummary} />
            <CardContent>
              {loading ? (
                [1, 2, 3].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label={t.dashboard.totalWorkers} value={data?.totalWorkers ?? 0} total={data?.totalWorkers || 1} color='#008FFB' />
                  <ProgressRow label={t.dashboard.acknowledged} value={data?.workersAcknowledged ?? 0} total={data?.totalWorkers || 1} color='#FEB019' />
                  <ProgressRow label={t.dashboard.workersCompleted} value={data?.workersCompleted ?? 0} total={data?.totalWorkers || 1} color='#00E396' />
                  <Box sx={{ textAlign: 'center', mt: 3 }}>
                    <Typography variant='h3' fontWeight={800} color={data?.completionRate && data.completionRate >= 80 ? '#00E396' : '#FEB019'}>
                      {Math.round(data?.completionRate ?? 0)}%
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>{t.dashboard.completionRate}</Typography>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default ConfinedSpaceDashboard
