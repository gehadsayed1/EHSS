import { useState, useEffect } from 'react'
import {
  Typography,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  Snackbar,
  Alert
} from '@mui/material'

import type { RiskDataType } from '@/services/riskService'
import { getUsers, type User } from '@/services/usersService'
import { getDepartments } from '@/services/departmentService'
import { getRiskControls, deleteRiskControl, type RiskControlResponse } from '@/services/riskControlsService'
import { getControlTypeName } from '@/constants/controlTypes'
import RiskControlsForm from './RiskControlsForm'
import ControlDetailsDialog from './ControlDetailsDialog'
import VerifyControlButton from './VerifyControlButton'

type Props = {
  risk: RiskDataType
}

const ControlsSection = ({ risk }: Props) => {
  const [showForm, setShowForm] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [selectedControl, setSelectedControl] = useState<any>(null)
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [controls, setControls] = useState<RiskControlResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // Fetch controls when component mounts or risk ID changes
  useEffect(() => {
    const fetchControls = async () => {
      try {
        console.log('Fetching controls for risk:', risk.id)
        const controlsData = await getRiskControls(risk.id)
        console.log('Controls fetched:', controlsData?.length || 0)
        setControls(controlsData || [])
      } catch (error) {
        console.error('Error fetching controls:', error)
        setControls([])
      } finally {
        setLoading(false)
      }
    }

    if (risk.id) {
      fetchControls()
    }
  }, [risk.id])

  useEffect(() => {
    const fetchLookupData = async () => {
      try {
        const [usersData, departmentsData] = await Promise.all([getUsers(), getDepartments()])
        setUsers(usersData)
        setDepartments(departmentsData)
      } catch (error) {
        console.error('Error fetching lookup data:', error)
      }
    }
    fetchLookupData()
  }, [])

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId)
    return user?.fullName || 'N/A'
  }

  const getDepartmentName = (departmentId: string) => {
    const department = departments.find(d => d.id === departmentId)
    return department?.name || 'N/A'
  }

  const refreshControls = async () => {
    try {
      console.log('Refreshing controls for risk:', risk.id)
      const controlsData = await getRiskControls(risk.id)
      console.log('Controls refreshed:', controlsData?.length || 0)
      console.log(
        'Controls data details:',
        controlsData?.map(c => ({
          id: c.id,
          responsibleUserId: c.responsibleUserId,
          responsibleUserName: c.responsibleUserName
        }))
      )
      setControls(controlsData || [])
    } catch (error) {
      console.error('Error refreshing controls:', error)
    }
  }

  const handleViewDetails = (control: any) => {
    setSelectedControl(control)
    setShowDetailsDialog(true)
  }

  const handleCloseDetails = () => {
    setShowDetailsDialog(false)
    setSelectedControl(null)
  }

  const handleEditControl = (control: any) => {
    setSelectedControl(control)
    setShowDetailsDialog(true)
    // The dialog will show the edit button which opens the edit form
  }

  const handleDeleteControl = async (control: any) => {
    if (!window.confirm('Are you sure you want to delete this control? This action cannot be undone.')) {
      return
    }

    try {
      console.log('Deleting control:', control.id)
      await deleteRiskControl(control.id)
      console.log('Control deleted successfully')
      // Refresh the controls list
      refreshControls()
    } catch (error) {
      console.error('Error deleting control:', error)
      alert('Failed to delete control. Please try again.')
    }
  }

  const handleVerifySuccess = (controlId: string, newStatus: number) => {
    // Optimistic update — patch the control in local state immediately
    setControls(prev => prev.map(c => (c.id === controlId ? { ...c, verificationStatus: newStatus } : c)))
    setToast({ open: true, message: 'Control verification updated', severity: 'success' })
    // Background refetch to sync backend-resolved fields (statusName, statusColor, verifiedAt)
    refreshControls()
  }

  const handleVerifyError = (msg: string) => {
    setToast({ open: true, message: msg, severity: 'error' })
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>Loading control measures...</Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h6' fontWeight={600}>
            Control Measures
          </Typography>
          <Chip
            label={controls.length}
            size='small'
            color='primary'
            variant='outlined'
            sx={{ height: 24, fontSize: '0.75rem' }}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' style={{ fontSize: 16 }} />}
            onClick={() => setShowForm(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              px: 2,
              py: 0.75,
              borderRadius: 1,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              '&:hover': {
                boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                transform: 'translateY(-1px)'
              },
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Create Control
          </Button>
          <IconButton
            size='small'
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: 'action.hover'
              }
            }}
            onClick={refreshControls}
            title='Refresh Controls'
          >
            <i className='ri-refresh-line' />
          </IconButton>
          <IconButton
            size='small'
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                bgcolor: 'action.hover'
              }
            }}
            title='Export Controls'
          >
            <i className='ri-download-line' />
          </IconButton>
        </Box>
      </Box>

      {controls.length > 0 ? (
        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'grey.300',
              borderRadius: 0,
              overflow: 'hidden',
              minWidth: 'max-content'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Control #</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Control Type</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Responsible User</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Responsible Department</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Start Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Due Date</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>Verification Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align='center'>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {controls.map((control: any, index: number) => (
                  <TableRow
                    key={control.id || index}
                    sx={{
                      '&:hover': { bgcolor: 'action.hover' },
                      '&:last-child td': { border: 0 }
                    }}
                  >
                    <TableCell sx={{ py: 2.5 }}>
                      <Typography variant='body2' fontWeight={600} sx={{ fontSize: '0.82rem' }}>
                        {control.controlNumber || `CTL-${index + 1}`}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Chip
                        label={control.controlTypeName || getControlTypeName(control.controlType, 'en')}
                        size='small'
                        sx={{
                          bgcolor: 'var(--mui-palette-primary-lighter)',
                          color: 'primary.main',
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          height: 24
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Box>
                        <Typography variant='body2' fontWeight={500} sx={{ mb: 0.5 }}>
                          {control.description || control.controlDescription}
                        </Typography>
                        {control.descriptionAr && (
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{ display: 'block', lineHeight: 1.3 }}
                          >
                            {control.descriptionAr}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background:
                              'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700, lineHeight: 1 }}>
                            {(control.responsibleUserName || getUserName(control.responsibleUserId))
                              ?.charAt(0)
                              ?.toUpperCase() || '?'}
                          </Typography>
                        </Box>
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {control.responsibleUserName || getUserName(control.responsibleUserId)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i
                          className='ri-building-line'
                          style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                        />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {control.responsibleDepartmentName || getDepartmentName(control.responsibleDepartmentId)}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      {control.startDate && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-calendar-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {new Date(control.startDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      {control.dueDate && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-calendar-check-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {new Date(control.dueDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      {/* Verification status badge — driven by backend verificationStatus integer */}
                      {(() => {
                        const status = control.verificationStatus ?? 0
                        const cfg =
                          status === 2
                            ? { emoji: '🟢', labelEn: 'Verified', labelAr: 'محقق', color: 'success' as const }
                            : status === 1
                              ? {
                                  emoji: '🟡',
                                  labelEn: 'In Progress',
                                  labelAr: 'قيد التحقق',
                                  color: 'warning' as const
                                }
                              : { emoji: '🔴', labelEn: 'Not Verified', labelAr: 'غير محقق', color: 'error' as const }
                        return (
                          <Chip
                            icon={<span style={{ fontSize: 12, marginLeft: 4 }}>{cfg.emoji}</span>}
                            label={`${cfg.labelEn} / ${cfg.labelAr}`}
                            color={cfg.color}
                            size='small'
                            variant='outlined'
                            sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                          />
                        )
                      })()}
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }} align='center'>
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                        <VerifyControlButton
                          controlId={control.id}
                          currentStatus={control.verificationStatus ?? 0}
                          onSuccess={handleVerifySuccess}
                          onError={handleVerifyError}
                        />
                        <Tooltip title='View Details'>
                          <Button
                            variant='outlined'
                            size='small'
                            startIcon={<i className='ri-eye-line' style={{ fontSize: 14 }} />}
                            onClick={() => handleViewDetails(control)}
                            sx={{
                              textTransform: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 500,
                              minWidth: 'auto',
                              px: 2.5,
                              py: 1,
                              borderColor: 'primary.main',
                              color: 'primary.main',
                              '&:hover': {
                                borderColor: 'primary.dark',
                                bgcolor: 'primary.lighter',
                                transform: 'translateY(-1px)',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                              },
                              transition: 'all 0.2s ease-in-out'
                            }}
                          >
                            View
                          </Button>
                        </Tooltip>
                        <Tooltip title='Delete Control'>
                          <IconButton
                            size='small'
                            onClick={() => handleDeleteControl(control)}
                            sx={{
                              color: 'error.main',
                              border: '1px solid',
                              borderColor: 'error.main',
                              bgcolor: 'error.lighter',
                              p: 1.25,
                              '&:hover': {
                                color: 'error.dark',
                                borderColor: 'error.dark',
                                bgcolor: 'error.light',
                                transform: 'translateY(-1px)',
                                boxShadow: '0 2px 4px rgba(244,67,54,0.3)'
                              },
                              transition: 'all 0.2s ease-in-out'
                            }}
                          >
                            <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ mb: 2 }}>
            <i className='ri-shield-check-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            No Control Measures Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No control measures have been implemented for this risk yet.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setShowForm(true)}
            >
              Add Control Measure
            </Button>
            <Button variant='text' size='small' startIcon={<i className='ri-refresh-line' />}>
              Refresh
            </Button>
          </Box>
        </Box>
      )}

      <Dialog open={showForm} onClose={() => setShowForm(false)} maxWidth='md' fullWidth>
        <DialogTitle>Add Risk Control</DialogTitle>
        <DialogContent>
          <RiskControlsForm
            riskId={risk.id}
            onSuccess={async () => {
              setShowForm(false)
              await refreshControls()
            }}
            onControlsAdded={async newControls => {
              setShowForm(false)
              await refreshControls()
            }}
            onCancel={() => setShowForm(false)}
          />
        </DialogContent>
      </Dialog>

      <ControlDetailsDialog
        open={showDetailsDialog}
        onClose={handleCloseDetails}
        control={selectedControl}
        riskId={risk.id}
        onControlDeleted={refreshControls}
        onControlAdded={refreshControls}
        onControlUpdated={async () => {
          await refreshControls()
        }}
      />

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          onClose={() => setToast(prev => ({ ...prev, open: false }))}
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ControlsSection
