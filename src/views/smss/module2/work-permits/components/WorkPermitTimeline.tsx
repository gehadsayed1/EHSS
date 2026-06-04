'use client'

import { Box, Typography, useTheme, alpha, Chip } from '@mui/material'
import { History, FileCheck, UserCheck, UserCog, ShieldCheck, Play, ScrollText, Clock, ArrowRight } from 'lucide-react'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'

type TimelineColor = 'info' | 'warning' | 'success' | 'primary' | 'secondary'

interface TimelineEvent {
  key: string
  icon: React.ElementType
  color: TimelineColor
  title: string
  subtitle?: string
  timestamp: string | null
  description: string
  signature?: string | null
  statusChange?: string
}

interface Props {
  permit: WorkPermitDetail
}

const WorkPermitTimeline = ({ permit }: Props) => {
  const t = useWorkPermitTranslations()
  const theme = useTheme()

  const statusName = (s: number) =>
    s === WorkPermitStatus.Draft ? 'Draft' :
    s === WorkPermitStatus.Pending ? 'Pending' :
    s === WorkPermitStatus.Approved ? 'Approved' :
    s === WorkPermitStatus.InProgress ? 'In Progress' :
    s === WorkPermitStatus.Completed ? 'Completed' :
    s === WorkPermitStatus.Closed ? 'Closed' : ''

  const events: TimelineEvent[] = [
    {
      key: 'created',
      icon: FileCheck,
      color: 'info',
      title: t?.detail?.timeline?.permitCreated ?? 'Permit Created',
      timestamp: permit.createdAt,
      description: (t?.detail?.timeline?.permitCreatedDesc ?? 'Permit created by {name}')
        .replace('{name}', permit.createdByName ?? '—'),
      statusChange: `\u2192 ${statusName(WorkPermitStatus.Draft)}`
    },
    {
      key: 'deptHead',
      icon: UserCheck,
      color: 'warning',
      title: t?.detail?.timeline?.deptHeadSigned ?? 'Dept. Head Signed',
      timestamp: permit.deptHeadSignedAt,
      description: permit.isDeptHeadSigned
        ? (t?.detail?.timeline?.deptHeadSignedDesc ?? 'Department head approved the permit')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      signature: permit.deptHeadSignature ?? null,
      statusChange: `${statusName(WorkPermitStatus.Draft)} \u2192 ${statusName(WorkPermitStatus.Pending)}`
    },
    {
      key: 'groupSupervisor',
      icon: UserCog,
      color: 'info',
      title: t?.detail?.timeline?.groupSupervisorSigned ?? 'Group Supervisor Signed',
      timestamp: permit.groupSupervisorSignedAt,
      description: permit.isGroupSupervisorSigned
        ? (t?.detail?.timeline?.groupSupervisorSignedDesc ?? 'Group supervisor acknowledged')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      signature: permit.groupSupervisorSignature ?? null,
      statusChange: `${statusName(WorkPermitStatus.Pending)} \u2192 ${statusName(WorkPermitStatus.Approved)}`
    },
    {
      key: 'safetySupervisor',
      icon: ShieldCheck,
      color: 'success',
      title: t?.detail?.timeline?.safetySupervisorSigned ?? 'Safety Supervisor Signed',
      timestamp: permit.safetySupervisorSignedAt,
      description: permit.isSafetySupervisorSigned
        ? (t?.detail?.timeline?.safetySupervisorSignedDesc ?? 'Safety supervisor approved the permit')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      signature: permit.safetySupervisorSignature ?? null,
      statusChange: `${statusName(WorkPermitStatus.Pending)} \u2192 ${statusName(WorkPermitStatus.Approved)}`
    },
    {
      key: 'workStarted',
      icon: Play,
      color: 'info',
      title: t?.detail?.timeline?.workStarted ?? 'Work Started',
      timestamp: permit.status >= 4 ? permit.startTime : null,
      description: permit.status >= 4
        ? (t?.detail?.timeline?.workStartedDesc ?? 'Work started on site')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      statusChange: `${statusName(WorkPermitStatus.Approved)} \u2192 ${statusName(WorkPermitStatus.InProgress)}`
    },
    {
      key: 'executorCompleted',
      icon: ScrollText,
      color: 'primary',
      title: t?.detail?.timeline?.executorCompleted ?? 'Executor Completed',
      timestamp: permit.executorCompletedAt,
      description: permit.isExecutorCompleted
        ? (t?.detail?.timeline?.executorCompletedDesc ?? 'Executor completed the work')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      signature: permit.executorCompletionSignature ?? null,
      statusChange: `${statusName(WorkPermitStatus.InProgress)} \u2192 ${statusName(WorkPermitStatus.Completed)}`
    },
    {
      key: 'safetyManager',
      icon: Clock,
      color: 'secondary',
      title: t?.detail?.timeline?.safetyManagerSigned ?? 'Safety Manager Closed',
      timestamp: permit.safetyManagerClosedAt,
      description: permit.isSafetyManagerClosed
        ? (t?.detail?.timeline?.safetyManagerSignedDesc ?? 'Safety manager closed the permit')
        : (t?.detail?.timeline?.empty ?? 'Pending'),
      signature: permit.safetyManagerSignature ?? null,
      statusChange: `${statusName(WorkPermitStatus.Completed)} \u2192 ${statusName(WorkPermitStatus.Closed)}`
    }
  ]

  return (
    <Box sx={{ pb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <History size={17} style={{ color: 'var(--mui-palette-info-main)' }} />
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

      {events.map((ev, idx) => {
        const Icon = ev.icon
        const accentMain = theme.palette[ev.color].main
        const isLast = idx === events.length - 1
        const isActive = !!ev.timestamp

        return (
          <Box key={ev.key} sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
            {!isLast && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 27,
                  top: 56,
                  bottom: -32,
                  width: 2,
                  background: `linear-gradient(to bottom, ${accentMain}40, transparent)`,
                  zIndex: 0
                }}
              />
            )}

            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
              <Box
                sx={{
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: '14px',
                  background: isActive ? `linear-gradient(135deg, ${accentMain}18, ${accentMain}06)` : 'action.hover',
                  border: `2px solid ${isActive ? alpha(accentMain, 0.25) : theme.palette.divider}`,
                  boxShadow: isActive ? `0 4px 12px ${alpha(accentMain, 0.15)}` : 'none',
                  opacity: isActive ? 1 : 0.5
                }}
              >
                <Icon size={22} style={{ color: isActive ? accentMain : theme.palette.text.disabled }} />
              </Box>

              <Box
                sx={{
                  flex: 1,
                  p: 2.5,
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: isActive ? 'divider' : 'action.hover',
                  bgcolor: 'background.paper',
                  position: 'relative',
                  overflow: 'hidden',
                  opacity: isActive ? 1 : 0.5,
                  '&::before': isActive ? {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${accentMain}, ${alpha(accentMain, 0.3)})`
                  } : {}
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.75 }}>
                  <Box>
                    <Typography variant='subtitle2' fontWeight={700} color={isActive ? `${ev.color}.dark` : 'text.disabled'}>
                      {ev.title}
                    </Typography>
                    {ev.statusChange && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                        <Chip
                          label={ev.statusChange}
                          size='small'
                          variant='tonal'
                          color={isActive ? ev.color : 'default'}
                          sx={{ height: 20, fontSize: '0.62rem', fontWeight: 600 }}
                        />
                      </Box>
                    )}
                    {ev.subtitle && (
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                        {ev.subtitle}
                      </Typography>
                    )}
                  </Box>
                  {ev.timestamp && (
                    <Typography
                      variant='caption'
                      color='text.disabled'
                      sx={{ whiteSpace: 'nowrap', ml: 2, flexShrink: 0 }}
                    >
                      {new Date(ev.timestamp).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Typography>
                  )}
                </Box>

                <Typography variant='body2' color={isActive ? 'text.secondary' : 'text.disabled'}>
                  {ev.description}
                </Typography>

                {ev.signature && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      mt: 2,
                      pt: 2,
                      borderTop: `1px solid ${alpha(accentMain, 0.15)}`
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: alpha(accentMain, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className='ri-pen-nib-line' style={{ fontSize: 13, color: accentMain }} />
                    </Box>
                    <Box>
                      <Typography
                        variant='caption'
                        sx={{
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          fontSize: '0.6rem',
                          color: 'text.disabled',
                          display: 'block',
                          mb: 0.5
                        }}
                      >
                        Signature
                      </Typography>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          bgcolor: '#fff',
                          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                          lineHeight: 0,
                          overflow: 'hidden'
                        }}
                      >
                        <img
                          src={ev.signature}
                          alt='signature'
                          style={{ maxWidth: '100%', height: 'auto', maxHeight: 56, display: 'block', objectFit: 'contain' }}
                        />
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default WorkPermitTimeline
