'use client'

import { Box, Typography } from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'

import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import { PERFORMANCE_RATING_CONFIG } from '@/server/queries/taskQueries'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

const TimelineEvent = ({
  icon, title, description, date, signature, isActive, isLast
}: {
  icon: string
  title: string
  description: string
  date: string | null
  signature?: string | null
  isActive: boolean
  isLast: boolean
}) => {
  const theme = useTheme()
  const accentMain = theme.palette.success.main

  return (
    <Box sx={{ display: 'flex', gap: 2, position: 'relative', pb: isLast ? 0 : 3 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{
          width: 36, height: 36, borderRadius: '10px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0, bgcolor: isActive ? 'success.lighter' : 'action.hover',
          color: isActive ? 'success.main' : 'text.disabled', border: '2px solid',
          borderColor: isActive ? 'success.main' : 'divider', transition: 'all 0.2s'
        }}>
          <i className={icon} style={{ fontSize: 16 }} />
        </Box>
        {!isLast && (
          <Box sx={{ width: 2, flex: 1, minHeight: 24, bgcolor: isActive ? 'success.light' : 'divider', mt: 0.5 }} />
        )}
      </Box>
      <Box sx={{ flex: 1, pb: isLast ? 0 : 1 }}>
        <Typography variant='body2' fontWeight={700} color={isActive ? 'text.primary' : 'text.secondary'}>
          {title}
        </Typography>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
          {description}
        </Typography>
        {date && (
          <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mt: 0.25, fontFamily: 'monospace', fontSize: '0.7rem' }}>
            {new Date(date).toLocaleString()}
          </Typography>
        )}
        {signature && (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mt: 2, pt: 2,
            borderTop: `1px solid ${alpha(accentMain, 0.15)}` }}>
            <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: alpha(accentMain, 0.1),
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <i className='ri-pen-nib-line' style={{ fontSize: 13, color: accentMain }} />
            </Box>
            <Box>
              <Typography variant='caption' sx={{ fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.5px', fontSize: '0.6rem', color: 'text.disabled', display: 'block', mb: 0.5 }}>
                Signature
              </Typography>
              <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: '#fff',
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                lineHeight: 0, overflow: 'hidden' }}>
                <img src={signature} alt='signature'
                  style={{ maxWidth: '100%', height: 'auto', maxHeight: 56, display: 'block', objectFit: 'contain' }} />
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

interface Props {
  task: TaskListItemDTO
}

const TaskTimeline = ({ task }: Props) => {
  const t = useTaskTranslations()
  const tl = t?.detail?.timeline

  const events: {
    key: string; icon: string; title: string; description: string;
    date: string | null; signature?: string | null; active: boolean; isLast?: boolean
  }[] = [
    {
      key: 'created',
      icon: 'ri-add-circle-line',
      title: tl?.taskCreated ?? 'Task Created',
      description: (tl?.taskCreatedDesc ?? 'Task {number} created by {name}')
        .replace('{number}', task.taskNumber)
        .replace('{name}', task.createdByName),
      date: task.createdAt,
      active: true
    }
  ]

  if (task.assignedToUserName) {
    events.push({
      key: 'reviewed',
      icon: 'ri-mental-health-line',
      title: tl?.reviewed ?? 'Reviewed & Assigned',
      description: (tl?.reviewedDesc ?? 'Task reviewed and assigned to {name}')
        .replace('{name}', task.assignedToUserName ?? ''),
      date: task.updatedAt,
      active: true
    })
  }

  if (task.completedAt) {
    events.push({
      key: 'completed',
      icon: 'ri-check-double-line',
      title: tl?.completed ?? 'Completed',
      description: (tl?.completedDesc ?? 'Task completed by {name}')
        .replace('{name}', task.completedByName ?? ''),
      date: task.completedAt,
      signature: task.completedBySignature,
      active: true
    })
  }

  if (task.approvedAt) {
    const ratingInfo = task.rating !== null && task.rating !== undefined
      ? PERFORMANCE_RATING_CONFIG[task.rating as keyof typeof PERFORMANCE_RATING_CONFIG]
      : null
    const ratingSuffix = ratingInfo ? ` (${ratingInfo.stars})` : ''

    events.push({
      key: 'approved',
      icon: 'ri-check-double-line',
      title: (tl?.approved ?? 'Approved') + ratingSuffix,
      description: (tl?.approvedDesc ?? 'Task approved by {name}')
        .replace('{name}', task.approvedByName ?? ''),
      date: task.approvedAt,
      signature: task.approvedBySignature,
      active: true,
      isLast: true
    })
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <i className='ri-timeline-line' style={{ fontSize: 17, color: 'var(--mui-palette-info-main)' }} />
        </Box>
        <Box>
          <Typography variant='subtitle1' fontWeight={700}>
            {tl?.title ?? 'Activity Timeline'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {tl?.subtitle ?? 'Track all actions performed on this task'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ pl: 1 }}>
        {events.length > 0 ? (
          events.map((ev, idx) => {
            const { key: _key, active, ...evProps } = ev

            return <TimelineEvent key={_key} {...evProps} isActive={active} isLast={idx === events.length - 1} />
          })
        ) : (
          <Typography variant='body2' color='text.secondary' sx={{ py: 4, textAlign: 'center' }}>
            {tl?.empty ?? 'No activity recorded yet'}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default TaskTimeline
