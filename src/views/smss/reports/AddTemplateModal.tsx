'use client'

/**
 * Add / Edit Template Modal.
 *
 * Handles both create and update flows.
 * Uses Server Actions for mutations — never direct axios.
 *
 * Every template MUST belong to a taxonomy category + report.
 * categoryKey and reportCode are required fields sourced from REPORT_TAXONOMY.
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
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

import { createTemplateAction, updateTemplateAction } from '@/server/actions/reportActions'
import type { ReportTemplate } from '@/types/reports'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY } from '@/configs/reportTaxonomy'
import type { ReportCategoryKey } from '@/configs/reportTaxonomy'
import { safeValidateTemplate } from '@/utils/reportValidation'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface Props {
  open: boolean
  template: ReportTemplate | null
  onClose: () => void
  onSuccess: () => void
}

const COMMON_PARAMS = ['StartDate', 'EndDate', 'DepartmentId', 'LocationId']

const AddTemplateModal = ({ open, template, onClose, onSuccess }: Props) => {
  const isEdit = !!template
  const t = useReportsTranslations()

  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionAr, setDescriptionAr] = useState('')
  const [categoryKey, setCategoryKey] = useState<ReportCategoryKey | ''>('')
  const [reportCode, setReportCode] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [requiredParameters, setRequiredParameters] = useState<string[]>([])
  const [newParam, setNewParam] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reports filtered by selected category
  const categoryReports = categoryKey ? (REPORT_TAXONOMY.find(c => c.key === categoryKey)?.reports ?? []) : []

  // Derive the apiType from the selected report (used as template `type`)
  const selectedReportDef = categoryReports.find(r => r.code === reportCode)
  const derivedType = selectedReportDef?.apiType ?? 0

  useEffect(() => {
    if (open) {
      if (template) {
        setName(template.name)
        setNameAr(template.nameAr)
        setDescription(template.description ?? '')
        setDescriptionAr(template.descriptionAr ?? '')
        setIsActive(template.isActive)
        setRequiredParameters(template.requiredParameters ?? [])

        // Try to reverse-map type → reportCode
        const matchedReport = REPORT_TAXONOMY.flatMap(c => c.reports).find(r => r.apiType === template.type)

        if (matchedReport) {
          setCategoryKey(matchedReport.category)
          setReportCode(matchedReport.code)
        } else {
          setCategoryKey('')
          setReportCode('')
        }
      } else {
        setName('')
        setNameAr('')
        setDescription('')
        setDescriptionAr('')
        setCategoryKey('')
        setReportCode('')
        setIsActive(true)
        setRequiredParameters([])
      }

      setError(null)
    }
  }, [open, template])

  // Reset reportCode when category changes
  const handleCategoryChange = (key: ReportCategoryKey | '') => {
    setCategoryKey(key)
    setReportCode('')
  }

  const addParam = (param: string) => {
    const trimmed = param.trim()

    if (trimmed && !requiredParameters.includes(trimmed)) {
      setRequiredParameters(prev => [...prev, trimmed])
    }

    setNewParam('')
  }

  const removeParam = (param: string) => {
    setRequiredParameters(prev => prev.filter(p => p !== param))
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError(t?.templates?.form?.nameEn ? `${t.templates.form.nameEn} is required` : 'Name is required')
      
return
    }

    if (!categoryKey) {
      setError(t?.templates?.form?.categoryRequired ?? 'Category is required')
      
return
    }

    if (!reportCode) {
      setError(t?.templates?.form?.reportCodeRequired ?? 'Report type is required')
      
return
    }

    // Validate template ↔ taxonomy consistency
    const validationError = safeValidateTemplate({ type: derivedType, name }, reportCode)

    if (validationError) {
      setError(validationError)
      
return
    }

    setSaving(true)
    setError(null)

    const payload = {
      type: derivedType,
      name,
      nameAr,
      description,
      descriptionAr,
      requiredParameters,
      isActive
    }

    const result = isEdit
      ? await updateTemplateAction(template!.id, { ...payload, id: template!.id })
      : await createTemplateAction(payload)

    if (result.success) {
      onSuccess()
    } else {
      setError(result.error ?? t?.common?.saveFailed ?? 'Failed to save template')
    }

    setSaving(false)
  }

  const selectedCategory = REPORT_TAXONOMY.find(c => c.key === categoryKey)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEdit ? (t?.templates?.form?.editTitle ?? 'Edit Template') : (t?.templates?.form?.addTitle ?? 'New Template')}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {error && (
            <Grid size={{ xs: 12 }}>
              <Alert severity='error'>{error}</Alert>
            </Grid>
          )}

          {/* ── Taxonomy Classification ── */}
          <Grid size={{ xs: 12 }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>
              {t?.templates?.form?.classificationTitle ?? 'Report Classification'}
            </Typography>
          </Grid>

          {/* Category */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.templates?.form?.category ?? 'Category'}
              value={categoryKey}
              onChange={e => handleCategoryChange(e.target.value as ReportCategoryKey | '')}
              size='small'
              required
            >
              <MenuItem value=''>
                <em>{t?.templates?.form?.selectCategory ?? 'Select category…'}</em>
              </MenuItem>
              {REPORT_TAXONOMY.map(cat => (
                <MenuItem key={cat.key} value={cat.key}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className={cat.icon} style={{ fontSize: 16, color: cat.color }} />
                    {cat.name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Report Code */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.templates?.form?.reportCode ?? 'Report Type'}
              value={reportCode}
              onChange={e => setReportCode(e.target.value)}
              size='small'
              required
              disabled={!categoryKey}
            >
              <MenuItem value=''>
                <em>{t?.templates?.form?.selectReport ?? 'Select report…'}</em>
              </MenuItem>
              {categoryReports.map(r => (
                <MenuItem key={r.code} value={r.code}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={r.code}
                      size='small'
                      sx={{
                        bgcolor: selectedCategory ? `${selectedCategory.color}15` : undefined,
                        color: selectedCategory?.color,
                        fontWeight: 700,
                        fontSize: '0.6rem',
                        height: 18
                      }}
                    />
                    {r.name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* API type preview */}
          {selectedReportDef && (
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: 'action.hover',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <i className='ri-information-line' style={{ fontSize: 16, color: '#008FFB' }} />
                <Typography variant='caption' color='text.secondary'>
                  {selectedReportDef.nameAr} · API type: <strong>{derivedType}</strong>
                </Typography>
              </Box>
            </Grid>
          )}

          {/* ── Names ── */}
          <Grid size={{ xs: 12 }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 0, color: 'text.secondary' }}>
              {t?.templates?.form?.namesTitle ?? 'Template Names'}
            </Typography>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.nameEn ?? 'Name (EN)'}
              value={name}
              onChange={e => setName(e.target.value)}
              size='small'
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.nameAr ?? 'Name (AR)'}
              value={nameAr}
              onChange={e => setNameAr(e.target.value)}
              size='small'
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.templates?.form?.descriptionEn ?? 'Description (EN)'}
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
              label={t?.templates?.form?.descriptionAr ?? 'Description (AR)'}
              value={descriptionAr}
              onChange={e => setDescriptionAr(e.target.value)}
              size='small'
              multiline
              rows={2}
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>

          {isEdit && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControlLabel
                control={<Switch checked={isActive} onChange={e => setIsActive(e.target.checked)} color='success' />}
                label={t?.templates?.form?.isActive ?? 'Active'}
              />
            </Grid>
          )}

          {/* ── Required Parameters Builder ── */}
          <Grid size={{ xs: 12 }}>
            <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
              {t?.templates?.form?.parametersTitle ?? 'Required Parameters'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
              {COMMON_PARAMS.map(p => (
                <Chip
                  key={p}
                  label={p}
                  size='small'
                  variant={requiredParameters.includes(p) ? 'filled' : 'outlined'}
                  color={requiredParameters.includes(p) ? 'primary' : 'default'}
                  onClick={() => (requiredParameters.includes(p) ? removeParam(p) : addParam(p))}
                  sx={{ cursor: 'pointer', fontSize: '0.7rem' }}
                />
              ))}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <TextField
                size='small'
                placeholder={t?.templates?.form?.customParamPlaceholder ?? 'Custom parameter name'}
                value={newParam}
                onChange={e => setNewParam(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addParam(newParam)
                  }
                }}
                sx={{ flex: 1 }}
              />
              <Button
                variant='outlined'
                size='small'
                onClick={() => addParam(newParam)}
                sx={{ borderRadius: '6px', textTransform: 'none' }}
              >
                {t?.templates?.form?.addParam ?? 'Add'}
              </Button>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {requiredParameters.map(p => (
                <Chip key={p} label={p} size='small' onDelete={() => removeParam(p)} sx={{ fontSize: '0.7rem' }} />
              ))}
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: '6px' }}>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.REPORTS.MANAGE}>
          <Button
            variant='contained'
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {saving
              ? (t?.common?.saving ?? 'Saving…')
              : isEdit
                ? (t?.common?.update ?? 'Update')
                : (t?.common?.create ?? 'Create')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default AddTemplateModal
