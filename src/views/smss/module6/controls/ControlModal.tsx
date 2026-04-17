'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Modal,
  Box,
  Typography,
  Button,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Paper,
  Grid,
  InputAdornment
} from '@mui/material'
import { createControl, updateControl } from '@/services/controlService'
import type { ControlItem, ControlCreatePayload, ControlUpdatePayload } from '@/services/controlService'
import { getRisks } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getDepartments } from '@/services/departmentService'
import { getUsers } from '@/services/usersService'
import type { User } from '@/services/usersService'
import { CONTROL_TYPES } from '@/constants/controlTypes'

// ─── Form state ───────────────────────────────────────────────────────────────

interface ControlFormState {
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  startDate: string
  dueDate: string
  verificationMethod: string
  verificationMethodAr: string
}

const emptyForm = (): ControlFormState => ({
  riskRegisterId: '',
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

const hydrateForm = (item: ControlItem): ControlFormState => ({
  riskRegisterId: item.riskRegisterId ?? '',
  controlType: item.controlType ?? 0,
  description: item.description ?? '',
  descriptionAr: item.descriptionAr ?? '',
  responsibleUserId: item.responsibleUserId ?? '',
  responsibleDepartmentId: item.responsibleDepartmentId ?? '',
  startDate: item.startDate ? item.startDate.split('T')[0] : '',
  dueDate: item.dueDate ? item.dueDate.split('T')[0] : '',
  verificationMethod: item.verificationMethod ?? '',
  verificationMethodAr: item.verificationMethodAr ?? ''
})

// ─── Section card ─────────────────────────────────────────────────────────────

const SectionCard = ({
  icon,
  title,
  color,
  children
}: {
  icon: string
  title: string
  color: string
  children: React.ReactNode
}) => (
  <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        bgcolor: `${color}.lighter`,
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }}
    >
      <i className={icon} style={{ fontSize: 16, color: `var(--mui-palette-${color}-main)` }} />
      <Typography variant='subtitle2' fontWeight={700} color={`${color}.dark`}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Paper>
)

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  editItem?: ControlItem | null
  /** Pre-fill risk when opening from a risk context */
  defaultRiskId?: string
  onClose: () => void
  onSuccess: (item: ControlItem) => void
}

// ─── Component ────────────────────────────────────────────────────────────────

