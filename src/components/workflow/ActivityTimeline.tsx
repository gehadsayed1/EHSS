'use client'

import React from 'react'

import {
  Box,
  Typography,
  Avatar,
  Chip,
  Paper,
  Fade,
  useMediaQuery,
  useTheme,
  alpha,
  Stack
} from '@mui/material'
import {
  Calendar,
  Clock,
  Activity
} from 'lucide-react'

export interface TimelineEvent {
  key: string
  icon: any
  color: 'primary' | 'success' | 'info' | 'warning' | 'error' | 'secondary' | 'default'
  title: string
  timestamp: string | null | undefined
  condition: boolean
  content: {
    description: string
    user?: {
      name: string
      role: string
      avatar?: string
    }
    stats?: {
      icon: any
      value: string | number
      label: string
    }
  }
}

interface ActivityTimelineProps {
  events: TimelineEvent[]
  title?: string
  description?: string
  emptyTitle?: string
  emptyDescription?: string
  isAr?: boolean
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  events,
  title,
  description,
  emptyTitle = 'No activity yet',
  emptyDescription = 'Activity timeline will appear here',
  isAr = false
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const formatTimestamp = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (e) {
      return timestamp
    }
  }

  const activeEvents = events.filter(e => e.condition)

  const TimelineEventCard = ({ event, index }: { event: TimelineEvent; index: number }) => {
    const Icon = event.icon
    const isLast = index === activeEvents.length - 1
    const accentMain = (theme.palette as any)[event.color]?.main || theme.palette.primary.main

    return (
      <Fade in timeout={300 + index * 100}>
        <Box sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
          {/* Timeline connector line with gradient */}
          {!isLast && (
            <Box sx={{
              position: 'absolute',
              left: { xs: 28, sm: 32 },
              top: { xs: 56, sm: 64 },
              bottom: -32,
              width: 2,
              background: `linear-gradient(to bottom, ${accentMain}20, transparent)`,
              zIndex: 0
            }} />
          )}

          {/* Event node */}
          <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
            {/* Icon container */}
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

              {/* Pulsing dot for the first/most recent event */}
              {index === 0 && (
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
                    animation: 'pulse 2s infinite',
                    '@keyframes pulse': {
                      '0%': { boxShadow: `0 0 0 0 ${alpha(accentMain, 0.4)}` },
                      '70%': { boxShadow: `0 0 0 10px ${alpha(accentMain, 0)}` },
                      '100%': { boxShadow: `0 0 0 0 ${alpha(accentMain, 0)}` }
                    }
                  }}
                />
              )}
            </Box>

            {/* Content card */}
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
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography
                    variant='h6'
                    fontWeight={700}
                    sx={{
                      color: accentMain,
                      fontSize: { xs: '1rem', sm: '1.1rem' }
                    }}
                  >
                    {event.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Calendar size={14} style={{ color: theme.palette.text.secondary }} />
                    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
                      {event.timestamp ? formatTimestamp(event.timestamp) : '—'}
                    </Typography>
                  </Box>
                </Box>

                <Chip
                  size='small'
                  label={event.color}
                  variant='tonal'
                  color={event.color as any}
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    height: 22,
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
                  fontSize: { xs: '0.85rem', sm: '0.9rem' }
                }}
              >
                {event.content.description}
              </Typography>

              {/* User info or stats */}
              {event.content.user ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(accentMain, 0.1),
                      color: accentMain,
                      fontWeight: 600,
                      fontSize: '0.85rem'
                    }}
                  >
                    {event.content.user.avatar || event.content.user.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant='body2' fontWeight={600} sx={{ lineHeight: 1.2 }}>
                      {event.content.user.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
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
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      bgcolor: alpha(accentMain, 0.1),
                      color: accentMain
                    }}
                  >
                    <event.content.stats.icon size={18} />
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
            </Paper>
          </Box>
        </Box>
      </Fade>
    )
  }

  return (
    <Box sx={{ pb: 2 }}>
      {(title || description) && (
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          {title && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 1 }}>
              <Activity size={24} className='text-primary' />
              <Typography variant='h5' fontWeight={800}>{title}</Typography>
            </Box>
          )}
          {description && (
            <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 600, mx: 'auto' }}>
              {description}
            </Typography>
          )}
        </Box>
      )}

      {activeEvents.length > 0 ? (
        <Box sx={{ position: 'relative' }}>
          {activeEvents.map((event, index) => (
            <TimelineEventCard key={event.key} event={event} index={index} />
          ))}
        </Box>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            textAlign: 'center',
            borderRadius: '20px',
            bgcolor: 'action.hover',
            border: `2px dashed ${alpha(theme.palette.divider, 0.5)}`
          }}
        >
          <Box sx={{ mb: 2, color: 'text.disabled' }}>
            <Clock size={40} />
          </Box>
          <Typography variant='h6' color='text.secondary' fontWeight={600} gutterBottom>
            {emptyTitle}
          </Typography>
          <Typography color='text.secondary' variant='body2'>
            {emptyDescription}
          </Typography>
        </Paper>
      )}
    </Box>
  )
}

export default ActivityTimeline
