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
  Divider
} from '@mui/material'
import Grid from '@mui/material/Grid'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useUpdateIncident } from '@/hooks/useUpdateIncident'
import { useIncidentCauses } from '@/hooks/useIncidentCauses'
import type { IncidentDetails, RootCauseAnalysis } from '@/types/incidents'
import IncidentCrudSection from '@/components/ssmsComponents/IncidentCrudSection'
import {
  getInvestigationRootCauses,
  addInvestigationRootCause,
  deleteInvestigationRootCause
} from '@/services/incident'
import UserPicker from '@/components/ssmsComponents/UserPicker'

type Props = {
  incident: IncidentDetails
}

const CausesSection = ({ incident }: Props) => {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const shared = (dictionary['shared'] as any) || {}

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

  const { updateCauses, loading: saving, error } = useUpdateIncident(incident.id, () => {
    setShowSnackbar(true)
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

  const getLabelById = (id: number) => {
    const found = causes.find(c => c.id === id)

    return found ? getLabel(found) : String(id)
  }

  const rcaColumns = [
    {
      header: 'Root Cause / السبب الجذري',
      render: (item: RootCauseAnalysis) => (
        <Typography variant='body2' fontWeight={600}>
          {locale === 'ar' ? item.rootCauseAr || item.rootCause : item.rootCause}
        </Typography>
      )
    },
    {
      header: 'Actual Causer / المتسبب',
      render: (item: RootCauseAnalysis) => (locale === 'ar' ? item.actualCauserAr || item.actualCauser : item.actualCauser)
    },
    {
      header: 'Requirement / المتطلبات',
      render: (item: RootCauseAnalysis) =>
        locale === 'ar' ? item.preventionRequirementAr || item.preventionRequirement : item.preventionRequirement
    }
  ]

  const rcaFields = [
    { name: 'rootCause', label: 'Root Cause (EN)', type: 'text', gridCols: 2 },
    { name: 'rootCauseAr', label: 'السبب الجذري (AR)', type: 'text', gridCols: 2 },
    { name: 'actualCauser', label: 'Actual Causer (EN)', type: 'text' },
    { name: 'actualCauserAr', label: 'المتسبب الفعلي (AR)', type: 'text' },
    {
      name: 'category',
      label: 'Category / الفئة',
      type: 'select',
      options: [
        { value: 1, label: 'Unsafe Act' },
        { value: 2, label: 'Unsafe Condition' },
        { value: 3, label: 'Management System Failure' }
      ]
    },
    {
      name: 'responsiblePartyId',
      label: 'Responsible Party / المسؤول',
      type: 'custom',
      render: (field: any, control: any, errors: any) => (
        <UserPicker
          label='Responsible Party / المسؤول'
          value={field.value}
          onChange={name => field.onChange(name)}
          error={!!errors.responsiblePartyId}
          helperText={errors.responsiblePartyId?.message}
        />
      )
    },
    { name: 'preventionRequirement', label: 'Prevention Requirement (EN)', type: 'textarea', gridCols: 2 },
    { name: 'preventionRequirementAr', label: 'متطلبات الوقاية (AR)', type: 'textarea', gridCols: 2 }
  ]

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

        <Button
          variant='contained'
          startIcon={saving ? <CircularProgress size={18} color='inherit' /> : <i className='ri-save-line' />}
          onClick={handleSave}
          disabled={!hasChanges || saving || causesLoading}
        >
          {shared.Update || 'Save'}
        </Button>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={6} sx={{ mb: 10 }}>
        {/* Initial Causes */}
        <Grid item xs={12} md={6} {...({} as any)}>
          <Box
            sx={{
              p: 5,
              borderRadius: '12px',
              bgcolor: 'action.hover',
              border: '1px solid',
              borderColor: 'divider',
              height: '100%'
            }}
          >
            <Typography
              variant='subtitle2'
              color='warning.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                mb: 4,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              <i className='ri-list-check' style={{ fontSize: 20 }} />
              {shared.InitialCauses || 'Initial Contributing Factors'}
            </Typography>

            {causesLoading ? (
              <Skeleton variant='rectangular' height={56} sx={{ borderRadius: 1 }} />
            ) : (
              <FormControl fullWidth variant='filled'>
                <InputLabel id='initial-causes-label'>{shared.InitialCauses || 'Initial Causes'}</InputLabel>
                <Select
                  labelId='initial-causes-label'
                  multiple
                  value={selectedInitialCauses}
                  onChange={e => setSelectedInitialCauses(e.target.value as number[])}
                  label={shared.InitialCauses || 'Initial Causes'}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {selected.map(id => (
                        <Chip
                          key={id}
                          label={getLabelById(id)}
                          size='small'
                          sx={{ borderRadius: '4px', bgcolor: 'background.paper' }}
                        />
                      ))}
                    </Box>
                  )}
                >
                  {causes.map(cause => (
                    <MenuItem key={cause.id} value={cause.id}>
                      {getLabel(cause)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>
        </Grid>

        {/* Root Causes */}
        <Grid item xs={12} md={6} {...({} as any)}>
          <Box
            sx={{
              p: 5,
              borderRadius: '12px',
              bgcolor: 'primary.lighter',
              border: '1px solid',
              borderColor: 'primary.main',
              height: '100%'
            }}
          >
            <Typography
              variant='subtitle2'
              color='primary.main'
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                mb: 4,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              <i className='ri-focus-3-line' style={{ fontSize: 20 }} />
              {shared.MainCauses || 'Main Root Causes'}
            </Typography>

            {causesLoading ? (
              <Skeleton variant='rectangular' height={56} sx={{ borderRadius: 1 }} />
            ) : (
              <FormControl fullWidth variant='filled'>
                <InputLabel id='main-causes-label'>{shared.MainCauses || 'Root Causes'}</InputLabel>
                <Select
                  labelId='main-causes-label'
                  multiple
                  value={selectedCauses}
                  onChange={e => setSelectedCauses(e.target.value as number[])}
                  label={shared.MainCauses || 'Root Causes'}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {selected.map(id => (
                        <Chip key={id} label={getLabelById(id)} color='primary' size='small' sx={{ borderRadius: '4px' }} />
                      ))}
                    </Box>
                  )}
                >
                  {causes.map(cause => (
                    <MenuItem key={cause.id} value={cause.id}>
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

      {/* Detailed RCA Section */}
      {taskId ? (
        <IncidentCrudSection<RootCauseAnalysis & { id: string }, RootCauseAnalysis>
          incidentId={taskId}
          title='Detailed Investigation Analysis / تحليل التحقيق المفصل'
          icon='ri-search-eye-line'
          iconBgColor='primary.lighter'
          iconColor='primary.main'
          addLabel='Add Analysis / إضافة تحليل'
          entityLabel='RCA Entry'
          columns={rcaColumns as any}
          formSchema={{} as any} // Should define a schema for RCA
          defaultFormValues={
            {
              rootCause: '',
              rootCauseAr: '',
              actualCauser: '',
              actualCauserAr: '',
              category: 1,
              preventionRequirement: '',
              preventionRequirementAr: '',
              responsiblePartyId: ''
            } as any
          }
          fields={rcaFields as any}
          useData={getInvestigationRootCauses as any}
          createService={addInvestigationRootCause as any}
          updateService={async () => {}} // Not implemented in swagger yet
          deleteService={deleteInvestigationRootCause}
          getItemName={item => item.rootCause}
          mapItemToFormValues={item => item}
        />
      ) : (
        <Alert severity='info'>{shared.NoInvestigationsFound || 'No investigations found for this incident.'}</Alert>
      )}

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
