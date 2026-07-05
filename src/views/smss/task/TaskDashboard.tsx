'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import LinearProgress from '@mui/material/LinearProgress'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import TaskStatusBadge from '@/views/smss/task/list/TaskStatusBadge'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import type { TaskStatistics } from '@/server/queries/dashboardStatisticsQueries'
import { fetchMyTasksClient, fetchMyRatingsClient } from '@/services/taskService'
import type { MyTaskListItem, MyMonthlyRatingDTO } from '@/services/taskService'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildTaskStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'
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

const TaskDashboard = () => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const t = useTaskTranslations()
  const d = t?.dashboard
  const [data, setData] = useState<TaskStatistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [myTasks, setMyTasks] = useState<MyTaskListItem[]>([])
  const [myTasksLoading, setMyTasksLoading] = useState(true)
  const [myRating, setMyRating] = useState<MyMonthlyRatingDTO | null>(null)
  const [myRatingLoading, setMyRatingLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildTaskStatisticsExcelSheets(data), [data])

  useEffect(() => {
    import('@/libs/axios').then(({ default: axiosInstance }) =>
      axiosInstance
        .get(ENDPOINT_PATHS.task.statistics)
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    )
  }, [])

  useEffect(() => {
    fetchMyTasksClient()
      .then(setMyTasks)
      .catch(() => setMyTasks([]))
      .finally(() => setMyTasksLoading(false))
  }, [])

  useEffect(() => {
    const now = new Date()

    fetchMyRatingsClient(now.getFullYear(), now.getMonth() + 1)
      .then(setMyRating)
      .catch(() => setMyRating(null))
      .finally(() => setMyRatingLoading(false))
  }, [])

  const openTasks = 0
  const inProgressTasks = data?.inProgressCount ?? 0
  const completedTasks = (data?.completedCount ?? 0) + (data?.approvedCount ?? 0)
  const overdueTasks = data?.overdueCount ?? 0
  const total = data?.totalTasks || 1
  const completionRate = Math.round((completedTasks / total) * 100)
  const overdueRate = Math.round((overdueTasks / total) * 100)

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ pb: 6 }}>
        <DashboardToolbar
          title={d?.pageTitle ?? 'Task Management'}
          subtitle={d?.pageSubtitle ?? 'Task backlog, completion rates, and overdue tracking'}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='task-statistics'
        />

      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          { label: d?.statCards?.totalTasks ?? 'Total Tasks', value: data?.totalTasks ?? 0, icon: 'ri-task-line', color: '#008FFB' },
          { label: d?.statCards?.openTasks ?? 'Open Tasks', value: openTasks, icon: 'ri-inbox-line', color: '#FEB019' },
          { label: d?.statCards?.inProgress ?? 'In Progress', value: inProgressTasks, icon: 'ri-loader-4-line', color: '#775DD0' },
          {
            label: d?.statCards?.completedTasks ?? 'Completed Tasks',
            value: completedTasks,
            icon: 'ri-checkbox-circle-line',
            color: '#00E396'
          },
          { label: d?.statCards?.overdueTasks ?? 'Overdue Tasks', value: overdueTasks, icon: 'ri-time-line', color: '#FF4560' }
        ].map(card => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleStatCard {...card} loading={loading} />
          </Grid>
        ))}
      </Grid>

      {/* My Tasks + Ratings */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader
              title={d?.myTasks ?? 'My Tasks'}
              action={
                <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
                  <Button component={Link} href={`/${langValue}/task`} size='small' variant='outlined'
                    sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
                    {t?.common?.viewAll ?? 'View All'}
                  </Button>
                </PermissionGate>
              }
            />
            <CardContent>
              {myTasksLoading ? (
                [1, 2, 3].map(i => <Skeleton key={i} height={40} sx={{ mb: 1 }} />)
              ) : myTasks.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <i className='ri-task-line' style={{ fontSize: 32, opacity: 0.2 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {d?.myTasksEmpty ?? 'No tasks assigned to you'}
                  </Typography>
                </Box>
              ) : (
                myTasks.slice(0, 5).map(task => (
                  <Box key={task.id} component={Link} href={`/${langValue}/task/${task.id}`}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, px: 1.5,
                      borderRadius: '10px', textDecoration: 'none', mb: 0.5,
                      '&:hover': { bgcolor: 'action.hover' } }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant='body2' fontWeight={600} color='text.primary' noWrap>
                        {task.title}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {task.taskNumber}
                      </Typography>
                    </Box>
                    <TaskStatusBadge status={task.status} statusName={task.statusName} size='small' />
                  </Box>
                ))
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader
              title={d?.myRatings ?? 'My Ratings'}
              action={
                <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
                  <Button component={Link} href={`/${langValue}/task/ratings`} size='small' variant='outlined'
                    sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
                    {t?.common?.viewAll ?? 'View All'}
                  </Button>
                </PermissionGate>
              }
            />
            <CardContent>
              {myRatingLoading ? (
                <Skeleton height={120} sx={{ borderRadius: 2 }} />
              ) : myRating ? (
                <Box sx={{ textAlign: 'center', py: 1 }}>
                  <Typography variant='h3' fontWeight={800} sx={{ lineHeight: 1, mb: 0.5 }}>
                    {myRating.rating}
                  </Typography>
                  <Typography variant='h5' sx={{ letterSpacing: 3, mb: 1.5 }}>
                    {myRating.stars}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mb: 1 }}>
                    <Box>
                      <Typography variant='caption' color='text.disabled'>{d?.ratingCaptions?.completed ?? 'Completed'}</Typography>
                      <Typography variant='h6' fontWeight={700}>{myRating.completedTasksCount}</Typography>
                    </Box>
                    <Box>
                      <Typography variant='caption' color='text.disabled'>{d?.ratingCaptions?.overdue ?? 'Overdue'}</Typography>
                      <Typography variant='h6' fontWeight={700} color='error.main'>{myRating.overdueTasksCount}</Typography>
                    </Box>
                    <Box>
                      <Typography variant='caption' color='text.disabled'>{d?.ratingCaptions?.total ?? 'Total'}</Typography>
                      <Typography variant='h6' fontWeight={700}>{myRating.totalTasksCount}</Typography>
                    </Box>
                  </Box>
                  <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
                    <Button component={Link} href={`/${langValue}/task/ratings`} variant='text' color='info'
                      sx={{ textTransform: 'none', fontWeight: 600 }}>
                      {d?.goToRatings ?? 'View Details'}
                    </Button>
                  </PermissionGate>
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <i className='ri-star-line' style={{ fontSize: 32, opacity: 0.2 }} />
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                    {d?.myRatingsHint ?? 'View your performance ratings on the ratings page'}
                  </Typography>
                  <PermissionGate permission={PERMISSIONS.TASKS.VIEW}>
                    <Button component={Link} href={`/${langValue}/task/ratings`} variant='text' color='info'
                      sx={{ mt: 1, textTransform: 'none', fontWeight: 600 }}>
                      {d?.goToRatings ?? 'Go to Ratings'}
                    </Button>
                  </PermissionGate>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={d?.backlogHealth ?? 'Task Backlog Health'} />
            <CardContent>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)
              ) : (
                <>
                  <ProgressRow label={d?.progressRows?.completed ?? 'Completed'} value={completedTasks} total={total} color='#00E396' />
                  <ProgressRow label={d?.progressRows?.inProgress ?? 'In Progress'} value={inProgressTasks} total={total} color='#775DD0' />
                  <ProgressRow label={d?.progressRows?.open ?? 'Open'} value={openTasks} total={total} color='#FEB019' />
                  <ProgressRow label={d?.progressRows?.overdue ?? 'Overdue'} value={overdueTasks} total={total} color='#FF4560' />
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardHeader title={d?.performanceIndicators ?? 'Performance Indicators'} />
            <CardContent>
              <Grid container spacing={3}>
                {[
                  {
                    label: d?.completionRate ?? 'Completion Rate',
                    value: `${completionRate}%`,
                    color: completionRate >= 70 ? '#00E396' : completionRate >= 40 ? '#FEB019' : '#FF4560',
                    icon: 'ri-checkbox-circle-line'
                  },
                  {
                    label: d?.overdueRate ?? 'Overdue Rate',
                    value: `${overdueRate}%`,
                    color: overdueRate <= 10 ? '#00E396' : overdueRate <= 25 ? '#FEB019' : '#FF4560',
                    icon: 'ri-time-line'
                  }
                ].map(m => (
                  <Grid key={m.label} size={{ xs: 6 }}>
                    <Box sx={{ p: 3, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          bgcolor: `${m.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mx: 'auto',
                          mb: 1
                        }}
                      >
                        <i className={m.icon} style={{ fontSize: 22, color: m.color }} />
                      </Box>
                      {loading ? (
                        <Skeleton width={60} height={36} sx={{ mx: 'auto' }} />
                      ) : (
                        <Typography variant='h4' fontWeight={800} color={m.color}>
                          {m.value}
                        </Typography>
                      )}
                      <Typography variant='caption' color='text.secondary'>
                        {m.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
              <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                {loading ? (
                  <Skeleton height={28} />
                ) : (
                  <Typography variant='body2' color='text.secondary'>
                    {d?.overdueSummary
                      ?.replace(/\{overdue\}/g, String(overdueTasks))
                      ?.replace(/\{total\}/g, String(data?.totalTasks ?? 0)) ??
                      `${overdueTasks} overdue out of ${data?.totalTasks ?? 0} total tasks`}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default TaskDashboard
