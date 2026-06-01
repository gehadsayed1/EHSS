'use client'

import { Box, Typography, Paper } from '@mui/material'
import { Clock, ShieldCheck, UserCheck, UserCog, Play, FileCheck, ScrollText } from 'lucide-react'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'

interface TimelineEvent {
  icon: React.ReactNode
  label: string
  description: string
  date: string | null
  signedBy: string | null
  color: string
}

interface Props {
  permit: WorkPermitDetail
}

const WorkPermitTimeline = ({ permit }: Props) => {
  const t = useWorkPermitTranslations()

  const events: TimelineEvent[] = [
    {
      icon: <FileCheck size={18} />,
      label: t?.detail?.timeline?.permitCreated ?? 'Permit Created',
      description: t?.detail?.timeline?.permitCreatedDesc ?? 'The permit was created',
      date: permit.createdAt,
      signedBy: permit.createdByName ?? null,
      color: '#16B1FF'
    },
    {
      icon: <UserCheck size={18} />,
      label: t?.detail?.timeline?.deptHeadSigned ?? 'Dept. Head Signed',
      description: t?.detail?.timeline?.deptHeadSignedDesc ?? 'Department head approved the permit',
      date: permit.deptHeadSignedAt,
      signedBy: permit.requestedByDeptHeadName ?? null,
      color: '#FF8C00'
    },
    {
      icon: <UserCog size={18} />,
      label: t?.detail?.timeline?.groupSupervisorSigned ?? 'Group Supervisor Signed',
      description: t?.detail?.timeline?.groupSupervisorSignedDesc ?? 'Group supervisor acknowledged',
      date: permit.groupSupervisorSignedAt,
      signedBy: permit.requestedByGroupSupervisorName ?? null,
      color: '#1E88E5'
    },
    {
      icon: <ShieldCheck size={18} />,
      label: t?.detail?.timeline?.safetySupervisorSigned ?? 'Safety Supervisor Signed',
      description: t?.detail?.timeline?.safetySupervisorSignedDesc ?? 'Safety supervisor approved the permit',
      date: permit.safetySupervisorSignedAt,
      signedBy: permit.safetySupervisorName ?? null,
      color: '#56CA00'
    },
    {
      icon: <Play size={18} />,
      label: t?.detail?.timeline?.workStarted ?? 'Work Started',
      description: t?.detail?.timeline?.workStartedDesc ?? 'Work started on site',
      date: null,
      signedBy: null,
      color: '#16B1FF'
    },
    {
      icon: <ScrollText size={18} />,
      label: t?.detail?.timeline?.executorCompleted ?? 'Executor Completed',
      description: t?.detail?.timeline?.executorCompletedDesc ?? 'Executor completed the work',
      date: permit.executorCompletedAt,
      signedBy: permit.executorName ?? null,
      color: '#8C57FF'
    },
    {
      icon: <Clock size={18} />,
      label: t?.detail?.timeline?.safetyManagerSigned ?? 'Safety Manager Closed',
      description: t?.detail?.timeline?.safetyManagerSignedDesc ?? 'Safety manager closed the permit',
      date: permit.safetyManagerClosedAt,
      signedBy: null,
      color: '#8A8D93'
    }
  ]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant='h6' fontWeight={700}>{t?.detail?.timeline?.title ?? 'Timeline'}</Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
        {t?.detail?.timeline?.subtitle ?? 'Permit lifecycle events'}
      </Typography>
      <Box sx={{ position: 'relative', pl: 4 }}>
        <Box sx={{ position: 'absolute', left: 14, top: 0, bottom: 0, width: 2, bgcolor: 'divider' }} />
        {events.map((event, idx) => (
          <Box key={idx} sx={{ position: 'relative', pb: 3, '&:last-child': { pb: 0 } }}>
            <Box sx={{
              position: 'absolute', left: -27, top: 2, width: 32, height: 32, borderRadius: '50%',
              bgcolor: event.date ? `${event.color}20` : 'action.hover',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid', borderColor: event.date ? event.color : 'divider',
              color: event.date ? event.color : 'text.disabled',
              zIndex: 1
            }}>
              {event.icon}
            </Box>
            <Paper sx={{
              p: 2, borderRadius: 2, opacity: event.date ? 1 : 0.5,
              border: '1px solid', borderColor: event.date ? 'divider' : 'action.hover'
            }}>
              <Typography variant='subtitle2' fontWeight={600}>{event.label}</Typography>
              <Typography variant='caption' color='text.secondary' display='block'>
                {event.description}
              </Typography>
              {event.date && (
                <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                  <Typography variant='caption' color='text.disabled'>
                    {new Date(event.date).toLocaleString()}
                  </Typography>
                  {event.signedBy && (
                    <Typography variant='caption' color='text.disabled'>
                      by {event.signedBy}
                    </Typography>
                  )}
                </Box>
              )}
              {!event.date && (
                <Typography variant='caption' color='text.disabled' fontStyle='italic'>
                  {t?.detail?.timeline?.empty ?? 'Pending'}
                </Typography>
              )}
            </Paper>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default WorkPermitTimeline
