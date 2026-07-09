'use client'

import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Tooltip,
  Divider
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { TeamMemberDto } from '../types/evacuation-contracts'
import { completeTeamMemberAction } from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

interface TeamMembersPanelProps {
  teamMembers: TeamMemberDto[]
  evacuationId: string
  evacuationStatus: number
  onSuccess: () => void
}

const TeamMembersPanel = ({ teamMembers, evacuationId, evacuationStatus, onSuccess }: TeamMembersPanelProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEvacuationTranslations()

  const [completing, setCompleting] = useState<string | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const canComplete = evacuationStatus === 2 // Completed only

  const handleComplete = async (memberId: string) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[TeamMembersPanel] Complete clicked:', { memberId, evacuationId })
    }
    setCompleting(memberId)
    try {
      const result = await completeTeamMemberAction(evacuationId, memberId)
      if (process.env.NODE_ENV === 'development') {
        if (result.success) {
          console.log('[TeamMembersPanel] Complete SUCCESS:', { memberId })
        } else {
          console.error('[TeamMembersPanel] Complete FAILED:', result.error)
        }
      }
      if (!result.success) {
        const isOwnershipError = result.error?.includes('إنهاء إجراءاتك الخاصة')
        setSnackbar({
          open: true,
          message: isOwnershipError ? t.detail.teamMembers.notOwnMember : (result.error || 'Failed to complete'),
          severity: 'error'
        })
        return
      }
      setSnackbar({
        open: true,
        message: t.detail.teamMembers.proceduresCompleted,
        severity: 'success'
      })
      onSuccess()
    } catch {
      console.error('[TeamMembersPanel] Complete exception:', { memberId })
      setSnackbar({
        open: true,
        message: t.form.errors.unexpectedError,
        severity: 'error'
      })
    } finally {
      setCompleting(null)
    }
  }

  if (teamMembers.length === 0) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 6,
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: '10px'
        }}
      >
        <i className='ri-team-line' style={{ fontSize: 40, opacity: 0.2 }} />
        <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
          {t.detail.noTeamMembers}
        </Typography>
      </Box>
    )
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {teamMembers.map(member => (
          <Card
            key={member.id}
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: member.proceduresCompleted ? 'success.light' : 'divider',
              borderRadius: '12px',
              overflow: 'hidden',
              transition: 'border-color 0.2s'
            }}
          >
            {/* Accent bar */}
            <Box
              sx={{
                height: 3,
                bgcolor: member.proceduresCompleted ? 'success.main' : 'warning.main',
                opacity: 0.7
              }}
            />
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  {/* Member name */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        bgcolor: 'primary.lighter',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className='ri-user-line' style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)' }} />
                    </Box>
                    <Box>
                      <Typography variant='subtitle2' fontWeight={700}>
                        {isAr ? member.memberNameAr || member.memberName : member.memberName}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {isAr ? member.roleNameAr || member.roleName : member.roleName}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Assigned procedures */}
                  {member.assignedProcedures && member.assignedProcedures.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                      <Typography
                        variant='caption'
                        fontWeight={600}
                        color='text.secondary'
                        sx={{ display: 'block', mb: 0.75 }}
                      >
                        {t.detail.teamMembers.assignedProcedures}
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                        {member.assignedProcedures
                          .filter(p => p && (p.step || p.stepAr))
                          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                          .map((proc, idx) => (
                            <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                              <Box
                                sx={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: '50%',
                                  bgcolor: 'action.hover',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  mt: 0.25
                                }}
                              >
                                <Typography variant='caption' fontWeight={700} sx={{ fontSize: '0.65rem' }}>
                                  {proc.order ?? idx + 1}
                                </Typography>
                              </Box>
                              <Typography variant='body2' color='text.secondary'>
                                {isAr ? proc.stepAr || proc.step : proc.step}
                              </Typography>
                            </Box>
                          ))}
                      </Box>
                    </Box>
                  )}

                  {/* Completion timestamp */}
                  {member.proceduresCompleted && member.proceduresCompletedAt && (
                    <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <i className='ri-time-line' style={{ fontSize: 12, opacity: 0.5 }} />
                      <Typography variant='caption' color='text.disabled'>
                        {new Date(member.proceduresCompletedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {/* Status + action */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                  <Chip
                    size='small'
                    label={
                      member.proceduresCompleted ? t.detail.teamMembers.statusCompleted : t.detail.teamMembers.statusPending
                    }
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      ...(member.proceduresCompleted
                        ? { color: 'success.dark', bgcolor: 'success.lighter' }
                        : { color: 'warning.dark', bgcolor: 'warning.lighter' })
                    }}
                  />
                  {canComplete && !member.proceduresCompleted && (
                    <PermissionGate permission={PERMISSIONS.EVACUATION.TEAM_ASSIGN}>
                      <Tooltip title={t.detail.teamMembers.markCompleted} arrow>
                        <Button
                          size='small'
                          variant='outlined'
                          color='success'
                          disabled={completing === member.memberId}
                          onClick={() => handleComplete(member.memberId)}
                          startIcon={
                            completing === member.memberId ? (
                              <CircularProgress size={12} color='inherit' />
                            ) : (
                              <i className='ri-check-line' style={{ fontSize: 14 }} />
                            )
                          }
                          sx={{ borderRadius: '8px', fontSize: '0.75rem', py: 0.5, px: 1.5 }}
                        >
                          {t.detail.teamMembers.complete}
                        </Button>
                      </Tooltip>
                    </PermissionGate>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  )
}

export default TeamMembersPanel
