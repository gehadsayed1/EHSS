import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import {
  Box,
  Grid,
  TextField,
  Button,
  Typography,
  Autocomplete,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material'
import type { RiskControlData, UpdateRiskControlData } from '@/services/riskControlsService'
import { getDepartments } from '@/services/departmentService'
import { getUsers, type User } from '@/services/usersService'
import { getControlTypeOptions } from '@/constants/controlTypes'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { createRiskControlAction, updateControlAction } from '@/server/actions/controlActions'

type Props = {
  riskId: string
  editControl?: any
  onSuccess?: () => void
  onControlsAdded?: (newControls: any[]) => void
  onCancel?: () => void
}

const emptyControl = (riskId: string): Partial<RiskControlData> => ({
  riskRegisterId: riskId,
  controlType: 0,
  description: '',
  descriptionAr: '',
  responsibleUserId: '',
  responsibleDepartmentId: '',
  startDate: '',
  dueDate: '',
  verificationMethod: '',
  verificationMethodAr: ''
})

const RiskControlsForm = ({ riskId, editControl, onSuccess, onCancel }: Props) => {
  const t = useRiskTranslations()
  const f = t?.controls?.fields
  const c = t?.controls

  // Field styling according to design system
  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
      transition: 'box-shadow 0.2s, border-color 0.2s',
      '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
      '&:hover fieldset': { borderColor: 'primary.light' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
      '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
    },
    '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
    '& .MuiInputLabel-root': { fontSize: '0.875rem' },
    '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
  }

  const [controls, setControls] = useState<Partial<RiskControlData>[]>([emptyControl(riskId)])
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  useEffect(() => {
    if (editControl) {
      setControls([
        {
          riskRegisterId: riskId,
          controlType: editControl.controlType || 0,
          description: editControl.description || '',
          descriptionAr: editControl.descriptionAr || '',
          responsibleUserId: editControl.responsibleUserId || '',
          responsibleDepartmentId: editControl.responsibleDepartmentId || '',
          startDate: editControl.startDate ? editControl.startDate.split('T')[0] : '',
          dueDate: editControl.dueDate ? editControl.dueDate.split('T')[0] : '',
          verificationMethod: editControl.verificationMethod || '',
          verificationMethodAr: editControl.verificationMethodAr || ''
        }
      ])
    }
  }, [editControl, riskId])

  useEffect(() => {
    if (editControl && users.length > 0 && controls.length > 0) {
      const editUserId = editControl.responsibleUserId
      if (editUserId && editUserId !== controls[0].responsibleUserId) {
        setControls(prev => [{ ...prev[0], responsibleUserId: editUserId }])
      }
    }
  }, [editControl, users, controls.length])

  useEffect(() => {
    const timeout = setTimeout(() => setDataLoading(false), 5000)
    Promise.all([getUsers(), getDepartments()])
      .then(([u, d]) => {
        setUsers(u || [])
        setDepartments(d || [])
      })
      .catch(() => {
        setUsers([])
        setDepartments([])
      })
      .finally(() => setDataLoading(false))
    return () => clearTimeout(timeout)
  }, [])

  const handleInputChange = useCallback(
    (index: number, field: string) => (event: any) => {
      let value: any
      if (event && typeof event === 'object') {
        value = 'target' in event ? event.target.value : event.id !== undefined ? event.id : event
      } else {
        value = event
      }

      if (field === 'controlType' || field === 'responsibleUserId' || field === 'responsibleDepartmentId') {
        setControls(prev => {
          const n = [...prev]
          n[index] = { ...n[index], [field]: value || '' }
          return n
        })
        return
      }

      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        setControls(prev => {
          const n = [...prev]
          n[index] = { ...n[index], [field]: value }
          return n
        })
      }, 50)
    },
    []
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editControl) {
        const d = controls[0] as RiskControlData
        const res = await updateControlAction(editControl.id, {
          id: editControl.id,
          description: d.description || '',
          descriptionAr: d.descriptionAr || '',
          responsibleUserId: d.responsibleUserId || (null as any),
          responsibleDepartmentId: d.responsibleDepartmentId || (null as any),
          dueDate: d.dueDate ? new Date(d.dueDate).toISOString() : undefined,
          verificationMethod: d.verificationMethod || undefined,
          verificationMethodAr: d.verificationMethodAr || undefined
        } as UpdateRiskControlData)
        if (!res.success) throw new Error(res.error ?? 'Failed to update control')
      } else {
        const results = await Promise.all(
          controls.map(ctrl =>
            createRiskControlAction({
              riskRegisterId: ctrl.riskRegisterId || riskId,
              controlType: ctrl.controlType ?? 0,
              description: ctrl.description || '',
              descriptionAr: ctrl.descriptionAr || '',
              responsibleUserId: ctrl.responsibleUserId || (null as any),
              responsibleDepartmentId: ctrl.responsibleDepartmentId || (null as any),
              startDate: ctrl.startDate ? new Date(ctrl.startDate).toISOString() : undefined,
              dueDate: ctrl.dueDate ? new Date(ctrl.dueDate).toISOString() : undefined,
              verificationMethod: ctrl.verificationMethod || undefined,
              verificationMethodAr: ctrl.verificationMethodAr || undefined
            } as RiskControlData)
          )
        )
        const failed = results.find(r => !r.success)
        if (failed) throw new Error(failed.error ?? 'Failed to create control')
      }
      onSuccess?.()
    } catch (error) {
      if (error instanceof Error && error.message.includes('Authentication failed')) {
        window.location.href = '/login'
      }
    } finally {
      setLoading(false)
    }
  }

  const getUserById = useCallback((id?: string) => users.find(u => u.id === id) || null, [users])
  const getDeptById = useCallback((id?: string) => departments.find(d => d.id === id) || null, [departments])
  const controlTypeOptions = useMemo(() => getControlTypeOptions('en'), [])

  if (dataLoading) {
    return (
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>{c?.loadingData}</Typography>
      </Box>
    )
  }

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ p: 2 }}>
      {/* Page-level heading */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: 'primary.lighter',
            mb: 2
          }}
        >
          <i className='ri-shield-check-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {editControl ? c?.editControl : c?.addControls}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {editControl ? 'Update the control measure details below' : 'Add new control measures to manage this risk'}
        </Typography>
      </Box>

      {controls.map((control, index) => (
        <Box key={index} sx={{ mb: 4, p: 3, border: '1.5px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant='subtitle1' fontWeight={600}>
              {c?.controlNumber?.replace('{number}', String(index + 1))}
            </Typography>
            {!editControl && controls.length > 1 && (
              <Button
                type='button'
                variant='text'
                color='error'
                startIcon={<i className='ri-delete-bin-line' />}
                onClick={() => setControls(prev => prev.filter((_, i) => i !== index))}
                size='small'
                sx={{ borderRadius: '6px' }}
              >
                {c?.removeControl}
              </Button>
            )}
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              {editControl ? (
                <TextField
                  fullWidth
                  label={f?.controlType}
                  value={controlTypeOptions.find(o => o.value === (control.controlType || 0))?.label || ''}
                  InputProps={{ readOnly: true }}
                  sx={fieldSx}
                />
              ) : (
                <FormControl fullWidth>
                  <InputLabel>{f?.controlType}</InputLabel>
                  <Select
                    value={control.controlType || 0}
                    onChange={e => handleInputChange(index, 'controlType')(e)}
                    label={f?.controlType}
                    sx={fieldSx}
                  >
                    {controlTypeOptions.map(o => (
                      <MenuItem key={o.value} value={o.value}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Autocomplete
                fullWidth
                options={users}
                getOptionLabel={u => `${u.fullName} (${u.fullNameAr})`}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={f?.responsibleUser}
                    placeholder={f?.responsibleUserPlaceholder}
                    disabled={dataLoading}
                    sx={fieldSx}
                  />
                )}
                value={getUserById(control.responsibleUserId)}
                onChange={(_, v) => handleInputChange(index, 'responsibleUserId')(v?.id || '')}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Autocomplete
                fullWidth
                options={departments}
                getOptionLabel={d => d.name}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={f?.responsibleDepartment}
                    placeholder={f?.responsibleDepartmentPlaceholder}
                    disabled={dataLoading}
                    sx={fieldSx}
                  />
                )}
                value={getDeptById(control.responsibleDepartmentId)}
                onChange={(_, v) => handleInputChange(index, 'responsibleDepartmentId')(v?.id || '')}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={f?.startDate}
                type='date'
                value={control.startDate || ''}
                onChange={e => handleInputChange(index, 'startDate')(e)}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label={f?.dueDate}
                type='date'
                value={control.dueDate || ''}
                onChange={e => handleInputChange(index, 'dueDate')(e)}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label={f?.descriptionEn}
                multiline
                rows={3}
                value={control.description || ''}
                onChange={e => handleInputChange(index, 'description')(e)}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label={f?.descriptionAr}
                multiline
                rows={3}
                value={control.descriptionAr || ''}
                onChange={e => handleInputChange(index, 'descriptionAr')(e)}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label={f?.verificationMethodEn}
                multiline
                rows={2}
                value={control.verificationMethod || ''}
                onChange={e => handleInputChange(index, 'verificationMethod')(e)}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label={f?.verificationMethodAr}
                multiline
                rows={2}
                value={control.verificationMethodAr || ''}
                onChange={e => handleInputChange(index, 'verificationMethodAr')(e)}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Box>
      ))}

      <Grid size={{ xs: 12 }}>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
          {!editControl && (
            <Button
              type='button'
              variant='outlined'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setControls(prev => [...prev, emptyControl(riskId)])}
              disabled={loading || dataLoading}
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
            >
              {c?.addAnotherControl}
            </Button>
          )}
          <Box sx={{ display: 'flex', gap: 2, ml: editControl ? 'auto' : 0 }}>
            <Button 
              onClick={onCancel} 
              disabled={loading}
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
            >
              {t?.common?.cancel}
            </Button>
            <Button 
              type='submit' 
              variant='contained' 
              disabled={loading}
              sx={{ borderRadius: '6px', textTransform: 'none', fontWeight: 600 }}
            >
              {loading
                ? editControl
                  ? c?.updatingControl
                  : c?.submittingControls?.replace('{count}', String(controls.length))
                : editControl
                  ? c?.updateControl
                  : (controls.length > 1 ? c?.submitControlsPlural : c?.submitControls)?.replace(
                      '{count}',
                      String(controls.length)
                    )}
            </Button>
          </Box>
        </Box>
      </Grid>
    </Box>
  )
}

export default RiskControlsForm
