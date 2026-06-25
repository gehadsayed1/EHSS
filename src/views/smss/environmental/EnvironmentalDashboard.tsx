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

import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { EnvironmentalStatistics } from '@/server/queries/dashboardStatisticsQueries'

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

const EnvironmentalDashboard = () => {
  const t = useEnvironmentalTranslations()
  const [data, setData] = useState<EnvironmentalStatistics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get('/Environmental/statistics')
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  const caseTotal = data?.totalCases || 1
  const reqTotal = data?.totalRequirements || 1
  const complianceRate = data?.completionPercentage ?? 0

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: '#00E39615',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-leaf-line' style={{ fontSize: 26, color: '#00E396' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              {t?.dashboard?.title ?? 'Environmental Monitoring'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t?.dashboard?.subtitle ?? 'Environmental cases, requirements tracking, and compliance health'}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: t?.dashboard?.totalCases ?? 'Total Cases', value: data?.totalCases ?? 0, icon: 'ri-leaf-line', color: '#008FFB' },
          { label: t?.dashboard?.completedCases ?? 'Completed Cases', value: data?.completedCases ?? 0, icon: 'ri-shield-check-line', color: '#00E396' },
          { label: t?.dashboard?.totalRequirements ?? 'Total Requirements', value: data?.totalRequirements ?? 0, icon: 'ri-file-list-3-line', color: '#775DD0' },
          { label: t?.dashboard?.approvedRequirements ?? 'Approved Requirements', value: data?.approvedRequirements ?? 0, icon: 'ri-checkbox-circle-line', color: '#00E396' }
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
                    <ProgressRow label={t?.dashboard?.open ?? 'Open'} value={data?.openCases ?? 0} total={caseTotal} color='#FEB019' />
                    <ProgressRow label={t?.dashboard?.inProgress ?? 'In Progress'} value={data?.inProgressCases ?? 0} total={caseTotal} color='#008FFB' />
                    <ProgressRow label={t?.dashboard?.completed ?? 'Completed'} value={data?.completedCases ?? 0} total={caseTotal} color='#00E396' />
                    <ProgressRow label={t?.dashboard?.closed ?? 'Closed'} value={data?.closedCases ?? 0} total={caseTotal} color='#775DD0' />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant='subtitle2' color='text.secondary' sx={{ mb: 2 }}>
                      {t?.dashboard?.requirementsDistribution ?? 'Requirements Distribution'}
                    </Typography>
                    <ProgressRow label={t?.dashboard?.open ?? 'Open'} value={data?.openRequirements ?? 0} total={reqTotal} color='#FEB019' />
                    <ProgressRow label={t?.dashboard?.completed ?? 'Completed'} value={data?.completedRequirements ?? 0} total={reqTotal} color='#008FFB' />
                    <ProgressRow label={t?.dashboard?.approved ?? 'Approved'} value={data?.approvedRequirements ?? 0} total={reqTotal} color='#00E396' />
                    <ProgressRow label={t?.dashboard?.overdue ?? 'Overdue'} value={data?.overdueRequirements ?? 0} total={reqTotal} color='#FF4560' />
                  </Grid>
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

export default EnvironmentalDashboard