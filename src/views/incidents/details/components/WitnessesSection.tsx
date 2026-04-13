'use client'

import React, { useState, useEffect, useCallback } from 'react'

import {
  Typography,
  Box,
  Button,
  IconButton,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  CircularProgress,
  Chip,
  Divider
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { createWitness, deleteWitness, updateWitness, getWitnesses } from '@/services/incident'
import type { Witness, WitnessPayload } from '@/types/incidents'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'

type Props = {
  incidentId: string
}

const schema = v.object({
  name: v.string(),
  jobTitle: v.optional(v.string(), ''),
  statement: v.pipe(v.string(), v.nonEmpty('Statement is required')),
  isEmployee: v.boolean(),
  employeeId: v.optional(v.string(), '')
})

const WitnessesSection = ({ incidentId }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const [witnesses, setWitnesses] = useState<Witness[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(false)

  const fetchWitnesses = useCallback(async (p: number = 0, ps: number = 10) => {
    setLoading(true)
    try {
      const result = await getWitnesses(incidentId, p + 1, ps)
      setWitnesses(result.items)
      setTotalCount(result.totalCount)
    } catch (e) {
      console.error('Failed to fetch witnesses', e)
    } finally {
      setLoading(false)
    }
  }, [incidentId])

  useEffect(() => { fetchWitnesses(page, pageSize) }, [fetchWitnesses])

  const refetch = () => fetchWitnesses(page, pageSize)

  const handlePageChange = (_: any, newPage: number) => {
    setPage(newPage)
    fetchWitnesses(newPage, pageSize)
  }

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSize = parseInt(e.target.value, 10)
    setPageSize(newSize)
    setPage(0)
    fetchWitnesses(0, newSize)
  }

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Witness | null>(null)
  const [deletingItem, setDeletingItem] = useState<Witness | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [isEmployee, setIsEmployee] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitted }
  } = useForm<WitnessPayload>({
    resolver: valibotResolver(schema as any),
    defaultValues: {
      name: '',
      jobTitle: '',
      statement: '',
      isEmployee: false,
      employeeId: ''
    }
  })

  const handleAdd = () => {
    setEditingItem(null)
    setIsEmployee(false)
    setSelectedUser(null)
    reset({ name: '', jobTitle: '', statement: '', isEmployee: false, employeeId: '' })
    setDialogOpen(true)
  }

  const handleEdit = (item: Witness) => {
    setEditingItem(item)
    const emp = item.isEmployee || false
    setIsEmployee(emp)

    // Reconstruct minimal user object so UserAutocomplete shows the existing employee
    if (emp && item.employeeId) {
      setSelectedUser({ id: item.employeeId, fullName: item.name, jobTitle: item.jobTitle || '' })
    } else {
      setSelectedUser(null)
    }

    reset({
      name: item.name,
      jobTitle: item.jobTitle || '',
      statement: item.statement || '',
      isEmployee: emp,
      employeeId: item.employeeId || ''
    })
    setDialogOpen(true)
  }

  const handleClose = () => {
    if (saving) return
    setDialogOpen(false)
    setEditingItem(null)
    setSelectedUser(null)
  }

  const handleToggle = (checked: boolean) => {
    setIsEmployee(checked)
    setSelectedUser(null)
    setValue('isEmployee', checked)
    setValue('name', '')
    setValue('jobTitle', '')
    setValue('employeeId', '')
  }

  const handleUserSelect = (user: any) => {
    setSelectedUser(user)

    if (user) {
      setValue('name', user.fullName || '')
      setValue('jobTitle', user.jobTitle || '')
      setValue('employeeId', user.id || '')
    } else {
      setValue('name', '')
      setValue('jobTitle', '')
      setValue('employeeId', '')
    }
  }

  const onSubmit = async (values: WitnessPayload) => {
    // Manual validation for name/employeeId based on type
    if (isEmployee && !values.employeeId) {
      toast.error('Please select an employee')
      
return
    }

    if (!isEmployee && !values.name?.trim()) {
      toast.error('Please enter witness name')
      
return
    }

    setSaving(true)

    try {
      if (editingItem?.id) {
        await updateWitness(editingItem.id, values)
      } else {
        await createWitness(incidentId, values)
      }

      toast.success(shared.SavedSuccessfully || 'Saved successfully')
      setDialogOpen(false)
      setEditingItem(null)
      setSelectedUser(null)
      await refetch()
    } catch (error) {
      toast.error(shared.SaveFailed || 'Failed to save witness')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingItem?.id) return
    setDeleting(true)

    try {
      await deleteWitness(deletingItem.id)
      setDeletingItem(null)
      await refetch()
    } catch (error) {
      toast.error(shared.DeleteFailed || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            width: 44, height: 44, borderRadius: '8px',
            bgcolor: 'info.lighter', display: 'flex',
            alignItems: 'center', justifyContent: 'center', color: 'info.main'
          }}>
            <i className='ri-group-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>{shared.Witnesses || 'Witnesses'}</Typography>
            <Typography variant='body2' color='text.disabled'>
              {witnesses.length} {shared.Witness || 'witness'}(es)
            </Typography>
          </Box>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={handleAdd}
          size='small'
        >
          {shared.AddWitness || 'Add Witness'}
        </Button>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={32} />
        </Box>
      ) : witnesses.length === 0 ? (
        <Box sx={{ py: 8, textAlign: 'center', bgcolor: 'action.hover', borderRadius: '8px' }}>
          <i className='ri-group-line' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            {shared.noWitnessesRecorded || 'No witnesses recorded for this incident.'}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ overflowX: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: '6px' }}>
          <Table size='medium'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>
                  {shared.WitnessName || 'Witness Name'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>
                  {shared.JobTitle || 'Job Title'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>
                  {shared.Statement || 'Statement'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', width: 100 }}>
                  {shared.Actions || 'Actions'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {witnesses.map((witness) => (
                <TableRow key={witness.id} hover>
                  <TableCell>
                    <Typography variant='body2' fontWeight={600}>{witness.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography variant='body2' color='text.secondary'>
                        {witness.jobTitle || (witness.isEmployee ? '' : '-')}
                      </Typography>
                      {witness.isEmployee && (
                        <Chip
                          label={shared.IsEmployee || 'Employee'}
                          size='small'
                          color='primary'
                          variant='tonal'
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2' sx={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {witness.statement}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size='small' color='primary' onClick={() => handleEdit(witness)}>
                        <i className='ri-edit-line' style={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton size='small' color='error' onClick={() => setDeletingItem(witness)}>
                        <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: 0 } }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <i className='ri-group-line' style={{ fontSize: 22, color: 'var(--mui-palette-info-main)' }} />
            <Typography variant='h6' fontWeight={700}>
              {editingItem ? (shared.EditWitness || 'Edit Witness') : (shared.AddWitness || 'Add Witness')}
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size='small'>
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>
        <Divider />

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ pt: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

              {/* Toggle */}
              <FormControlLabel
                control={
                  <Switch
                    checked={isEmployee}
                    onChange={(e) => handleToggle(e.target.checked)}
                    color='primary'
                  />
                }
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className={isEmployee ? 'ri-user-star-line' : 'ri-user-line'} style={{ fontSize: 18 }} />
                    <Typography variant='body2' fontWeight={600}>
                      {isEmployee
                        ? (shared.IsEmployee || 'Internal Employee')
                        : (shared.ExternalWitness || 'External Witness')}
                    </Typography>
                  </Box>
                }
              />

              {/* Employee Selector OR Name Field */}
              {isEmployee ? (
                <UserAutocomplete
                  key='employee-select'
                  label={shared.SelectEmployee || 'Select Employee'}
                  value={selectedUser}
                  onChange={handleUserSelect}
                  error={isSubmitted && isEmployee && !selectedUser}
                  helperText={isSubmitted && isEmployee && !selectedUser ? 'Employee is required' : ''}
                />
              ) : (
                <Controller
                  key='name-field'
                  name='name'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      variant='filled'
                      label={shared.WitnessName || 'Witness Name'}
                      error={Boolean(errors.name)}
                      helperText={errors.name?.message}
                    />
                  )}
                />
              )}

              {/* Job Title - only for external witnesses */}
              {!isEmployee && (
                <Controller
                  name='jobTitle'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      variant='filled'
                      label={shared.JobTitle || 'Job Title'}
                      error={Boolean(errors.jobTitle)}
                      helperText={errors.jobTitle?.message}
                    />
                  )}
                />
              )}

              {/* Statement */}
              <Controller
                name='statement'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    variant='filled'
                    label={shared.Statement || 'Witness Statement'}
                    multiline
                    rows={3}
                    error={Boolean(errors.statement)}
                    helperText={errors.statement?.message}
                  />
                )}
              />

            </Box>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button variant='outlined' color='secondary' onClick={handleClose} disabled={saving}>
              {shared.Cancel || 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' disabled={saving}>
              {saving ? <CircularProgress size={20} color='inherit' /> : (shared.Save || 'Save')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={Boolean(deletingItem)} onClose={() => !deleting && setDeletingItem(null)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.DeleteConfirm || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {shared.DeleteWitnessConfirm || `Are you sure you want to delete "${deletingItem?.name}"?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' color='secondary' onClick={() => setDeletingItem(null)} disabled={deleting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' color='error' onClick={handleDelete} disabled={deleting}>
            {deleting ? <CircularProgress size={20} color='inherit' /> : (shared.Delete || 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default WitnessesSection
