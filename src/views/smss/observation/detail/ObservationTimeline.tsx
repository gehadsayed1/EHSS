'use client'

import { Box, Typography } from '@mui/material'

import type { ObservationListItemDTO } from '@/server/queries/observationQueries'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'

const TimelineEvent = ({
  icon, title, description, date, isActive, isLast
}: {
  icon: string; title: string; description: string; date: string | null; isActive: boolean; isLast: boolean
}) => (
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
    </Box>
  </Box>
)

interface Props {
  observation: ObservationListItemDTO
  sessionName?: string
}

const ObservationTimeline = ({ observation, sessionName }: Props) => {
  const t = useObservationTranslations()
  const tl = t?.detail?.timeline

  const events: { key: string; icon: string; title: string; description: string; date: string | null; active: boolean; isLast?: boolean }[] = [
    {
      key: 'created',
      icon: 'ri-add-circle-line',
      title: tl?.observationCreated ?? 'Observation Created',
      description: (tl?.observationCreatedDesc ?? 'Observation {number} submitted by {name}')
        .replace('{number}', observation.observationNumber)
        .replace('{name}', observation.createdByName || sessionName || '—'),
      date: observation.createdAt,
      active: true
    }
  ]

  if (observation.reviewedByName) {
    events.push({
      key: 'reviewed',
      icon: 'ri-mental-health-line',
      title: tl?.reviewed ?? 'Reviewed & Assigned',
      description: (tl?.reviewedDesc ?? 'Observation reviewed and assigned to {name}')
        .replace('{name}', observation.assignedToUserName ?? ''),
      date: observation.updatedAt,
      active: true
    })
  }

  if (observation.completedAt) {
    events.push({
      key: 'completed',
      icon: 'ri-check-double-line',
      title: tl?.completed ?? 'Corrective Action Completed',
      description: (tl?.completedDesc ?? 'Corrective action completed by {name}')
        .replace('{name}', observation.completedByName || sessionName || '—'),
      date: observation.completedAt,
      active: true
    })
  }

  if (observation.closedAt) {
    events.push({
      key: 'closed',
      icon: 'ri-lock-line',
      title: tl?.closed ?? 'Observation Closed',
      description: (tl?.closedDesc ?? 'Observation closed by {name}')
        .replace('{name}', observation.closedByName ?? ''),
      date: observation.closedAt,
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
            {tl?.subtitle ?? 'Track all actions performed on this observation'}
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

export default ObservationTimeline
