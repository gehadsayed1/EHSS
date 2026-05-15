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
import type { EquipmentStatisticsDTO } from '@/types/equipment'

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

const EquipmentDashboard = () => {
  const [data, setData] = useState<EquipmentStatisticsDTO | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Equipment/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const total = data?.totalEquipments || 1
  const outOfServiceTotal = (data?.damagedCount ?? 0) + (data?.expiredCount ?? 0)
  const dueTotal = (data?.overdueCalibrations ?? 0) + (data?.upcomingPpms ?? 0)

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#00B8A915',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-tools-line' style={{ fontSize: 26, color: '#00B8A9' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              Equipment Management
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Asset status, maintenance tracking, and operational health
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: 'Total Equipment', value: data?.totalEquipments ?? 0, icon: 'ri-tools-line', color: '#008FFB' },
          {
            label: 'Ready / Active',
            value: data?.readyCount ?? 0,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          },
          {
            label: 'Needs Maintenance',
            value: data?.needsMaintenanceCount ?? 0,
            icon: 'ri-settings-3-line',
            color: '#FEB019'
          },
          { label: 'Out of Service', value: outOfServiceTotal, icon: 'ri-close-circle-line', color: '#FF4560' },
          {
            label: 'Action Required',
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
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title='Equipment Status Distribution' />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label='Ready / Active' value={data?.readyCount ?? 0} total={total} color='#00E396' />
                  <ProgressRow
                    label='Needs Maintenance'
                    value={data?.needsMaintenanceCount ?? 0}
                    total={total}
                    color='#FEB019'
                  />
                  <ProgressRow label='Out of Service' value={outOfServiceTotal} total={total} color='#FF4560' />
                  <ProgressRow
                    label='Maintenance & Calibrations Due'
                    value={dueTotal}
                    total={total}
                    color='#775DD0'
                  />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title='Operational Health Score' />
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
                        (data?.readyCount ?? 0) / total > 0.7
                          ? '#00E396'
                          : (data?.readyCount ?? 0) / total > 0.4
                            ? '#FEB019'
                            : '#FF4560'
                      }
                    >
                      {Math.round(((data?.readyCount ?? 0) / total) * 100)}%
                    </Typography>
                    <Typography variant='body1' color='text.secondary' fontWeight={600}>
                      Ready / Active Rate
                    </Typography>
                  </>
                )}
              </Box>
              <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                {[
                  { label: 'Ready', value: data?.readyCount ?? 0, color: '#00E396' },
                  { label: 'Needs Maint.', value: data?.needsMaintenanceCount ?? 0, color: '#FEB019' },
                  { label: 'Out of Service', value: outOfServiceTotal, color: '#FF4560' }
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
  )
}

export default EquipmentDashboard
