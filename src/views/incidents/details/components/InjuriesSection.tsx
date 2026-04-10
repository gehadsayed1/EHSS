import { useMemo, useState } from 'react'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Box,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  TextField,
  MenuItem
} from '@mui/material'

import { useInjuries } from '@/hooks/useInjuries'
import { createInjury, deleteInjury, updateInjury } from '@/services/incidentService'
import type { Injury, InjuryPayload } from '@/types/incidents'

type Props = {
  incidentId: string
}

type SelectOption = {
  value: number
  label: string
}

const defaultInjuryTypeOptions: SelectOption[] = [
  { value: 1, label: 'Minor Injury' },
  { value: 2, label: 'Fracture' },
  { value: 3, label: 'Burn' },
  { value: 4, label: 'Laceration' },
  { value: 5, label: 'Other' }
]

const defaultFirstAidTypeOptions: SelectOption[] = [
  { value: 1, label: 'On-site First Aid' },
  { value: 2, label: 'Clinic Treatment' },
  { value: 3, label: 'Hospital Referral' }
]

const defaultHealthStatusOptions: SelectOption[] = [
  { value: 1, label: 'Stable' },
  { value: 2, label: 'Under Observation' },
  { value: 3, label: 'Serious' },
  { value: 4, label: 'Critical' }
]

const injuryFormSchema = v.object({
  personName: v.pipe(v.string(), v.nonEmpty('Person name is required')),
  jobTitle: v.pipe(v.string(), v.nonEmpty('Job title is required')),
  injuryType: v.pipe(v.number('Injury type is required'), v.minValue(1, 'Injury type is required')),
  bodyArea: v.pipe(v.string(), v.nonEmpty('Body area is required')),
  firstAidType: v.pipe(v.number('First aid type is required'), v.minValue(1, 'First aid type is required')),
  healthStatus: v.pipe(v.number('Health status is required'), v.minValue(1, 'Health status is required'))
})

type InjuryFormValues = v.InferInput<typeof injuryFormSchema>

const defaultFormValues: InjuryFormValues = {
  personName: '',
  jobTitle: '',
  injuryType: 0,
  bodyArea: '',
  firstAidType: 0,
  healthStatus: 0
}

const mergeSelectOptions = (
  defaults: SelectOption[],
  injuries: Injury[],
  valueSelector: (injury: Injury) => number,
  labelSelector: (injury: Injury) => string
): SelectOption[] => {
  const optionsMap = new Map<number, string>()

  defaults.forEach(option => {
    optionsMap.set(option.value, option.label)
  })

  injuries.forEach(injury => {
    const value = valueSelector(injury)

    if (!optionsMap.has(value)) {
      const label = labelSelector(injury)

      optionsMap.set(value, label || String(value))
    }
  })

  return Array.from(optionsMap.entries()).map(([value, label]) => ({ value, label }))
}

