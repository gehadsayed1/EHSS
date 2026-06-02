'use client'

import { useState } from 'react'
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem,
  CircularProgress, Alert, Grid, Typography, Chip, Box, Autocomplete
} from '@mui/material'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { createWorkPermitAction } from '@/server/actions/workPermitActions'
import { getAllWorkPermitTemplates } from '@/services/operations-safety-services/workPermits'
import type { WorkPermitTemplate, CreatePermitPayload } from '@/services/operations-safety-services/workPermits'
import type { User } from '@/services/usersService'

interface Props {
  open: boolean
  setOpen: (v: boolean) => void
  ssrTemplates: WorkPermitTemplate[]
  ssrUsers: User[]
  onSuccess: () => void
}

const CreateWorkPermitForm = ({ open, setOpen, ssrTemplates, ssrUsers, onSuccess }: Props) => {
  const t = useWorkPermitTranslations()
  const [templates] = useState(ssrTemplates)
  const [selectedTemplate, setSelectedTemplate] = useState<WorkPermitTemplate | null>(null)
  const [location, setLocation] = useState('')
  const [locationAr, setLocationAr] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [executorId, setExecutorId] = useState('')
  const [safetySupervisorId, setSafetySupervisorId] = useState('')
  const [requestedByDeptHeadId, setRequestedByDeptHeadId] = useState('')
  const [requestedByGroupSupervisorId, setRequestedByGroupSupervisorId] = useState('')
  const [selectedWorkers, setSelectedWorkers] = useState<User[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!selectedTemplate || !startTime || !endTime) {
      setError(t?.validation?.templateRequired ?? 'Please fill all required fields')
      return
    }
    setSubmitting(true)
    setError('')

    const payload: CreatePermitPayload = {
      templateId: selectedTemplate.id,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      location: location || null,
      locationAr: locationAr || null,
      executorId: executorId || null,
      safetySupervisorId: safetySupervisorId || null,
      requestedByDeptHeadId: requestedByDeptHeadId || null,
      requestedByGroupSupervisorId: requestedByGroupSupervisorId || null,
      workerIds: selectedWorkers.length > 0 ? selectedWorkers.map(w => w.id) : null,
      formDataOverrides: "yes"
    }

    try {
      const result = await createWorkPermitAction(payload)
      if (!result.success) {
        setError(result.error || 'Failed to create permit')
        return
      }
      setOpen(false)
      onSuccess()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth='md' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {t?.form?.createTitle ?? 'Create Work Permit'}
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {error && <Alert severity='error' sx={{ mb: 2 }}>{error}</Alert>}

          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1.5, mt: 1 }}>
            {t?.form?.sections?.templateTitle ?? 'Template Selection'}
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label={t?.form?.fields?.template ?? 'Template'}
                value={selectedTemplate?.id ?? ''}
                onChange={e => {
                  const tpl = templates.find(t => t.id === e.target.value) ?? null
                  setSelectedTemplate(tpl)
                }}
                size='small'
                required
              >
                {templates.map(tpl => (
                  <MenuItem key={tpl.id} value={tpl.id}>{tpl.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>

          <Typography variant='subtitle2' fontWeight={600} sx={{ mb: 1.5 }}>
            {t?.form?.sections?.assignmentTitle ?? 'Assignment'}
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t?.form?.fields?.locationEn ?? 'Location (EN)'}
                value={location}
                onChange={e => setLocation(e.target.value)}
                size='small'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t?.form?.fields?.locationAr ?? 'Location (AR)'}
                value={locationAr}
                onChange={e => setLocationAr(e.target.value)}
                size='small'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type='datetime-local'
                label={t?.form?.fields?.startDate ?? 'Start Date'}
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                size='small'
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type='datetime-local'
                label={t?.form?.fields?.endDate ?? 'End Date'}
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                size='small'
                required
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label={t?.form?.fields?.executor ?? 'Executor'}
                value={executorId}
                onChange={e => setExecutorId(e.target.value)}
                size='small'
              >
                <MenuItem value=''>-</MenuItem>
                {ssrUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label={t?.form?.fields?.safetySupervisor ?? 'Safety Supervisor'}
                value={safetySupervisorId}
                onChange={e => setSafetySupervisorId(e.target.value)}
                size='small'
              >
                <MenuItem value=''>-</MenuItem>
                {ssrUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label={t?.form?.fields?.deptHead ?? 'Department Head'}
                value={requestedByDeptHeadId}
                onChange={e => setRequestedByDeptHeadId(e.target.value)}
                size='small'
              >
                <MenuItem value=''>-</MenuItem>
                {ssrUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label={t?.form?.fields?.groupSupervisor ?? 'Group Supervisor'}
                value={requestedByGroupSupervisorId}
                onChange={e => setRequestedByGroupSupervisorId(e.target.value)}
                size='small'
              >
                <MenuItem value=''>-</MenuItem>
                {ssrUsers.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.fullName}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Autocomplete
                multiple
                options={ssrUsers}
                value={selectedWorkers}
                onChange={(_, v) => setSelectedWorkers(v)}
                getOptionLabel={o => o.fullName}
                getOptionKey={o => o.id}
                renderInput={params => (
                  <TextField {...params} label={t?.form?.fields?.workers ?? 'Workers'} size='small' />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => {
                    const { key, ...tagProps } = getTagProps({ index })
                    return <Chip key={option.id} label={option.fullName} size='small' {...tagProps} />
                  })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button onClick={() => setOpen(false)} disabled={submitting} color='inherit'>
            {t?.form?.actions?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='warning'
            onClick={handleSubmit}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? (t?.form?.actions?.creating ?? 'Creating...') : (t?.form?.actions?.create ?? 'Create')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CreateWorkPermitForm
