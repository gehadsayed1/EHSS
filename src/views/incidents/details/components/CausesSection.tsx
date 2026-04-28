import { useState, useMemo, useEffect } from 'react'

import { useParams } from 'next/navigation'

import {
  Typography,
  Box,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Skeleton,
  Divider,
  Grid,
  Tooltip,
  IconButton,
  TextField
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useUpdateIncident } from '@/hooks/useUpdateIncident'
import { useIncidentCauses } from '@/hooks/useIncidentCauses'
import type { IncidentDetails, RootCauseAnalysis } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'
import IncidentCrudSection from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import {
  getInvestigationRootCauses,
  addInvestigationRootCause,
  deleteInvestigationRootCause
} from '@/services/incident'
import UserPicker from '@/components/ssmsComponents/UserPicker'

type Props = {
  incident: IncidentDetails
  onExport?: () => void
  exporting?: boolean
  onSuccess?: () => void
}

const CausesSection = ({ incident, onExport, exporting = false, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const shared = (dictionary['shared'] as any) || {}
  const { hasPermission } = useAppPermission()
  const canEdit = hasPermission('RootCauseAnalysis.Edit')

  const { causes, loading: causesLoading } = useIncidentCauses()

  // Helper to parse JSON string or use array
  const parseCauses = (value: string | number[] | undefined) => {
    if (!value) return []
    if (Array.isArray(value)) return value

    try {
      const parsed = JSON.parse(value)

      return Array.isArray(parsed) ? parsed : []
    } catch (e) {
      return []
    }
  }

  const [selectedCauses, setSelectedCauses] = useState<number[]>(parseCauses(incident.causes))
  const [selectedInitialCauses, setSelectedInitialCauses] = useState<number[]>(parseCauses(incident.initialCauses))
  const [showSnackbar, setShowSnackbar] = useState(false)

  // Sync state if incident changes
  useEffect(() => {
    setSelectedCauses(parseCauses(incident.causes))
    setSelectedInitialCauses(parseCauses(incident.initialCauses))
  }, [incident.causes, incident.initialCauses])

  const {
    updateCauses,
    loading: saving,
    error
  } = useUpdateIncident(incident.id, () => {
    setShowSnackbar(true)

    if (onSuccess) {
      onSuccess()
    }
  })

  // We use the first investigation's taskNumber astaskId for RCA
  const taskId = incident.investigations?.[0]?.taskNumber

  const hasChanges = useMemo(() => {
    const originalCauses = parseCauses(incident.causes)
    const originalInitial = parseCauses(incident.initialCauses)

    const sortedOriginalCauses = [...originalCauses].sort().join(',')
    const sortedSelectedCauses = [...selectedCauses].sort().join(',')

    const sortedOriginalInitial = [...originalInitial].sort().join(',')
    const sortedSelectedInitial = [...selectedInitialCauses].sort().join(',')

    return sortedOriginalCauses !== sortedSelectedCauses || sortedOriginalInitial !== sortedSelectedInitial
  }, [incident.causes, incident.initialCauses, selectedCauses, selectedInitialCauses])

  const initialCausesList = useMemo(() => causes.filter(c => c.type === 2), [causes])
  const rootCausesList = useMemo(() => causes.filter(c => c.type === 1), [causes])

  const handleSave = async () => {
    // Note: service now handles stringifying arrays if needed
    const payload = {
      incidentNumber: incident.incidentNumber,
      causes: selectedCauses as any,
      initialCauses: selectedInitialCauses as any
    }

    await updateCauses(payload)
  }

  const getLabel = (cause: { nameEn: string; nameAr: string }) => (locale === 'ar' ? cause.nameAr : cause.nameEn)

  const [fiveWhys, setFiveWhys] = useState<string[]>(['', '', '', '', ''])

  const handleFiveWhysChange = (index: number, value: string) => {
    const newWhys = [...fiveWhys]

    newWhys[index] = value
    setFiveWhys(newWhys)
  }

  const getLabelById = (id: number) => {
    const found = causes.find(c => c.id === id)

    return found ? getLabel(found) : String(id)
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '8px',
              bgcolor: 'warning.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'warning.main'
            }}
          >
            <i className='ri-shield-star-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {shared.CausesIdentified || 'Root Cause Analysis (RCA)'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {shared.CausesIdentificationDescription || 'Identification of primary factors'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {onExport && (
            <Tooltip title={shared.Export || 'Export'}>
              <IconButton
                onClick={onExport}
                disabled={exporting}
                sx={{
                  bgcolor: 'action.selected',
                  color: 'warning.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                {exporting ? <CircularProgress size={20} color="inherit" /> : <i className='ri-file-pdf-line' />}
              </IconButton>
            </Tooltip>
          )}

          {canEdit && (
            <Button
              variant='contained'
              startIcon={saving ? <CircularProgress size={18} color='inherit' /> : <i className='ri-save-line' />}
              onClick={handleSave}
              disabled={!hasChanges || saving || causesLoading}
            >
              {shared.Update || 'Save'}
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {/* 5 Whys Analysis Section */}
      <Box
        sx={{
          mb: 10,
          p: 6,
          borderRadius: '16px',
          background: 'linear-gradient(135deg, var(--mui-palette-background-paper) 0%, var(--mui-palette-action-hover) 100%)',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 6 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '10px',
              bgcolor: 'info.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'info.main'
            }}
          >
            <i className='ri-questionnaire-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {shared.FiveWhysAnalysis || (locale === 'ar' ? 'تحليل "لماذا" الخمس (5 Whys)' : '5 Whys Analysis')}
            </Typography>
            <Typography variant='caption' color='text.disabled'>
              {shared.FiveWhysDescription || (locale === 'ar' ? 'التعمق في الأسباب للوصول للمصدر الجذري' : 'Drill down to the root cause by asking "Why?"')}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {fiveWhys.map((why, index) => (
            <Box key={index} sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
              <Typography
                variant='h6'
                sx={{
                  color: 'info.main',
                  fontWeight: 900,
                  opacity: 0.4,
                  minWidth: 40,
                  pt: 1.5,
                  fontSize: '1.5rem'
                }}
              >
                {index + 1}
              </Typography>
              <TextField
                fullWidth
                variant='outlined'
                size='small'
                value={why}
                onChange={e => handleFiveWhysChange(index, e.target.value)}
                placeholder={
                  (shared.WhyQuestion || (locale === 'ar' ? 'لماذا حدث هذا؟ (الخطوة {step})' : 'Why did this happen? (Step {step})')).replace('{step}', (index + 1).toString())
                }
                disabled={!canEdit}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'background.paper',
                    borderRadius: '8px',
                    transition: 'all 0.2s',
                    '&:hover': { bgcolor: 'action.hover' },
                    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-info-mainChannel) / 0.1)' }
                  }
                }}
              />
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
          <Typography variant='caption' sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
            {shared.FiveWhysFooter || (locale === 'ar' ? '* هذا التحليل يساعد في اتخاذ القرار النهائي للأسباب الجذرية' : '* This analysis helps in making the final decision for root causes')}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={6} sx={{ mb: 10 }}>
        {/* Initial Causes */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box
            sx={{
              p: 6,
              borderRadius: '16px',
              bgcolor: 'action.hover',
              border: '1px solid',
              borderColor: 'divider',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography
              variant='h6'
              color='warning.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                mb: 5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              <i className='ri-list-check' style={{ fontSize: 24 }} />
              {shared.InitialCauses || 'Initial Contributing Factors'}
            </Typography>

            {causesLoading ? (
              <Skeleton variant='rectangular' height={70} sx={{ borderRadius: 1 }} />
            ) : (
              <FormControl fullWidth variant='filled' sx={{ '& .MuiInputBase-root': { minHeight: 70 } }}>
                <InputLabel id='initial-causes-label' sx={{ fontSize: '1rem' }}>
                  {shared.InitialCauses || 'Initial Causes'}
                </InputLabel>
                <Select
                  labelId='initial-causes-label'
                  multiple
                  value={selectedInitialCauses}
                  onChange={e => setSelectedInitialCauses(e.target.value as number[])}
                  label={shared.InitialCauses || 'Initial Causes'}
                  disabled={!canEdit}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, py: 1 }}>
                      {selected.map(id => (
                        <Chip
                          key={id}
                          label={getLabelById(id)}
                          sx={{ borderRadius: '6px', bgcolor: 'background.paper', fontWeight: 600 }}
                        />
                      ))}
                    </Box>
                  )}
                  sx={{ fontSize: '1rem' }}
                >
                  {initialCausesList.map(cause => (
                    <MenuItem key={cause.id} value={cause.id} sx={{ py: 2, fontSize: '1rem' }}>
                      {getLabel(cause)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </Grid>

        {/* Root Causes */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Box
            sx={{
              p: 6,
              borderRadius: '16px',
              bgcolor: 'primary.lighter',
              border: '1px solid',
              borderColor: 'primary.main',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography
              variant='h6'
              color='primary.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                mb: 5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              <i className='ri-focus-3-line' style={{ fontSize: 24 }} />
              {shared.MainCauses || 'Main Root Causes'}
            </Typography>

            {causesLoading ? (
              <Skeleton variant='rectangular' height={70} sx={{ borderRadius: 1 }} />
            ) : (
              <FormControl fullWidth variant='filled' sx={{ '& .MuiInputBase-root': { minHeight: 70 } }}>
                <InputLabel id='main-causes-label' sx={{ fontSize: '1rem' }}>
                  {shared.MainCauses || 'Root Causes'}
                </InputLabel>
                <Select
                  labelId='main-causes-label'
                  multiple
                  value={selectedCauses}
                  onChange={e => setSelectedCauses(e.target.value as number[])}
                  label={shared.MainCauses || 'Root Causes'}
                  disabled={!canEdit}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, py: 1 }}>
                      {selected.map(id => (
                        <Chip
                          key={id}
                          label={getLabelById(id)}
                          color='primary'
                          sx={{ borderRadius: '6px', fontWeight: 600 }}
                        />
                      ))}
                    </Box>
                  )}
                  sx={{ fontSize: '1rem' }}
                >
                  {rootCausesList.map(cause => (
                    <MenuItem key={cause.id} value={cause.id} sx={{ py: 2, fontSize: '1rem' }}>
                      {getLabel(cause)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 8 }} />

      <Snackbar
        open={showSnackbar}
        autoHideDuration={6000}
        onClose={() => setShowSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setShowSnackbar(false)} severity='success' variant='filled' sx={{ width: '100%' }}>
          {shared.CausesUpdateSuccess || 'Causes updated successfully'}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default CausesSection
