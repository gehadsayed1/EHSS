'use client'

import { Box, Typography, Card, CardContent, Chip, Tooltip } from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import type { TeamAssignmentDto } from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

interface TeamAssignmentsViewProps {
  assignments: TeamAssignmentDto[]
  isAr: boolean
}

const TeamAssignmentsView = ({ assignments, isAr }: TeamAssignmentsViewProps) => {
  const theme = useTheme()
  const t = useEvacuationTranslations()

  const activeAssignments = assignments
    .filter(a => a.isActive)
    .sort((a, b) => a.priority - b.priority)

  if (activeAssignments.length === 0) {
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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {activeAssignments.map(assignment => (
        <Card
          key={assignment.id}
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '12px',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              height: 3,
              bgcolor: alpha(theme.palette.primary.main, 0.5)
            }}
          />
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i className='ri-user-line' style={{ fontSize: 18, color: theme.palette.primary.main }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Tooltip title={assignment.userName}>
                  <Typography variant='subtitle2' fontWeight={700} noWrap>
                    {assignment.userName}
                  </Typography>
                </Tooltip>
                <Typography variant='caption' color='text.secondary'>
                  {isAr ? assignment.roleNameAr || assignment.roleName : assignment.roleName}
                </Typography>
              </Box>
              <Chip
                size='small'
                label={`#${assignment.priority}`}
                sx={{
                  height: 20,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: 'text.secondary',
                  bgcolor: 'action.hover'
                }}
              />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}

export default TeamAssignmentsView
