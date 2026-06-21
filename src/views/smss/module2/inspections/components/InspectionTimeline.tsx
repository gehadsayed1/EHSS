import React from 'react'

import { Box, Typography, Avatar, Chip, Paper, Fade } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { PlayCircle, CheckCircle2, AlertTriangle, FileText, Activity, CheckCircle, Calendar, Clock, PenLine } from 'lucide-react'

import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

const parseSig = (v: string | null | undefined): string | null => {
  if (!v) return null
  let result: string

  try { result = JSON.parse(v) } catch { result = v }
  
return result.startsWith('data:image/') ? result : null
}

interface InspectionTimelineProps {
  data: InspectionDataType
  isAr: boolean
  t: any
}

/** Palette keys used by timeline events; all have a `.main` color in MUI. */
type TimelinePaletteColor = 'primary' | 'success' | 'info' | 'warning'

const InspectionTimeline: React.FC<InspectionTimelineProps> = ({ data, isAr, t }) => {
  const theme = useTheme()

  /** Timeline event configuration */
  const timelineEvents = [
    {
      key: 'created',
      icon: FileText,
      color: 'primary' as const,
      title: t?.detail?.timeline?.created ?? 'Inspection Created',

      // Chip label uses the translated title — never the palette key
      chipLabel: t?.detail?.timeline?.created ?? 'Created',
      timestamp: data?.createdAt,
      condition: !!data?.createdAt,
      content: {
        description: (t?.detail?.timeline?.createdDescription ?? 'Inspection {number} created by {name}')
          .replace('{number}', data?.inspectionNumber ?? 'N/A')
          .replace('{name}', data?.inspectorName ?? 'N/A'),
        user: {
          name: data?.inspectorName ?? t?.detail?.timeline?.inspector ?? 'Inspector',
          role: t?.detail?.timeline?.inspector ?? 'Inspector',
          avatar: data?.inspectorName?.charAt(0) ?? 'I'
        }
      }
    },
    {
      key: 'started',
      icon: PlayCircle,
      color: 'success' as const,
      title: t?.detail?.timeline?.executionStarted ?? 'Execution Started',
      chipLabel: t?.detail?.timeline?.executionStarted ?? 'Started',
      timestamp: data?.startTime,
      condition: !!data?.startTime,
      content: {
        description:
          t?.detail?.timeline?.startedDescription ?? 'Inspection execution started and data collection began',
        stats: {
          icon: Activity,
          value: data?.results?.length ?? 0,
          label: t?.detail?.execution?.itemsInspected ?? 'items inspected'
        }
      }
    },
    {
      key: 'completed',
      icon: CheckCircle2,
      color: 'info' as const,
      title: t?.detail?.timeline?.executionCompleted ?? 'Execution Completed',
      chipLabel: t?.detail?.timeline?.executionCompleted ?? 'Completed',
      timestamp: data?.endTime,
      condition: !!data?.endTime,
      content: {
        description: t?.detail?.timeline?.completedDescription ?? 'Inspection execution completed successfully',
        stats: {
          icon: CheckCircle,
          value: `${data?.results?.filter(r => r.isCompliant === true).length ?? 0} / ${data?.results?.filter(r => r.isCompliant === false).length ?? 0}`,
          label: `${t?.detail?.execution?.compliant ?? 'Compliant'} / ${t?.detail?.execution?.nonCompliant ?? 'Non-Compliant'}`
        }
      }
    },
    {
      key: 'findings',
      icon: AlertTriangle,
      color: 'warning' as const,
      title: t?.detail?.timeline?.findingsIdentified ?? 'Findings Identified',
      chipLabel: t?.detail?.timeline?.findingsIdentified ?? 'Findings',
      timestamp: data?.findings?.[0]?.createdAt,
      condition: !!(data?.findings && data.findings.length > 0),
      content: {
        description: (
          t?.detail?.timeline?.findingsDescription ?? '{count} findings identified requiring corrective actions'
        ).replace('{count}', String(data?.findings?.length ?? 0)),
        stats: {
          icon: AlertTriangle,
          value: `${data?.findings?.filter(f => f.correctiveStatusName === 'Open').length ?? 0} / ${data?.findings?.filter(f => f.correctiveStatusName === 'Closed').length ?? 0}`,
          label: `${t?.detail?.timeline?.open ?? 'Open'} / ${t?.detail?.timeline?.closed ?? 'Closed'}`
        }
      }
    },
    {
      key: 'signed',
      icon: PenLine,
      color: 'success' as const,
      title: t?.detail?.timeline?.inspectorSigned ?? 'Inspector Signed',
      chipLabel: t?.detail?.timeline?.signed ?? 'Signed',
      timestamp: data?.endTime,
      condition: !!data?.isInspectorSigned,
      content: {
        description: t?.detail?.timeline?.inspectorSignedDescription ?? 'Inspection has been signed by the inspector',
        signature: parseSig(data?.inspectorSignature) ?? null
      }
    }
  ]

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const TimelineEventCard = ({ event, index }: { event: (typeof timelineEvents)[0]; index: number }) => {
    const Icon = event.icon
    const filteredEvents = timelineEvents.filter(e => e.condition)
    const isLast = index === filteredEvents.length - 1
    const accentMain = theme.palette[event.color as TimelinePaletteColor].main

    return (
      <Fade in timeout={300 + index * 100}>
        <Box sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
          {/* Timeline connector line with gradient */}
          {!isLast && (
            <Box
              sx={{
                position: 'absolute',
                left: { xs: 28, sm: 32 },
                top: { xs: 56, sm: 64 },
                bottom: -32,
                width: 2,
                background: `linear-gradient(to bottom, ${accentMain}20, transparent)`,
                zIndex: 0
              }}
            />
          )}

          {/* Event node with enhanced styling */}
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
            {/* Icon container with enhanced design */}
            <Box
              sx={{
                position: 'relative',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: { xs: 56, sm: 64 },
                height: { xs: 56, sm: 64 },
                borderRadius: '16px',
                background: `linear-gradient(135deg, ${accentMain}15, ${accentMain}05)`,
                border: `2px solid ${alpha(accentMain, 0.2)}`,
                boxShadow: `0 4px 12px ${alpha(accentMain, 0.15)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'scale(1.05)',
                  boxShadow: `0 6px 20px ${alpha(accentMain, 0.25)}`
                }
              }}
            >
              <Icon
                size={24}
                style={{
                  color: accentMain,
                  strokeWidth: 2
                }}
              />

              {/* Pulsing dot for active status */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: accentMain,
                  border: '2px solid',
                  borderColor: 'background.paper',
                  animation: 'pulse 2s infinite'
                }}
              />
            </Box>

            {/* Enhanced content card */}
            <Paper
              elevation={0}
              sx={{
                flex: 1,
                p: { xs: 3, sm: 4 },
                borderRadius: '16px',
                background: `linear-gradient(135deg, ${theme.palette.background.paper}, ${alpha(accentMain, 0.02)})`,
                border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: `linear-gradient(90deg, ${accentMain}, ${alpha(accentMain, 0.6)})`
                }
              }}
            >
              {/* Header with timestamp */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                <Box>
                  <Typography
                    variant='h6'
                    fontWeight={700}
                    sx={{
                      color: accentMain,
                      fontSize: { xs: '1.1rem', sm: '1.25rem' }
                    }}
                  >
                    {event.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Calendar size={14} style={{ color: theme.palette.text.secondary }} />
                    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
                      {formatTimestamp(event.timestamp!)}
                    </Typography>
                  </Box>
                </Box>

                {/* Status chip — uses translated label, never the palette key */}
                <Chip
                  size='small'
                  label={event.chipLabel}
                  sx={{
                    bgcolor: alpha(accentMain, 0.1),
                    color: accentMain,
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 24,
                    textTransform: 'capitalize'
                  }}
                />
              </Box>

              {/* Description */}
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{
                  mb: 3,
                  lineHeight: 1.6,
                  fontSize: { xs: '0.875rem', sm: '0.9rem' }
                }}
              >
                {event.content.description}
              </Typography>

              {/* User info or stats */}
              {event.content.user ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: alpha(accentMain, 0.1),
                      color: accentMain,
                      fontWeight: 600,
                      fontSize: '0.9rem'
                    }}
                  >
                    {event.content.user.avatar}
                  </Avatar>
                  <Box>
                    <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.2 }}>
                      {event.content.user.name}
                    </Typography>
                    <Typography
                      variant='caption'
                      color='text.secondary'
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                    >
                      {event.content.user.role}
                    </Typography>
                  </Box>
                </Box>
              ) : event.content.stats ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 40,
                      height: 40,
                      borderRadius: '12px',
                      bgcolor: alpha(accentMain, 0.1),
                      color: accentMain
                    }}
                  >
                    <event.content.stats.icon size={20} />
                  </Box>
                  <Box>
                    <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.2 }}>
                      {event.content.stats.value}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {event.content.stats.label}
                    </Typography>
                  </Box>
                </Box>
              ) : null}

              {/* Signature display - same pattern as work permit timeline */}
              {(event.content as any).signature && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mt: 2, pt: 2, borderTop: `1px solid ${alpha(accentMain, 0.15)}` }}>
                  <Box sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: alpha(accentMain, 0.1), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <PenLine size={13} style={{ color: accentMain }} />
                  </Box>
                  <Box>
                    <Typography variant='caption' sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.6rem', color: 'text.disabled', display: 'block', mb: 0.5 }}>
                      {t?.detail?.signature ?? 'Signature'}
                    </Typography>
                    <Box sx={{ p: 1, borderRadius: 1.5, bgcolor: '#fff', border: `1px solid ${alpha(theme.palette.divider, 0.5)}`, lineHeight: 0, overflow: 'hidden' }}>
                      <img
                        src={(event.content as any).signature}
                        alt='signature'
                        style={{ maxWidth: '100%', height: 'auto', maxHeight: 56, display: 'block', objectFit: 'contain' }}
                      />
                    </Box>
                  </Box>
                </Box>
              )}
            </Paper>
          </Box>
        </Box>
      </Fade>
    )
  }

  return (
    <Box sx={{ pb: 2 }}>
      {/* Enhanced header section */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
          {/* Enhanced header section */}
          <Activity size={28} style={{ color: theme.palette.primary.main }} />
          <Typography
            variant='h4'
            fontWeight={700}
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            {t?.detail?.timeline?.title || 'Inspection Timeline'}
          </Typography>
        </Box>
        <Typography
          variant='body1'
          color='text.secondary'
          sx={{
            maxWidth: 600,
            mx: 'auto',
            lineHeight: 1.6
          }}
        >
          {t?.detail?.timeline?.description ||
            'Track all actions performed on this inspection with dates and signatures.'}
        </Typography>
      </Box>

      {/* Timeline events */}
      {timelineEvents.filter(e => e.condition).length > 0 ? (
        <Box sx={{ position: 'relative' }}>
          {timelineEvents
            .filter(e => e.condition)
            .map((event, index) => (
              <TimelineEventCard key={event.key} event={event} index={index} />
            ))}
        </Box>
      ) : (

        /* Enhanced empty state */
        <Paper
          elevation={0}
          sx={{
            p: 8,
            textAlign: 'center',
            borderRadius: '20px',
            background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.action.hover, 0.3)})`,
            border: `2px dashed ${alpha(theme.palette.divider, 0.5)}`
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.text.disabled, 0.1),
              mb: 3,
              mx: 'auto'
            }}
          >
            <Clock size={40} style={{ color: theme.palette.text.disabled }} />
          </Box>
          <Typography variant='h6' color='text.secondary' fontWeight={600} gutterBottom>
            {t?.detail?.timeline?.noActivity || 'No activity yet'}
          </Typography>
          <Typography
            color='text.secondary'
            variant='body2'
            sx={{
              maxWidth: 400,
              mx: 'auto',
              lineHeight: 1.6
            }}
          >
            {t?.detail?.timeline?.noActivityDescription || 'Inspection activity timeline will appear here'}
          </Typography>
        </Paper>
      )}
    </Box>
  )
}

export default InspectionTimeline
