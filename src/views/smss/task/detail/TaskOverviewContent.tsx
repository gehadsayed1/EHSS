'use client'

import { useParams } from 'next/navigation'

import { Box, Typography, Grid, Chip, Divider } from '@mui/material'

import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import { PERFORMANCE_RATING_CONFIG } from '@/server/queries/taskQueries'
import TaskStatusBadge from '../list/TaskStatusBadge'
import TaskSourceBadge from '../list/TaskSourceBadge'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  task: TaskListItemDTO
}

const FieldRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ display: 'block', mb: 0.25 }}>
      {label}
    </Typography>
    <Typography variant='body2' component='div' fontWeight={500}>
      {value ?? '\u2014'}
    </Typography>
  </Grid>
)

const SectionTitle = ({ title }: { title: string }) => (
  <Typography variant='subtitle2' fontWeight={700} color='primary.main' sx={{ mb: 2, mt: 1 }}>
    {title}
  </Typography>
)

const TaskOverviewContent = ({ task }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useTaskTranslations()
  const f = t?.detail?.overview?.fields

  const daysColor = task.isOverdue ? 'error.main' : task.daysRemaining <= 7 ? 'warning.main' : 'success.main'

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant='h6' fontWeight={700} sx={{ mb: 2 }}>
          {t?.detail?.overview?.title ?? 'Task Details'}
        </Typography>
        <Grid container spacing={2}>
          <FieldRow label={f?.taskNumber ?? 'Task #'} value={
            <Typography variant='body2' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
              {task.taskNumber}
            </Typography>
          } />
          <FieldRow label={f?.title ?? 'Title'} value={isAr ? task.titleAr || task.title : task.title} />
          <FieldRow label={f?.source ?? 'Source'} value={<TaskSourceBadge source={task.source} size='small' />} />
          <FieldRow label={f?.status ?? 'Status'} value={<TaskStatusBadge status={task.status} statusName={task.statusName} size='small' />} />
          <FieldRow label={f?.location ?? 'Location'} value={isAr ? task.locationAr || task.location : task.location} />
          <FieldRow label={f?.createdDate ?? 'Created on'} value={task.createdAt ? new Date(task.createdAt).toLocaleDateString() : '\u2014'} />
          {task.priority != null && (
            <FieldRow label={f?.priority ?? 'Priority'} value={
              <Chip size='small' label={String(task.priority)}
                sx={{ fontWeight: 600, borderRadius: '6px' }} />
            } />
          )}
          {task.dueDate && (
            <FieldRow label={f?.dueDate ?? 'Due Date'} value={new Date(task.dueDate).toLocaleDateString()} />
          )}
          <FieldRow label={t?.detail?.overview?.assignmentType ?? 'Assignment Type'} value={task.assignmentType} />
          <FieldRow label={t?.detail?.overview?.daysRemaining ?? 'Days Remaining'} value={
            <Typography variant='body2' fontWeight={700} sx={{ color: daysColor }}>
              {task.daysRemaining}
            </Typography>
          } />
        </Grid>
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box sx={{ mb: 3 }}>
        <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
          {f?.description ?? 'Description'}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ whiteSpace: 'pre-wrap' }}>
          {isAr ? task.descriptionAr || task.description : task.description}
        </Typography>
      </Box>

      {(task.assignedToUserId || task.assignedToDepartmentId) && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.reviewSection ?? 'Review & Assignment'} />
          <Grid container spacing={2}>
            {task.assignedToUserName && (
              <FieldRow label={f?.assignedTo ?? 'Assigned To'} value={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <i className='ri-user-line' style={{ fontSize: 14, opacity: 0.5 }} />
                  <span>{task.assignedToUserName}</span>
                </Box>
              } />
            )}
            {task.assignedToDepartmentName && (
              <FieldRow label={t?.detail?.overview?.assignedDepartment ?? 'Assigned Department'} value={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <i className='ri-building-line' style={{ fontSize: 14, opacity: 0.5 }} />
                  <span>{isAr ? task.assignedToDepartmentNameAr || task.assignedToDepartmentName : task.assignedToDepartmentName}</span>
                </Box>
              } />
            )}
            {task.reviewerNotes && (
              <FieldRow label={t?.detail?.overview?.reviewerNotes ?? 'Reviewer Notes'} value={task.reviewerNotes} />
            )}
          </Grid>
        </>
      )}

      {task.completedAt && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.completionSection ?? 'Completion'} />
          <Grid container spacing={2}>
            {task.completedByName && (
              <FieldRow label={t?.detail?.overview?.completedBy ?? 'Completed By'} value={task.completedByName} />
            )}
            <FieldRow label={t?.detail?.overview?.completedAt ?? 'Completed At'} value={new Date(task.completedAt).toLocaleDateString()} />
          </Grid>
        </>
      )}

      {task.approvedAt && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.approveSection ?? 'Approval'} />
          <Grid container spacing={2}>
            {task.approvedByName && (
              <FieldRow label={t?.detail?.overview?.approvedBy ?? 'Approved By'} value={task.approvedByName} />
            )}
            <FieldRow label={t?.detail?.overview?.approvedAt ?? 'Approved At'} value={new Date(task.approvedAt).toLocaleDateString()} />
            {task.rating !== null && task.rating !== undefined && (
              <FieldRow label={t?.detail?.overview?.rating ?? 'Rating'} value={
                <Chip
                  size='small'
                  label={task.ratingStars || PERFORMANCE_RATING_CONFIG[task.rating as keyof typeof PERFORMANCE_RATING_CONFIG]?.stars}
                  sx={{ fontWeight: 600, borderRadius: '6px', bgcolor: 'info.lighter' }} />
              } />
            )}
            {task.ratingNotes && (
              <FieldRow label={t?.detail?.overview?.ratingNotes ?? 'Rating Notes'} value={task.ratingNotes} />
            )}
          </Grid>
        </>
      )}
    </Box>
  )
}

export default TaskOverviewContent