const ControlModal = ({ open, editItem, defaultRiskId, onClose, onSuccess }: Props) => {
  const isEdit = !!editItem

  const [form, setForm] = useState<ControlFormState>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadingLookups, setLoadingLookups] = useState(false)

  // Lookups
  const [risks, setRisks] = useState<RiskDataType[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])

  // Hydrate on open
  useEffect(() => {
    if (open) {
      setError(null)
      const base = editItem ? hydrateForm(editItem) : emptyForm()
      if (!editItem && defaultRiskId) base.riskRegisterId = defaultRiskId
      setForm(base)
    }
  }, [open, editItem, defaultRiskId])

  // Load lookups once
  useEffect(() => {
    if (!open) return
    setLoadingLookups(true)
    Promise.allSettled([getRisks({ PageSize: 200 }), getUsers(), getDepartments()])
      .then(([r, u, d]) => {
        if (r.status === 'fulfilled') setRisks(r.value.items ?? [])
        if (u.status === 'fulfilled') setUsers((u.value as any) ?? [])
        if (d.status === 'fulfilled') setDepartments((d.value as any) ?? [])
      })
      .finally(() => setLoadingLookups(false))
  }, [open])

  const patch = useCallback((partial: Partial<ControlFormState>) => {
    setForm(prev => ({ ...prev, ...partial }))
  }, [])

  // ── Validation ────────────────────────────────────────────────────────────

  const validate = (): string | null => {
    if (!form.riskRegisterId) return 'Risk Register is required.'
    if (!form.description.trim()) return 'Description (EN) is required.'
    return null
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    const err = validate()
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setSaving(true)
    try {
      let result: ControlItem
      if (isEdit && editItem) {
        const payload: ControlUpdatePayload = {
          id: editItem.id,
          description: form.description,
          descriptionAr: form.descriptionAr || undefined,
          responsibleUserId: form.responsibleUserId || undefined,
          responsibleDepartmentId: form.responsibleDepartmentId || undefined,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
          verificationMethod: form.verificationMethod || undefined,
          verificationMethodAr: form.verificationMethodAr || undefined
        }
        result = await updateControl(editItem.id, payload)
      } else {
        const payload: ControlCreatePayload = {
          riskRegisterId: form.riskRegisterId,
          controlType: form.controlType,
          description: form.description,
          descriptionAr: form.descriptionAr || undefined,
          responsibleUserId: form.responsibleUserId || undefined,
          responsibleDepartmentId: form.responsibleDepartmentId || undefined,
          startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
          verificationMethod: form.verificationMethod || undefined,
          verificationMethodAr: form.verificationMethodAr || undefined
        }
        result = await createControl(payload)
      }
      onSuccess(result)
      onClose()
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save control.')
    } finally {
      setSaving(false)
    }
  }

  const selectedRisk = risks.find(r => r.id === form.riskRegisterId) ?? null
  const selectedUser = users.find(u => u.id === form.responsibleUserId) ?? null
  const selectedDept = departments.find(d => d.id === form.responsibleDepartmentId) ?? null

  return (
    <Modal open={open} onClose={saving ? undefined : onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '96%', sm: '92%', md: '82%', lg: '72%' },
          maxWidth: 960,
          maxHeight: '92vh',
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 24,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                bgcolor: 'success.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <i className='ri-shield-check-line' style={{ fontSize: 18, color: 'var(--mui-palette-success-main)' }} />
            </Box>
            <Box>
              <Typography variant='h6' fontWeight={700}>
                {isEdit ? 'Edit Control' : 'Create Control'}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {isEdit ? `Editing ${editItem?.controlNumber ?? ''}` : 'New risk control measure'}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} disabled={saving} size='small'>
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* ── Content ── */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5, minHeight: 0 }}>
          {error && (
            <Alert severity='error' onClose={() => setError(null)} sx={{ mb: 2.5 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* ── Risk & Control Type ── */}
            <SectionCard icon='ri-links-line' title='Risk & Control Classification' color='primary'>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 8 }}>
                  <Autocomplete
                    options={risks}
                    loading={loadingLookups}
                    getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedRisk}
                    disabled={isEdit}
                    onChange={(_, v) => patch({ riskRegisterId: v?.id ?? '' })}
                    renderOption={(props, r) => {
                      const { key, ...rest } = props
                      return (
                        <Box key={key} component='li' {...rest}>
                          <Box>
                            <Typography variant='body2' fontWeight={600}>
                              {r.riskNumber}
                            </Typography>
                            <Typography variant='caption' color='text.secondary' noWrap>
                              {r.title}
                            </Typography>
                          </Box>
                        </Box>
                      )
                    }}
                    renderInput={p => (
                      <TextField
                        {...p}
                        label='Risk Register'
                        size='small'
                        required
                        placeholder='Search by risk number or title…'
                        InputProps={{
                          ...p.InputProps,
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='ri-file-list-3-line' style={{ fontSize: 14, opacity: 0.45 }} />
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl size='small' fullWidth disabled={isEdit}>
                    <InputLabel>Control Type</InputLabel>
                    <Select
                      label='Control Type'
                      value={form.controlType}
                      onChange={e => patch({ controlType: Number(e.target.value) })}
                    >
                      {CONTROL_TYPES.map(t => (
                        <MenuItem key={t.index} value={t.index}>
                          <Box>
                            <Typography variant='body2'>{t.englishName}</Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {t.arabicName}
                            </Typography>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </SectionCard>

            {/* ── Description ── */}
            <SectionCard icon='ri-file-text-line' title='Description' color='warning'>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Description (EN)'
                    size='small'
                    fullWidth
                    required
                    multiline
                    minRows={3}
                    value={form.description}
                    onChange={e => patch({ description: e.target.value })}
                    placeholder='Describe the control measure…'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Description (AR)'
                    size='small'
                    fullWidth
                    multiline
                    minRows={3}
                    value={form.descriptionAr}
                    onChange={e => patch({ descriptionAr: e.target.value })}
                    inputProps={{ dir: 'rtl' }}
                    placeholder='وصف إجراء التحكم'
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ── Responsibility & Dates ── */}
            <SectionCard icon='ri-user-settings-line' title='Responsibility & Timeline' color='info'>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Autocomplete
                    options={users}
                    loading={loadingLookups}
                    getOptionLabel={u => (u as any).fullName ?? (u as any).userName ?? u.id}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedUser}
                    onChange={(_, v) => patch({ responsibleUserId: v?.id ?? '' })}
                    renderInput={p => (
                      <TextField
                        {...p}
                        label='Responsible User'
                        size='small'
                        placeholder='Select responsible user'
                        InputProps={{
                          ...p.InputProps,
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='ri-user-line' style={{ fontSize: 14, opacity: 0.45 }} />
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Autocomplete
                    options={departments}
                    loading={loadingLookups}
                    getOptionLabel={d => d.name}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedDept}
                    onChange={(_, v) => patch({ responsibleDepartmentId: v?.id ?? '' })}
                    renderInput={p => (
                      <TextField
                        {...p}
                        label='Responsible Department'
                        size='small'
                        placeholder='Select department'
                        InputProps={{
                          ...p.InputProps,
                          startAdornment: (
                            <InputAdornment position='start'>
                              <i className='ri-building-line' style={{ fontSize: 14, opacity: 0.45 }} />
                            </InputAdornment>
                          )
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Start Date'
                    size='small'
                    fullWidth
                    type='date'
                    value={form.startDate}
                    onChange={e => patch({ startDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    disabled={isEdit}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='ri-calendar-line' style={{ fontSize: 14, opacity: 0.45 }} />
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Due Date'
                    size='small'
                    fullWidth
                    type='date'
                    value={form.dueDate}
                    onChange={e => patch({ dueDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <i className='ri-calendar-check-line' style={{ fontSize: 14, opacity: 0.45 }} />
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
              </Grid>
            </SectionCard>

            {/* ── Verification ── */}
            <SectionCard icon='ri-checkbox-circle-line' title='Verification Method' color='success'>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Verification Method (EN)'
                    size='small'
                    fullWidth
                    multiline
                    minRows={2}
                    value={form.verificationMethod}
                    onChange={e => patch({ verificationMethod: e.target.value })}
                    placeholder='How will this control be verified?'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label='Verification Method (AR)'
                    size='small'
                    fullWidth
                    multiline
                    minRows={2}
                    value={form.verificationMethodAr}
                    onChange={e => patch({ verificationMethodAr: e.target.value })}
                    inputProps={{ dir: 'rtl' }}
                    placeholder='كيف سيتم التحقق من هذا الإجراء؟'
                  />
                </Grid>
              </Grid>
            </SectionCard>
          </Box>
        </Box>

        {/* ── Footer ── */}
        <Divider />
        <Box
          sx={{
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            bgcolor: 'background.paper'
          }}
        >
          <Typography variant='caption' color='text.disabled'>
            {isEdit ? 'Editing existing control' : 'All required fields must be filled'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant='outlined'
              onClick={onClose}
              disabled={saving}
              startIcon={<i className='ri-close-line' />}
              sx={{ textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              onClick={handleSubmit}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={15} color='inherit' /> : <i className='ri-save-line' />}
              sx={{ textTransform: 'none', minWidth: 140 }}
            >
              {saving ? 'Saving…' : isEdit ? 'Update Control' : 'Create Control'}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default ControlModal
