'use client'

/**
 * Add / Edit KPI Modal.
 */

import { useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import { createKpiAction, updateKpiAction } from '@/server/actions/reportActions'
import type { KPI } from '@/types/reports'

interface Props {
  open: boolean
  kpi: KPI | null
  onClose: () => void
  onSuccess: () => void
}

const CATEGORY_OPTIONS = [
  { value: 0, label: 'Safety' },
  { value: 1, label: 'Health' },
  { value: 2, label: 'Environment' },
  { value: 3, label: 'Quality' },
  { value: 4, label: 'Training' },
  { value: 5, label: 'Compliance' }
]

const TYPE_OPTIONS = [
  { value: 0, label: 'Lagging' },
  { value: 1, label: 'Leading' }
]

const AddKpiModal = ({ open, kpi, onClose, onSuccess }: Props) => {
  const isEdit = !!kpi

  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [category, setCategory] = useState(0)
  const [type, setType] = useState(0)
  const [formula, setFormula] = useState('')
  const [dataSource, setDataSource] = useState('')
  const [targetValue, setTargetValue] = useState('')
  const [unit, setUnit] = useState('')
  const [displayOrder, setDisplayOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      if (kpi) {
        setCode(kpi.code)
        setName(kpi.name)
        setNameAr(kpi.nameAr)
        setDescription(kpi.description ?? '')
        setDescriptionAr(kpi.descriptionAr ?? '')
        setCategory(kpi.category)
        setType(kpi.type)
        setFormula(kpi.formula)
        setDataSource(kpi.dataSource)
        setTargetValue(kpi.targetValue)
        setUnit(kpi.unit)
        setDisplayOrder(kpi.displayOrder)
        setIsActive(kpi.isActive)
      } else {
        setCode('')
        setName('')
        setNameAr('')
        setDescription('')
        setDescriptionAr('')
        setCategory(0)
        setType(0)
        setFormula('')
        setDataSource('')
        setTargetValue('')
        setUnit('')
        setDisplayOrder(0)
        setIsActive(true)
      }
      setError(null)
    }
  }, [open, kpi])

  const handleSave = async () => {
    if (!code.trim()) {
      setError('Code is required')
      return
    }
    if (!name.trim()) {
      setError('Name is required')
      return
    }
    if (!formula.trim()) {
      setError('Formula is required')
      return
    }
    if (!dataSource.trim()) {
      setError('Data source is required')
      return
    }

    setSaving(true)
    setError(null)

    const payload = {
      code,
      name,
      nameAr,
      description,
      descriptionAr,
      category,
      type,
      formula,
      dataSource,
      targetValue,
      unit,
      displayOrder
    }

    const result = isEdit
      ? await updateKpiAction(kpi!.id, { ...payload, id: kpi!.id, isActive })
      : await createKpiAction(payload)

    if (result.success) {
      onSuccess()
    } else {
      setError(result.error ?? 'Failed to save KPI')
    }
    setSaving(false)
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{isEdit ? 'Edit KPI' : 'New KPI'}</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {error && (
            <Grid size={{ xs: 12 }}>
              <Alert severity='error'>{error}</Alert>
            </Grid>
          )}
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label='Code'
              value={code}
              onChange={e => setCode(e.target.value)}
              size='small'
              required
              placeholder='KPI-001'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              select
              label='Category'
              value={category}
              onChange={e => setCategory(Number(e.target.value))}
              size='small'
            >
              {CATEGORY_OPTIONS.map(c => (
                <MenuItem key={c.value} value={c.value}>
                  {c.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              select
              label='Type'
              value={type}
              onChange={e => setType(Number(e.target.value))}
              size='small'
            >
              {TYPE_OPTIONS.map(t => (
                <MenuItem key={t.value} value={t.value}>
                  {t.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label='Name (EN)'
              value={name}
              onChange={e => setName(e.target.value)}
              size='small'
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label='Name (AR)'
              value={nameAr}
              onChange={e => setNameAr(e.target.value)}
              size='small'
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label='Description (EN)'
              value={description}
              onChange={e => setDescription(e.target.value)}
              size='small'
              multiline
              rows={2}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label='Description (AR)'
              value={descriptionAr}
              onChange={e => setDescriptionAr(e.target.value)}
              size='small'
              multiline
              rows={2}
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label='Formula'
              value={formula}
              onChange={e => setFormula(e.target.value)}
              size='small'
              required
              placeholder='(Incidents / Hours Worked) × 200,000'
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label='Data Source'
              value={dataSource}
              onChange={e => setDataSource(e.target.value)}
              size='small'
              required
              placeholder='Incident module, HR system'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label='Target Value'
              value={targetValue}
              onChange={e => setTargetValue(e.target.value)}
              size='small'
              placeholder='0'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label='Unit'
              value={unit}
              onChange={e => setUnit(e.target.value)}
              size='small'
              placeholder='%'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label='Display Order'
              type='number'
              value={displayOrder}
              onChange={e => setDisplayOrder(Number(e.target.value))}
              size='small'
            />
          </Grid>
          {isEdit && (
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={<Switch checked={isActive} onChange={e => setIsActive(e.target.checked)} color='success' />}
                label='Active'
              />
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: '6px' }}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          {saving ? 'Saving…' : isEdit ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AddKpiModal
