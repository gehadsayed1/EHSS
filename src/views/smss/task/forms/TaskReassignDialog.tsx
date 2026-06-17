'use client'

import { useState, useCallback } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog, DialogContent, DialogTitle, Button, Box, Typography,
  TextField, Autocomplete, Alert, CircularProgress, ToggleButtonGroup, ToggleButton
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { reassignTaskAction } from '@/server/actions/taskActions'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

interface Props {
  open: boolean
  setOpen: (open: boolean) => void
  taskId: string
  currentAssigneeId: string | null
  currentDepartmentId: string | null
  ssrUsers?: User[]
  ssrDepartments?: Department[]
  onSuccess?: (data?: TaskListItemDTO) => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const TaskReassignDialog = ({ open, setOpen, taskId, currentAssigneeId, currentDepartmentId, ssrUsers = [], ssrDepartments = [], onSuccess }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useTaskTranslations()
  const rd = t?.reassignDialog
  const f = t?.detail?.overview?.fields

  const [ownershipType, setOwnershipType] = useState<'user' | 'department'>(() =>
    currentDepartmentId ? 'department' : 'user'
  )

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleClose = () => { if (!isSubmitting) setOpen(false) }

  const handleOwnershipTypeChange = useCallback((_: React.MouseEvent<HTMLElement>, newType: 'user' | 'department' | null) => {
    if (!newType) return
    setOwnershipType(newType)

    if (newType === 'department') {
      setSelectedUserId(null)
    } else {
      setSelectedDeptId(null)
    }
  }, [])

  const onSubmit = async () => {
    const assignedToUserId = ownershipType === 'user' ? selectedUserId : null
    const assignedToDepartmentId = ownershipType === 'department' ? selectedDeptId : null

    if (!assignedToUserId && !assignedToDepartmentId) return

    setSubmitError(null)
    setIsSubmitting(true)

    try {
      const result = await reassignTaskAction(taskId, {
        assignedToUserId,
        assignedToDepartmentId
      })

      if (!result.success) {
        setSubmitError(result.error || (rd?.failed ?? 'Failed to reassign task'))

        return
      }

      onSuccess?.(result.data)
      handleClose()
    } catch {
      setSubmitError(rd?.failed ?? 'Failed to reassign task')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='sm'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden' } }}>
      <DialogTitle sx={{ fontWeight: 700, textAlign: 'center', pt: 4, pb: 2 }}>
        {rd?.dialogTitle ?? 'Reassign Task'}
      </DialogTitle>
      <DialogContent sx={{ p: 4 }}>
        {submitError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
          {rd?.prompt ?? 'Select how to reassign this task'}
        </Typography>

        <ToggleButtonGroup
          value={ownershipType}
          exclusive
          onChange={handleOwnershipTypeChange}
          sx={{ mb: 3, '& .MuiToggleButton-root': { borderRadius: '10px !important', px: 3, py: 1, textTransform: 'none', gap: 1 } }}
        >
          <ToggleButton value='user'>
            <i className='ri-user-line' />
            {f?.assignToUser ?? 'Assign to User'}
          </ToggleButton>
          <ToggleButton value='department'>
            <i className='ri-building-line' />
            {f?.assignToDepartment ?? 'Assign to Department'}
          </ToggleButton>
        </ToggleButtonGroup>

        {ownershipType === 'user' && (
          <Autocomplete
            fullWidth
            options={ssrUsers}
            getOptionKey={opt => String(opt.id)}
            getOptionLabel={opt => (isAr ? (opt as any).fullNameAr || opt.fullName : opt.fullName)}
            value={ssrUsers.find(u => u.id === (selectedUserId ?? currentAssigneeId)) || null}
            onChange={(_, v) => setSelectedUserId(v ? v.id : null)}
            renderInput={params => (
              <TextField {...params} fullWidth label={f?.assignedTo ?? 'Assignee'} sx={fieldSx} />
            )}
          />
        )}

        {ownershipType === 'department' && (
          <Autocomplete
            fullWidth
            options={ssrDepartments}
            getOptionKey={opt => opt.id}
            getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
            value={ssrDepartments.find(d => d.id === (selectedDeptId ?? currentDepartmentId)) || null}
            onChange={(_, v) => setSelectedDeptId(v ? v.id : null)}
            renderInput={params => (
              <TextField {...params} fullWidth label={t?.detail?.overview?.assignedDepartment ?? 'Assign Department'} sx={fieldSx} />
            )}
          />
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button variant='outlined' onClick={handleClose} disabled={isSubmitting}
            sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
            {rd?.cancel ?? 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.TASKS.REASSIGN}>
            <Button variant='contained' color='info'
              disabled={isSubmitting || (ownershipType === 'user' ? !selectedUserId : !selectedDeptId)}
              onClick={onSubmit}
              startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-refresh-line' />}
              sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}>
              {isSubmitting ? (rd?.reassigning ?? 'Reassigning...') : (t?.workflow?.reassign ?? 'Reassign')}
            </Button>
          </PermissionGate>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default TaskReassignDialog
