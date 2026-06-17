'use client'

import { useState, useCallback } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Switch,
  Alert,
  Snackbar,
  CircularProgress,
  Chip
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import TeamAssignmentModal from './TeamAssignmentModal'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { patchTeamAssignmentAction, deleteTeamAssignmentAction } from '@/server/actions/evacuationActions'
import type { TeamAssignmentDto } from '../../module2/evacuations/types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

type Props = {
  initialAssignments: TeamAssignmentDto[]
  ssrUsers?: { id: string; name: string }[]
}

const TeamAssignmentsTable = ({ initialAssignments, ssrUsers = [] }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEvacuationTranslations()
  const ta = t.teamAssignments

  const [assignments, setAssignments] = useState<TeamAssignmentDto[]>(initialAssignments)
  const [toggling, setToggling] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const handleToggle = useCallback(
    async (id: string, currentActive: boolean) => {
      setToggling(id)

      try {
        const result = await patchTeamAssignmentAction(id, !currentActive)

        if (!result.success) {
          showSnackbar(result.error || 'Failed to update', 'error')
          
return
        }

        setAssignments(prev => prev.map(a => (a.id === id ? { ...a, isActive: !currentActive } : a)))
        showSnackbar(ta.snackbar.toggleSuccess, 'success')
      } catch {
        showSnackbar('An unexpected error occurred', 'error')
      } finally {
        setToggling(null)
      }
    },
    [ta.snackbar.toggleSuccess]
  )

  const handleDelete = useCallback(
    async (id: string) => {
      setDeleting(id)

      try {
        const result = await deleteTeamAssignmentAction(id)

        if (!result.success) {
          showSnackbar(result.error || 'Failed to delete', 'error')
          
return
        }

        setAssignments(prev => prev.filter(a => a.id !== id))
        showSnackbar(ta.snackbar.deleteSuccess, 'success')
      } catch {
        showSnackbar('An unexpected error occurred', 'error')
      } finally {
        setDeleting(null)
      }
    },
    [ta.snackbar.deleteSuccess]
  )

  const handleCreateSuccess = useCallback(() => {
    showSnackbar(ta.snackbar.createSuccess, 'success')

    // Refresh the page to get updated list
    window.location.reload()
  }, [ta.snackbar.createSuccess])

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Header */}
        <Box
          sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  bgcolor: 'warning.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i className='ri-team-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }} />
              </Box>
              <Typography variant='h5' fontWeight={700}>
                {ta.page.title}
              </Typography>
            </Box>
            <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
              {ta.page.subtitle}
            </Typography>
          </Box>

          <PermissionGate permission={PERMISSIONS.EVACUATION.TEAM_ASSIGN}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                color: 'warning',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: ta.form.createTitle
              }}
              dialog={TeamAssignmentModal}
              dialogProps={{ ssrUsers, onSuccess: handleCreateSuccess }}
            />
          </PermissionGate>
        </Box>

        {/* Table */}
        <Card
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
        >
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                  {[
                    ta.table.columns.role,
                    ta.table.columns.user,
                    ta.table.columns.priority,
                    ta.table.columns.status,
                    ta.table.columns.actions
                  ].map((col, idx) => (
                    <TableCell
                      key={idx}
                      align={idx === 4 ? 'center' : 'left'}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {assignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Box sx={{ textAlign: 'center', py: 6 }}>
                        <i className='ri-team-line' style={{ fontSize: 40, opacity: 0.2 }} />
                        <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
                          {ta.table.emptyState}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  assignments
                    .sort((a, b) => a.priority - b.priority)
                    .map(assignment => (
                      <TableRow key={assignment.id} hover sx={{ '&:last-child td': { border: 0 } }}>
                        <TableCell sx={{ py: 2, px: 2 }}>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? assignment.roleNameAr || assignment.roleName : assignment.roleName}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {isAr ? assignment.roleName : assignment.roleNameAr}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 2, px: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                            <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5 }} />
                            <Typography variant='body2'>{assignment.userName}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ py: 2, px: 2 }}>
                          <Chip
                            size='small'
                            label={assignment.priority}
                            sx={{ height: 22, fontSize: '0.75rem', fontWeight: 700, bgcolor: 'action.hover' }}
                          />
                        </TableCell>
                        <TableCell sx={{ py: 2, px: 2 }}>
                          {toggling === assignment.id ? (
                            <CircularProgress size={20} />
                          ) : (
                            <Switch
                              checked={assignment.isActive}
                              onChange={() => handleToggle(assignment.id, assignment.isActive)}
                              color='success'
                              size='small'
                            />
                          )}
                        </TableCell>
                        <TableCell align='center' sx={{ py: 2, px: 1 }}>
                          <PermissionGate permission={PERMISSIONS.EVACUATION.TEAM_ASSIGN}>
                            <Tooltip title={t.common.delete} arrow>
                              <IconButton
                                size='small'
                                color='error'
                                disabled={deleting === assignment.id}
                                onClick={() => handleDelete(assignment.id)}
                              >
                                {deleting === assignment.id ? (
                                  <CircularProgress size={14} color='inherit' />
                                ) : (
                                  <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                                )}
                              </IconButton>
                            </Tooltip>
                          </PermissionGate>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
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

export default TeamAssignmentsTable
