'use client'

import { Box, Typography, alpha, useTheme } from '@mui/material'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'

const TimelineEvent = ({
  icon,
  title,
  description,
  date,
  signature,
  isActive,
  isLast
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
        {isActive && signature && (
          <Box sx={{
            display: 'flex', alignItems: 'flex-start', gap: 1.5, mt: 2, pt: 2,
            borderTop: `1px solid ${alpha(accentMain, 0.15)}`
          }}>
            <Box sx={{
              width: 28, height: 28, borderRadius: '50%', bgcolor: alpha(accentMain, 0.1),
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <i className='ri-pen-nib-line' style={{ fontSize: 13, color: accentMain }} />
            </Box>
            <Box>
              <Typography variant='caption' sx={{
                fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.5px', fontSize: '0.6rem', color: 'text.disabled',
                display: 'block', mb: 0.5
              }}>
                Signature
              </Typography>
              <Box sx={{
                p: 1, borderRadius: 1.5, bgcolor: '#fff',
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                lineHeight: 0, overflow: 'hidden'
              }}>
                <img src={signature} alt='signature'
                  style={{
                    maxWidth: '100%', height: 'auto', maxHeight: 56,
                    display: 'block', objectFit: 'contain'
                  }}
                />
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}

interface Props {
  permit: ConfinedSpacePermitDetailType | null
}

const PermitTimeline = ({ permit }: Props) => {
  const t = useConfinedSpaceTranslations()

  if (!permit) return null

  interface TimelineEventData {
    key: string
    icon: string
    title: string
    description: string
    date: string | null
    signature?: string | null
    active: boolean
    isLast?: boolean
  }

  const events: TimelineEventData[] = [
    {
      key: 'created',
      icon: 'ri-add-circle-line',
      title: t?.detail?.timeline?.permitCreated ?? 'Permit Created',
      description: (t?.detail?.timeline?.permitCreatedDesc ?? 'Permit {number} created by {name}').replace('{number}', permit.permitNumber).replace('{name}', permit.createdByName),
      date: permit.createdAt,
      active: true
    }
  ]

  if (permit.safetySupervisorSignature) {
    events.push({
      key: 'supervisorSigned',
      icon: 'ri-verified-badge-line',
      title: t?.detail?.timeline?.supervisorSigned ?? 'Safety Supervisor Signed',
      description: t?.detail?.timeline?.supervisorSignedDesc ?? 'Safety supervisor signed the permit',
      date: permit.safetySupervisorSignedAt,
      signature: permit.safetySupervisorSignature,
      active: true
    })
  }

  if (permit.workStartSignature || permit.workStartedAt) {
    events.push({
      key: 'started',
      icon: 'ri-play-circle-line',
      title: t?.detail?.timeline?.workStarted ?? 'Work Started',
      description: t?.detail?.timeline?.workStartedDesc ?? 'Work has commenced',
      date: permit.workStartedAt,
      signature: permit.workStartSignature,
      active: true
    })
  }

  if (permit.workCompletedSignature || permit.workCompletedAt) {
    events.push({
      key: 'completed',
      icon: 'ri-check-double-line',
      title: t?.detail?.timeline?.workCompleted ?? 'Work Completed',
      description: t?.detail?.timeline?.workCompletedDesc ?? 'Work has been completed',
      date: permit.workCompletedAt,
      signature: permit.workCompletedSignature,
      active: true
    })
  }

  if (permit.closeSignature || permit.closedAt) {
    events.push({
      key: 'closed',
      icon: 'ri-lock-line',
      title: t?.detail?.timeline?.permitClosed ?? 'Permit Closed',
      description: (t?.detail?.timeline?.permitClosedDesc ?? 'Permit closed by {name}').replace('{number}', permit.permitNumber).replace('{name}', permit.closedByName ?? ''),
      date: permit.closedAt,
      signature: permit.closeSignature,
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
