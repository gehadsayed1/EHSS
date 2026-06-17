'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  CircularProgress,
  Autocomplete,
  Alert,
  Divider,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio
} from '@mui/material'
import { useParams } from 'next/navigation'
import type { ChecklistDTO, EquipmentDTO, InspectionDTO } from '@/types/equipment'
import { InspectionResult } from '@/types/equipment'
import type { CreateInspectionPayload } from '@/types/equipment'
import { createInspectionAction } from '@/server/actions/equipmentActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

interface CreateInspectionFormProps {
  open: boolean
  onClose: () => void
  onSuccess: (inspection: InspectionDTO) => void
  /** Pre-selected equipment (when opened from detail page) */
  preselectedEquipment?: EquipmentDTO
  ssrEquipment?: EquipmentDTO[]
  ssrChecklists: ChecklistDTO[]
  ssrInspectors?: Array<{ id: string; name: string; nameAr: string }>
}

const CreateInspectionForm = ({
  open,
  onClose,
  onSuccess,
  preselectedEquipment,
  ssrEquipment = [],
  ssrChecklists,
  ssrInspectors = []
}: CreateInspectionFormProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useEquipmentTranslations()

  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentDTO | null>(preselectedEquipment ?? null)
  const [selectedChecklist, setSelectedChecklist] = useState<ChecklistDTO | null>(null)
  const [selectedInspector, setSelectedInspector] = useState<{ id: string; name: string; nameAr: string } | null>(null)
  const [inspectionDate, setInspectionDate] = useState('')
  const [findings, setFindings] = useState('')
  const [findingsAr, setFindingsAr] = useState('')
  const [correctiveActions, setCorrectiveActions] = useState('')
  const [correctiveActionsAr, setCorrectiveActionsAr] = useState('')
  const [itemResults, setItemResults] = useState<Record<string, InspectionResult>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (open) {
      setSelectedEquipment(preselectedEquipment ?? null)
      setSelectedChecklist(null)
      setSelectedInspector(null)
      setInspectionDate('')
      setFindings('')
      setFindingsAr('')
      setCorrectiveActions('')
      setCorrectiveActionsAr('')
      setItemResults({})
      setErrors({})
      setServerError('')
    }
  }, [open, preselectedEquipment])

  // When checklist changes, initialize all items to PASS
  useEffect(() => {
    if (selectedChecklist) {
      const initial: Record<string, InspectionResult> = {}
      selectedChecklist.items.forEach(item => {
        initial[item.id] = InspectionResult.PASS
      })
      setItemResults(initial)
    }
  }, [selectedChecklist])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    const v = t?.validation

    if (!selectedEquipment) newErrors.equipment = v?.equipmentRequired ?? 'Equipment is required'
    if (!selectedChecklist) newErrors.checklist = v?.checklistRequired ?? 'Checklist is required'
    if (!selectedInspector) newErrors.inspector = v?.inspectorRequired ?? 'Inspector is required'
    if (!inspectionDate) newErrors.inspectionDate = v?.dateRequired ?? 'Inspection date is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate() || !selectedEquipment || !selectedChecklist || !selectedInspector) return
    setSaving(true)
    setServerError('')

    const payload: CreateInspectionPayload = {
      equipmentId: selectedEquipment.id,
      checklistId: selectedChecklist.id,
      inspectionDate,
      inspectorId: selectedInspector.id,
      results: selectedChecklist.items.map(item => ({
        itemId: item.id,
        result: itemResults[item.id] ?? InspectionResult.PASS
      })),
      findings: findings || undefined,
      findingsAr: findingsAr || undefined,
      correctiveActions: correctiveActions || undefined,
      correctiveActionsAr: correctiveActionsAr || undefined
    }

    try {
      const result = await createInspectionAction(payload)
      if (result.success && result.data) {
        onSuccess(result.data)
        onClose()
      } else {
        setServerError(result.error ?? 'Failed to create inspection')
      }
    } catch {
      setServerError(t?.common?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSaving(false)
    }
  }

  const getInspectorLabel = useCallback(
    (opt: { id: string; name: string; nameAr: string }) => (isAr ? opt.nameAr : opt.name),
    [isAr]
  )

  const filteredChecklists = selectedEquipment
    ? ssrChecklists.filter(c => c.equipmentTypeId === selectedEquipment.equipmentTypeId)
    : ssrChecklists

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} fullWidth maxWidth='md'>
      <DialogTitle sx={{ fontWeight: 700 }}>{t?.inspections?.form?.addTitle ?? 'Create Inspection'}</DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {serverError && (
          <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
            {serverError}
          </Alert>
        )}

        <Grid container spacing={2.5}>
          {/* Equipment */}
          {!preselectedEquipment && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                size='small'
                options={ssrEquipment}
                getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={selectedEquipment}
                onChange={(_, v) => {
                  setSelectedEquipment(v)
                  setSelectedChecklist(null)
                  if (errors.equipment) setErrors(prev => ({ ...prev, equipment: '' }))
                }}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={t?.inspections?.form?.equipment ?? 'Equipment'}
                    error={!!errors.equipment}
                    helperText={errors.equipment}
                  />
                )}
              />
            </Grid>
          )}

          {/* Checklist */}
          <Grid size={{ xs: 12, sm: preselectedEquipment ? 6 : 6 }}>
            <Autocomplete
              size='small'
              options={filteredChecklists}
              getOptionLabel={opt => (isAr ? opt.nameAr : opt.name)}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedChecklist}
              onChange={(_, v) => {
                setSelectedChecklist(v)
                if (errors.checklist) setErrors(prev => ({ ...prev, checklist: '' }))
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.inspections?.form?.checklist ?? 'Checklist'}
                  error={!!errors.checklist}
                  helperText={errors.checklist}
                />
              )}
            />
          </Grid>

          {/* Inspector */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              size='small'
              options={ssrInspectors}
              getOptionKey={opt => opt.id}
              getOptionLabel={getInspectorLabel}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedInspector}
              onChange={(_, v) => {
                setSelectedInspector(v)
                if (errors.inspector) setErrors(prev => ({ ...prev, inspector: '' }))
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  label={t?.inspections?.form?.inspector ?? 'Inspector'}
                  error={!!errors.inspector}
                  helperText={errors.inspector}
                />
              )}
            />
          </Grid>

          {/* Date */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              type='date'
              label={t?.inspections?.form?.date ?? 'Inspection Date'}
              value={inspectionDate}
              onChange={e => {
                setInspectionDate(e.target.value)
                if (errors.inspectionDate) setErrors(prev => ({ ...prev, inspectionDate: '' }))
              }}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.inspectionDate}
              helperText={errors.inspectionDate}
            />
          </Grid>

          {/* Checklist Items */}
          {selectedChecklist && selectedChecklist.items.length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 1 }} />
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 2 }}>
                {isAr ? 'بنود قائمة التحقق' : 'Checklist Items'}
              </Typography>
              {selectedChecklist.items
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map(item => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 1.5,
                      mb: 1,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '10px',
                      bgcolor: 'action.hover'
                    }}
                  >
                    <Box>
                      <Typography variant='body2' fontWeight={600}>
                        {isAr ? item.textAr : item.text}
                      </Typography>
                      {item.isRequired && (
                        <Typography variant='caption' color='error.main'>
                          {isAr ? '* مطلوب' : '* Required'}
                        </Typography>
                      )}
                    </Box>
                    <FormControl>
                      <RadioGroup
                        row
                        value={itemResults[item.id] ?? InspectionResult.PASS}
                        onChange={e =>
                          setItemResults(prev => ({ ...prev, [item.id]: Number(e.target.value) as InspectionResult }))
                        }
                      >
                        <FormControlLabel
                          value={InspectionResult.PASS}
                          control={<Radio size='small' color='success' />}
                          label={
                            <Typography variant='caption' color='success.main' fontWeight={700}>
                              {t?.inspections?.form?.resultPass ?? 'Pass'}
                            </Typography>
                          }
                        />
                        <FormControlLabel
                          value={InspectionResult.FAIL}
                          control={<Radio size='small' color='error' />}
                          label={
                            <Typography variant='caption' color='error.main' fontWeight={700}>
                              {t?.inspections?.form?.resultFail ?? 'Fail'}
                            </Typography>
                          }
                        />
                        <FormControlLabel
                          value={InspectionResult.NOT_APPLICABLE}
                          control={<Radio size='small' />}
                          label={
                            <Typography variant='caption' color='text.secondary' fontWeight={700}>
                              {t?.inspections?.form?.resultNA ?? 'N/A'}
                            </Typography>
                          }
                        />
                      </RadioGroup>
                    </FormControl>
                  </Box>
                ))}
            </Grid>
          )}

          {/* Findings */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.inspections?.form?.findings ?? 'Findings (English)'}
              value={findings}
              onChange={e => setFindings(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size='small'
              multiline
              rows={3}
              label={t?.inspections?.form?.findingsAr ?? 'Findings (Arabic)'}
              inputProps={{ dir: 'rtl' }}
              value={findingsAr}
              onChange={e => setFindingsAr(e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button onClick={onClose} disabled={saving} color='inherit'>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.EQUIPMENT.INSPECT}>
          <Button
            onClick={handleSubmit}
            variant='contained'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />}
          >
            {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.add ?? 'Create Inspection')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default CreateInspectionForm