const InjuriesSection = ({ incidentId }: Props) => {
  const { data: injuries, loading, refetch } = useInjuries(incidentId)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editingInjury, setEditingInjury] = useState<Injury | null>(null)
  const [deletingInjury, setDeletingInjury] = useState<Injury | null>(null)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<InjuryFormValues>({
    resolver: valibotResolver(injuryFormSchema),
    defaultValues: defaultFormValues
  })

  const injuryTypeOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultInjuryTypeOptions,
        injuries,
        injury => injury.injuryType,
        injury => injury.injuryTypeName
      ),
    [injuries]
  )

  const firstAidTypeOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultFirstAidTypeOptions,
        injuries,
        injury => injury.firstAidType,
        injury => injury.firstAidTypeName
      ),
    [injuries]
  )

  const healthStatusOptions = useMemo(
    () =>
      mergeSelectOptions(
        defaultHealthStatusOptions,
        injuries,
        injury => injury.healthStatus,
        injury => injury.healthStatusName
      ),
    [injuries]
  )

  const handleAdd = () => {
    setEditingInjury(null)
    reset(defaultFormValues)
    setFormOpen(true)
  }

  const handleEdit = (injury: Injury) => {
    setEditingInjury(injury)
    reset({
      personName: injury.personName,
      jobTitle: injury.jobTitle,
      injuryType: injury.injuryType,
      bodyArea: injury.bodyArea,
      firstAidType: injury.firstAidType,
      healthStatus: injury.healthStatus
    })
    setFormOpen(true)
  }

  const handleFormClose = () => {
    if (saving) return
    setFormOpen(false)
    setEditingInjury(null)
  }

  const onSubmit = async (values: InjuryFormValues) => {
    setSaving(true)

    const payload: InjuryPayload = {
      personName: values.personName.trim(),
      jobTitle: values.jobTitle.trim(),
      injuryType: values.injuryType,
      bodyArea: values.bodyArea.trim(),
      firstAidType: values.firstAidType,
      healthStatus: values.healthStatus
    }

    try {
      if (editingInjury) {
        await updateInjury(editingInjury.id, payload)
      } else {
        await createInjury(incidentId, payload)
      }

      setFormOpen(false)
      setEditingInjury(null)
      await refetch()
    } catch (error) {
      console.error('Failed to save injury:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingInjury) return

    setDeleting(true)

    try {
      await deleteInjury(deletingInjury.id)
      setDeletingInjury(null)
      await refetch()
    } catch (error) {
      console.error('Failed to delete injury:', error)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 4, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '0.5px',
              bgcolor: 'error.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'error.main'
            }}
          >
            <i className='ri-heart-pulse-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              Recorded Injuries
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {injuries.length} total cases
            </Typography>
          </Box>
        </Box>

        <Button variant='contained' startIcon={<i className='ri-add-line' />} onClick={handleAdd}>
          Add Injury
        </Button>
      </Box>

      <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
        <Table size='medium'>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                Person Name
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                Job Title
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                Injury Type
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                Body Area
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                First Aid
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                Health Status
              </TableCell>
              <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px', width: 130 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box sx={{ py: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
                    <CircularProgress size={20} />
                    <Typography variant='body2' color='text.secondary'>
                      Loading injuries...
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : injuries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Box sx={{ py: 8, textAlign: 'center' }}>
                    <i className='ri-user-add-line' style={{ fontSize: 36, color: 'var(--mui-palette-text-disabled)' }} />
                    <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
                      No injuries recorded for this incident.
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              injuries.map(injury => (
                <TableRow key={injury.id} hover>
                  <TableCell>
                    <Typography variant='body2' fontWeight={600} color='text.primary'>
                      {injury.personName}
                    </Typography>
                  </TableCell>
                  <TableCell>{injury.jobTitle}</TableCell>
                  <TableCell>
                    <Chip label={injury.injuryTypeName} size='small' variant='outlined' sx={{ borderRadius: '4px' }} />
                  </TableCell>
                  <TableCell>{injury.bodyArea}</TableCell>
                  <TableCell>{injury.firstAidTypeName}</TableCell>
                  <TableCell>
                    <Chip
                      label={injury.healthStatusName}
                      size='small'
                      sx={{
                        fontWeight: 600,
                        borderRadius: '4px',
                        bgcolor: injury.healthStatusName?.includes('Serious')
                          ? 'var(--mui-palette-error-lighterOpacity)'
                          : 'var(--mui-palette-success-lighterOpacity)',
                        color: injury.healthStatusName?.includes('Serious') ? 'error.main' : 'success.main',
                        border: 'none'
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconButton size='small' onClick={() => handleEdit(injury)} aria-label='Edit injury'>
                        <i className='ri-edit-box-line' />
                      </IconButton>
                      <IconButton size='small' color='error' onClick={() => setDeletingInjury(injury)} aria-label='Delete injury'>
                        <i className='ri-delete-bin-line' />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Box>

      <Dialog open={formOpen} onClose={handleFormClose} fullWidth maxWidth='sm'>
        <DialogTitle>{editingInjury ? 'Edit Injury' : 'Add Injury'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, pt: 1 }}>
            <Controller
              name='personName'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label='Person Name'
                  error={Boolean(errors.personName)}
                  helperText={errors.personName?.message}
                />
              )}
            />

            <Controller
              name='jobTitle'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label='Job Title'
                  error={Boolean(errors.jobTitle)}
                  helperText={errors.jobTitle?.message}
                />
              )}
            />

            <Controller
              name='injuryType'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label='Injury Type'
                  error={Boolean(errors.injuryType)}
                  helperText={errors.injuryType?.message}
                  value={field.value}
                  onChange={event => field.onChange(Number(event.target.value))}
                >
                  <MenuItem value={0} disabled>
                    Select injury type
                  </MenuItem>
                  {injuryTypeOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name='bodyArea'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label='Body Area'
                  error={Boolean(errors.bodyArea)}
                  helperText={errors.bodyArea?.message}
                />
              )}
            />

            <Controller
              name='firstAidType'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label='First Aid Type'
                  error={Boolean(errors.firstAidType)}
                  helperText={errors.firstAidType?.message}
                  value={field.value}
                  onChange={event => field.onChange(Number(event.target.value))}
                >
                  <MenuItem value={0} disabled>
                    Select first aid type
                  </MenuItem>
                  {firstAidTypeOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name='healthStatus'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  fullWidth
                  label='Health Status'
                  error={Boolean(errors.healthStatus)}
                  helperText={errors.healthStatus?.message}
                  value={field.value}
                  onChange={event => field.onChange(Number(event.target.value))}
                >
                  <MenuItem value={0} disabled>
                    Select health status
                  </MenuItem>
                  {healthStatusOptions.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={handleFormClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant='contained' onClick={handleSubmit(onSubmit)} disabled={saving}>
            {saving ? <CircularProgress size={18} color='inherit' /> : editingInjury ? 'Update Injury' : 'Add Injury'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(deletingInjury)} onClose={() => (!deleting ? setDeletingInjury(null) : undefined)} maxWidth='xs' fullWidth>
        <DialogTitle>Delete Injury</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete injury record for <strong>{deletingInjury?.personName}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setDeletingInjury(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant='contained' color='error' onClick={handleDelete} disabled={deleting}>
            {deleting ? <CircularProgress size={18} color='inherit' /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default InjuriesSection
