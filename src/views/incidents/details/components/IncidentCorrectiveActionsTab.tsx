'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  getIncidentCorrectiveActions,
  updateCorrectiveActionSimple,
  deleteCorrectiveAction
} from '@/services/incident'
import BilingualField from '@/components/form/BilingualField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getStatusColor } from '@/views/incidents/actions/components/constants'

const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: 'error' as const },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: 'warning' as const },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: 'success' as const },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: 'secondary' as const }
]

type CAItem = {
  id: string
  description?: string
  descriptionAr?: string
  dueDate?: string
  priority?: number
  status?: number
  statusName?: string
  [key: string]: any
}

type Props = {
  incidentId: string
}

const IncidentCorrectiveActionsTab = ({ incidentId }: Props) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const isArabic = locale === 'ar'
  const shared = (dictionary['shared'] as any) || {}

  const [loading, setLoading] = useState(true)
  const [actions, setActions] = useState<CAItem[]>([])
  const [editItem, setEditItem] = useState<CAItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  const fetchActions = async () => {
    setLoading(true)

    try {
      const data = await getIncidentCorrectiveActions(incidentId)

      setActions(data)
    } catch {
      setActions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActions()
  }, [incidentId])

  const handleOpenEdit = (action: CAItem) => {
    setEditItem(action)
    reset({
      description: action.description || '',
      descriptionAr: action.descriptionAr || '',
      dueDate: action.dueDate ? new Date(action.dueDate) : null,
      priority: action.priority ?? ''
    })
  }

  const handleSave = handleSubmit(async data => {
    if (!editItem) return
    setSaving(true)

    try {
      await updateCorrectiveActionSimple(editItem.id, {
        id: editItem.id,
        description: data.description || '',
        descriptionAr: data.descriptionAr || '',
        dueDate: data.dueDate ? (data.dueDate as Date).toISOString() : new Date().toISOString(),
        priority: Number(data.priority)
      })
      toast.success(shared.UpdatedSuccessfully || 'Updated successfully')
      setEditItem(null)
      fetchActions()
    } catch {
      toast.error(shared.UpdateFailed || 'Update failed')
    } finally {
      setSaving(false)
    }
  })

  const handleDelete = async (id: string) => {
    setDeletingId(id)

    try {
      await deleteCorrectiveAction(id)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setConfirmDeleteId(null)
      fetchActions()
    } catch {
      toast.error(shared.DeleteFailed || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const getPriority = (id?: number) => PRIORITIES.find(p => p.id === id)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 4, pt: 3, pb: 2 }}>
        <Typography variant='subtitle1' fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {shared.CorrectiveActions || 'Corrective Actions'}
          <Chip label={actions.length} size='small' color='primary' variant='tonal' sx={{ borderRadius: '6px', fontWeight: 600 }} />
        </Typography>
        <Tooltip title={shared.Refresh || 'Refresh'}>
          <IconButton size='small' onClick={fetchActions} sx={{ color: 'text.secondary', borderRadius: '8px', width: 28, height: 28, '&:hover': { bgcolor: 'action.selected', color: 'primary.main' } }}>
            <i className='ri-refresh-line' style={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {actions.length === 0 ? (
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10, gap: 1.5 }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'action.hover', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
            <i className='ri-checkbox-circle-line' style={{ fontSize: 32, opacity: 0.4, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h6' fontWeight={600} color='text.secondary'>
            {shared.NoCorrectiveActions || 'No Corrective Actions'}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ maxWidth: 360, textAlign: 'center' }}>
            {shared.StartActionByInvestigation || 'Start the action by completing the investigation report first'}
          </Typography>
        </CardContent>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.ActionNumber || 'Action #'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Title || 'Description'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Priority || 'Priority'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.DueDate || 'Due Date'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.AssignedTo || 'Assigned User'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.AssignedDepartment || 'Assigned Department'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap' }}>{shared.Status || 'Status'}</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2, whiteSpace: 'nowrap', width: 100, textAlign: 'center' }} align='center'>{shared.Actions || 'Actions'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {actions.map(action => {
                const priority = getPriority(action.priority)

                return (
                  <TableRow key={action.id} hover sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Typography variant='body2' fontWeight={700} color='primary.main' sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                        {action.actionNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Typography variant='body2' sx={{ whiteSpace: 'normal', wordBreak: 'break-word', maxWidth: 300, lineHeight: 1.4 }}>
                        {isArabic ? action.descriptionAr || action.description : action.description || action.descriptionAr}
                      </Typography>
                      {action.description && action.descriptionAr && (
                        <Typography variant='caption' color='text.disabled' sx={{ mt: 0.25, display: 'block', wordBreak: 'break-word' }}>
                          {isArabic ? action.description : action.descriptionAr}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      {priority ? (
                        <Chip label={isArabic ? priority.nameAr : priority.nameEn} size='small' color={priority.color} variant='tonal' sx={{ fontWeight: 600, borderRadius: '6px' }} />
                      ) : (
                        <Typography variant='caption' color='text.disabled'>—</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <Typography variant='body2' color='text.secondary'>
                        {action.dueDate ? new Date(action.dueDate).toLocaleDateString(isArabic ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Typography variant='body2' fontWeight={600}>
                        {action.assignedToUserName || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      <Typography variant='body2' fontWeight={600}>
                        {action.assignedToDepartmentName || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }}>
                      {action.statusName ? (
                        <Chip
                          label={action.statusName}
                          size='small'
                          variant='tonal'
                          sx={{
                            fontWeight: 600,
                            borderRadius: '6px',
                            bgcolor: `${getStatusColor(action.status ?? 0)}22`,
                            color: getStatusColor(action.status ?? 0),
                            border: `1px solid ${getStatusColor(action.status ?? 0)}44`
                          }}
                        />
                      ) : (
                        <Typography variant='caption' color='text.disabled'>—</Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2, px: 2, verticalAlign: 'top' }} align='center'>
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Tooltip title={shared.Edit || 'Edit'}>
                          <IconButton size='small' color='primary' onClick={() => handleOpenEdit(action)} sx={{ borderRadius: '8px', width: 32, height: 32 }}>
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={shared.Delete || 'Delete'}>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => setConfirmDeleteId(action.id)}
                            disabled={deletingId === action.id}
                            sx={{ borderRadius: '8px', width: 32, height: 32 }}
                          >
                            {deletingId === action.id ? (
                              <CircularProgress size={14} color='inherit' />
                            ) : (
                              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Edit Dialog */}
      <Dialog open={Boolean(editItem)} onClose={() => !saving && setEditItem(null)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className='ri-edit-line' style={{ color: 'var(--mui-palette-primary-main)' }} />
          {shared.EditCorrectiveAction || 'Edit Corrective Action'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <BilingualField
              label={shared.Description || 'Description'}
              enName='description'
              arName='descriptionAr'
              control={control}
              enError={(errors?.description as any)?.message}
              arError={(errors?.descriptionAr as any)?.message}
              multiline
              rows={3}
            />

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={field.onChange}
                      minDate={new Date()}
                      placeholderText='YYYY-MM-DD'
                      customInput={
                        <TextField
                          fullWidth
                          variant='filled'
                          label={shared.DueDate || 'Due Date'}
                          error={Boolean(errors.dueDate)}
                          helperText={(errors.dueDate as any)?.message}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='priority'
                  control={control}
                  rules={{ required: shared.FieldRequired || 'Required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      fullWidth
                      variant='filled'
                      label={shared.Priority || 'Priority'}
                      error={Boolean(errors.priority)}
                      helperText={(errors.priority as any)?.message}
                    >
                      {PRIORITIES.map(p => (
                        <MenuItem key={p.id} value={p.id}>
                          {isArabic ? p.nameAr : p.nameEn}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setEditItem(null)} disabled={saving}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' onClick={handleSave} disabled={saving}>
            {saving ? <CircularProgress size={20} color='inherit' /> : shared.Save || 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={Boolean(confirmDeleteId)} onClose={() => setConfirmDeleteId(null)} maxWidth='xs' fullWidth>
        <DialogTitle>{shared.deleteConfirmTitle || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography variant='body2'>
            {shared.deleteConfirmActionMessage || 'Are you sure you want to delete this action?'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setConfirmDeleteId(null)}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
            disabled={Boolean(deletingId)}
          >
            {deletingId ? <CircularProgress size={20} color='inherit' /> : shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default IncidentCorrectiveActionsTab
