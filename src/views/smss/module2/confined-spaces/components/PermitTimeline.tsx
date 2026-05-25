'use client'

import { Box, Typography, Divider } from '@mui/material'
import { usePermitDetail } from '../detail/PermitDetailContext'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

const TimelineEvent = ({
  icon,
  title,
  description,
  date,
  isActive,
  isLast
}: {
  icon: string
  title: string
  description: string
  date: string | null
  isActive: boolean
  isLast: boolean
}) => (
  <Box sx={{ display: 'flex', gap: 2, position: 'relative', pb: isLast ? 0 : 3 }}>
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          bgcolor: isActive ? 'success.lighter' : 'action.hover',
          color: isActive ? 'success.main' : 'text.disabled',
          border: '2px solid',
          borderColor: isActive ? 'success.main' : 'divider',
          transition: 'all 0.2s'
        }}
      >
        <i className={icon} style={{ fontSize: 16 }} />
      </Box>
      {!isLast && (
        <Box
          sx={{
            width: 2,
            flex: 1,
            minHeight: 24,
            bgcolor: isActive ? 'success.light' : 'divider',
            mt: 0.5
          }}
        />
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

const PermitTimeline = () => {
  const { permit } = usePermitDetail()
  const t = useConfinedSpaceTranslations()

  if (!permit) return null

  const events: { key: string; icon: string; title: string; description: string; date: string | null; active: boolean; isLast?: boolean }[] = [
    {
      key: 'created',
      icon: 'ri-add-circle-line',
      title: t?.detail?.timeline?.permitCreated ?? 'Permit Created',
      description: (t?.detail?.timeline?.permitCreatedDesc ?? 'Permit {number} created by {name}').replace('{number}', permit.permitNumber).replace('{name}', permit.createdByName),
      date: permit.createdAt,
      active: true
    }
  ]

  if (permit.workStartedAt) {
    events.push({
      key: 'started',
      icon: 'ri-play-circle-line',
      title: t?.detail?.timeline?.workStarted ?? 'Work Started',
      description: t?.detail?.timeline?.workStartedDesc ?? 'Work has commenced',
      date: permit.workStartedAt,
      active: true
    })
  }

  if (permit.workCompletedAt) {
    events.push({
      key: 'completed',
      icon: 'ri-check-double-line',
      title: t?.detail?.timeline?.workCompleted ?? 'Work Completed',
      description: t?.detail?.timeline?.workCompletedDesc ?? 'Work has been completed',
      date: permit.workCompletedAt,
      active: true
    })
  }

  if (permit.safetySupervisorSignature) {
    events.push({
      key: 'supervisorSigned',
      icon: 'ri-verified-badge-line',
      title: t?.detail?.timeline?.supervisorSigned ?? 'Safety Supervisor Signed',
      description: t?.detail?.timeline?.supervisorSignedDesc ?? 'Safety supervisor signed the permit',
      date: permit.safetySupervisorSignedAt,
      active: true
    })
  }

  if (permit.closedAt) {
    events.push({
      key: 'closed',
      icon: 'ri-lock-line',
      title: t?.detail?.timeline?.permitClosed ?? 'Permit Closed',
      description: (t?.detail?.timeline?.permitClosedDesc ?? 'Permit closed').replace('{number}', permit.permitNumber),
      date: permit.closedAt,
      active: true,
      isLast: true
    })
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: 'info.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-timeline-line' style={{ fontSize: 17, color: 'var(--mui-palette-info-main)' }} />
        </Box>
        <Box>
          <Typography variant='subtitle1' fontWeight={700}>
            {t?.detail?.timeline?.title ?? 'Activity Timeline'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {t?.detail?.timeline?.subtitle ?? 'Track all actions performed on this permit'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ pl: 1 }}>
        {events.map((ev, idx) => {
          const { key: _key, active, ...evProps } = ev
          return (
            <TimelineEvent key={_key} {...evProps} isActive={active} isLast={idx === events.length - 1} />
          )
        })}
        {events.length === 0 && (
          <Typography variant='body2' color='text.secondary' sx={{ py: 4, textAlign: 'center' }}>
            {t?.detail?.timeline?.empty ?? 'No activity recorded yet'}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default PermitTimeline
