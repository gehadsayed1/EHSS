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
import type { EvacuationStatisticsDto } from '../module2/evacuations/types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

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

const EvacuationDashboard = () => {
  const t = useEvacuationTranslations()
  const db = t.dashboard
  const [data, setData] = useState<EvacuationStatisticsDto | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Evacuation/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = data?.totalEvacuations || 1
  const avgTime = data?.averageEvacuationTimeMinutes ?? 0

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
              bgcolor: 'warning.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-run-line' style={{ fontSize: 26, color: 'var(--mui-palette-warning-main)' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              {db.title}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {db.subtitle}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Stat cards */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: db.stats.total, value: data?.totalEvacuations ?? 0, icon: 'ri-run-line', color: '#FEB019' },
          { label: db.stats.drills, value: data?.drills ?? 0, icon: 'ri-shield-check-line', color: '#008FFB' },
          {
            label: db.stats.actual,
            value: data?.actualEmergencies ?? 0,
            icon: 'ri-alarm-warning-line',
            color: '#FF4560'
          },
          { label: db.stats.completed, value: data?.completed ?? 0, icon: 'ri-checkbox-circle-line', color: '#00E396' }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={4} sx={{ mb: 4 }}>
        {[
          { label: db.stats.inProgress, value: data?.inProgress ?? 0, icon: 'ri-loader-4-line', color: '#775DD0' },
          { label: db.stats.planned, value: data?.planned ?? 0, icon: 'ri-time-line', color: '#FEB019' },
          {
            label: db.stats.injuries,
            value: data?.totalInjuries ?? 0,
            icon: 'ri-first-aid-kit-line',
            color: '#FF4560'
          },
          {
            label: db.stats.avgTime,
            value: Math.round(avgTime),
            icon: 'ri-timer-line',
            color: '#00BFA6'
          }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* Status breakdown */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={`${t.filter.status} Breakdown`} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label={t.status.planned} value={data?.planned ?? 0} total={total} color='#FEB019' />
                  <ProgressRow
                    label={t.status.inProgress}
                    value={data?.inProgress ?? 0}
                    total={total}
                    color='#008FFB'
                  />
                  <ProgressRow label={t.status.completed} value={data?.completed ?? 0} total={total} color='#00E396' />
                  <ProgressRow
                    label={t.status.cancelled}
                    value={total - (data?.planned ?? 0) - (data?.inProgress ?? 0) - (data?.completed ?? 0)}
                    total={total}
                    color='#8A8D93'
                  />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={`${t.type.drill} vs ${t.type.actual}`} />
            <CardContent>
              {loading ? (
                [1, 2].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label={t.type.drill} value={data?.drills ?? 0} total={total} color='#008FFB' />
                  <ProgressRow
                    label={t.type.actual}
                    value={data?.actualEmergencies ?? 0}
                    total={total}
                    color='#FF4560'
                  />

                  {/* Emergency type breakdown */}
                  {data?.evacuationsByEmergencyType && Object.keys(data.evacuationsByEmergencyType).length > 0 && (
                    <Box sx={{ mt: 3 }}>
                      <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 2 }}>
                        Emergency Types
                      </Typography>
                      {Object.entries(data.evacuationsByEmergencyType).map(([type, count]) => (
                        <ProgressRow
                          key={type}
                          label={type}
                          value={count}
                          total={data.actualEmergencies || 1}
                          color='#FF4560'
                        />
                      ))}
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default EvacuationDashboard
