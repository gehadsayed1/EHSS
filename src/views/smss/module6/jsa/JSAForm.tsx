'use client'

import { useState } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Divider
} from '@mui/material'
import { createJSA, updateJSA } from '@/services/jsaService'
import type { JSACreateData, JSAResponse, JSAStepData } from '@/services/jsaService'
import JSAStepRow from './JSAStepRow'

type Props = {
  editJSA?: JSAResponse | null
  onSuccess: (jsa: JSAResponse) => void
  onCancel: () => void
}

const emptyStep = (): JSAStepData => ({
  sequence: 0,
  description: '',
  hazards: '',
  controls: '',
  likelihoodLevel: 0,
  severityLevel: 0
})

const JSAForm = ({ editJSA, onSuccess, onCancel }: Props) => {
  const [title, setTitle] = useState(editJSA?.title ?? '')
  const [titleAr, setTitleAr] = useState(editJSA?.titleAr ?? '')
  const [description, setDescription] = useState(editJSA?.description ?? '')
  const [descriptionAr, setDescriptionAr] = useState(editJSA?.descriptionAr ?? '')
  const [activity, setActivity] = useState(editJSA?.activity ?? '')
  const [activityAr, setActivityAr] = useState(editJSA?.activityAr ?? '')
  const [location, setLocation] = useState(editJSA?.location ?? '')
  const [departmentId, setDepartmentId] = useState(editJSA?.departmentId ?? '')
  const [expiryDate, setExpiryDate] = useState(editJSA?.expiryDate?.split('T')[0] ?? '')
  const [steps, setSteps] = useState<JSAStepData[]>(
    editJSA?.steps?.map(s => ({
      sequence: s.sequence,
      description: s.description,
      hazards: s.hazards,
      controls: s.controls,
      likelihoodLevel: s.likelihoodLevel,
      severityLevel: s.severityLevel
    })) ?? [emptyStep()]
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const handleStepChange = (index: number, updated: JSAStepData) => {
    setSteps(prev => prev.map((s, i) => (i === index ? updated : s)))
  }

  const handleAddStep = () => {
    setSteps(prev => [...prev, emptyStep()])
  }

  const handleRemoveStep = (index: number) => {
    setSteps(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setError(null)
    if (!title.trim()) {
      setError('Title is required.')
      return
    }
    if (steps.length === 0) {
      setError('At least one step is required.')
      return
    }
    for (let i = 0; i < steps.length; i++) {
      if (!steps[i].description.trim()) {
        setError(`Step ${i + 1}: description is required.`)
        return
      }
    }

    const payload: JSACreateData = {
      title,
      titleAr,
      description,
      descriptionAr,
      activity,
      activityAr,
      location,
      departmentId,
      expiryDate: expiryDate || undefined,
      steps: steps.map((s, i) => ({ ...s, sequence: i + 1 }))
    }

    setSaving(true)
    try {
      let result: JSAResponse
      if (editJSA) {
        result = await updateJSA(editJSA.id, { ...payload, id: editJSA.id })
      } else {
        result = await createJSA(payload)
      }
      onSuccess(result)
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save JSA.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {error && (
        <Alert severity='error' onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Basic Info */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <TextField label='Title (EN)' size='small' required value={title} onChange={e => setTitle(e.target.value)} />
        <TextField
          label='Title (AR)'
          size='small'
          value={titleAr}
          onChange={e => setTitleAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />
        <TextField
          label='Description (EN)'
          size='small'
          multiline
          minRows={2}
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <TextField
          label='Description (AR)'
          size='small'
          multiline
          minRows={2}
          value={descriptionAr}
          onChange={e => setDescriptionAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />
        <TextField label='Activity (EN)' size='small' value={activity} onChange={e => setActivity(e.target.value)} />
        <TextField
          label='Activity (AR)'
          size='small'
          value={activityAr}
          onChange={e => setActivityAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
        />
        <TextField label='Location' size='small' value={location} onChange={e => setLocation(e.target.value)} />
        <TextField
          label='Department ID'
          size='small'
          value={departmentId}
          onChange={e => setDepartmentId(e.target.value)}
        />
        <TextField
          label='Expiry Date'
          size='small'
          type='date'
          value={expiryDate}
          onChange={e => setExpiryDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      <Divider />

      {/* Steps */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant='subtitle1' fontWeight={600}>
            Steps ({steps.length})
          </Typography>
          <Button size='small' variant='outlined' startIcon={<i className='ri-add-line' />} onClick={handleAddStep}>
            Add Step
          </Button>
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'grey.300' }}>
            <Table size='small'>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {['#', 'Description', 'Hazards', 'Controls', 'Likelihood', 'Severity', 'Risk Level', 'Remove'].map(
                    h => (
                      <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', py: 1.5 }}>
                        {h}
                      </TableCell>
                    )
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {steps.map((step, i) => (
                  <JSAStepRow key={i} index={i} step={step} onChange={handleStepChange} onRemove={handleRemoveStep} />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      {/* Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
        >
          {editJSA ? 'Update JSA' : 'Create JSA'}
        </Button>
      </Box>
    </Box>
  )
}

export default JSAForm
