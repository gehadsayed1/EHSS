import { useState, useMemo } from 'react'
import { useParams } from 'next/navigation'

import { Typography, Box, Chip, Grid, FormControl, InputLabel, Select, MenuItem, Button, CircularProgress, Alert, Snackbar } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useUpdateIncident } from '@/hooks/useUpdateIncident'
import type { IncidentDetails, UpdateIncidentCausesPayload } from '@/types/incidents'

type Props = {
  incident: IncidentDetails
}

const CAUSES_OPTIONS = [
  { id: 9, labelEn: 'Inhalation or Absorption', labelAr: 'الاستنشاق أو الامتصاص' },
  { id: 14, labelEn: 'Unsafe Act', labelAr: 'تصرف غير آمن' },
  { id: 13, labelEn: 'Improper Equipment', labelAr: 'معدات غير صالحة' }
]

const INITIAL_CAUSES_OPTIONS = [
  { id: 8, labelEn: 'Failure to use PPE', labelAr: 'عدم استخدام معدات الحماية الشخصية' },
  { id: 11, labelEn: 'Improper Ventilation', labelAr: 'تهوية غير سليمة' }
]

const CausesSection = ({ incident }: Props) => {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const shared = (dictionary['shared'] as any) || {}

  const [selectedCauses, setSelectedCauses] = useState<number[]>(incident.causes || [])
  const [selectedInitialCauses, setSelectedInitialCauses] = useState<number[]>(incident.initialCauses || [])
  const [showSnackbar, setShowSnackbar] = useState(false)

  const { updateCauses, loading, success, error } = useUpdateIncident(incident.id, () => {
    setShowSnackbar(true)
  })

  const hasChanges = useMemo(() => {
    const sortedOriginalCauses = [...(incident.causes || [])].sort().join(',')
    const sortedSelectedCauses = [...selectedCauses].sort().join(',')
    
    const sortedOriginalInitial = [...(incident.initialCauses || [])].sort().join(',')
    const sortedSelectedInitial = [...selectedInitialCauses].sort().join(',')

    return sortedOriginalCauses !== sortedSelectedCauses || sortedOriginalInitial !== sortedSelectedInitial
  }, [incident.causes, incident.initialCauses, selectedCauses, selectedInitialCauses])

  const handleSave = async () => {
    const payload: UpdateIncidentCausesPayload = {
      incidentNumber: incident.incidentNumber,
      causes: selectedCauses,
      initialCauses: selectedInitialCauses
    }

    await updateCauses(payload)
  }

  const getLabel = (opt: { labelEn: string; labelAr: string }) => 
    locale === 'ar' ? opt.labelAr : opt.labelEn

  return (
    <Box>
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
          startIcon={loading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-save-line' />}
          onClick={handleSave}
          disabled={!hasChanges || loading}
        >
          {shared.Update || 'Save'}
        </Button>
      </Box>

      {error && (
        <Alert severity='error' sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={6}>
        {/* Initial Causes */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 5, borderRadius: '12px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Typography variant='subtitle2' color='warning.main' sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
              <i className='ri-list-check' style={{ fontSize: 20 }} />
              {shared.InitialCauses || 'Initial Contributing Factors'}
            </Typography>

            <FormControl fullWidth>
              <InputLabel id='initial-causes-label'>{shared.InitialCauses || 'Initial Causes'}</InputLabel>
              <Select
                labelId='initial-causes-label'
                multiple
                value={selectedInitialCauses}
                onChange={(e) => setSelectedInitialCauses(e.target.value as number[])}
                label={shared.InitialCauses || 'Initial Causes'}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selected.map((value) => {
                      const opt = INITIAL_CAUSES_OPTIONS.find(o => o.id === value)
                      return (
                        <Chip 
                          key={value} 
                          label={opt ? getLabel(opt) : value} 
                          size='small' 
                          sx={{ borderRadius: '4px', bgcolor: 'background.paper' }} 
                        />
                      )
                    })}
                  </Box>
                )}
              >
                {INITIAL_CAUSES_OPTIONS.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {getLabel(option)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid>

        {/* Root Causes */}
        <Grid item xs={12} md={6}>
          <Box sx={{ p: 5, borderRadius: '12px', bgcolor: 'primary.lighter', border: '1px solid', borderColor: 'primary.main', height: '100%' }}>
            <Typography variant='subtitle2' color='primary.main' sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
              <i className='ri-focus-3-line' style={{ fontSize: 20 }} />
              {shared.MainCauses || 'Main Root Causes'}
            </Typography>

            <FormControl fullWidth>
              <InputLabel id='main-causes-label'>{shared.MainCauses || 'Root Causes'}</InputLabel>
              <Select
                labelId='main-causes-label'
                multiple
                value={selectedCauses}
                onChange={(e) => setSelectedCauses(e.target.value as number[])}
                label={shared.MainCauses || 'Root Causes'}
                sx={{ 
                  bgcolor: 'background.paper',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' } 
                }}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selected.map((value) => {
                      const opt = CAUSES_OPTIONS.find(o => o.id === value)
                      return (
                        <Chip 
                          key={value} 
                          label={opt ? getLabel(opt) : value} 
                          color='primary' 
                          size='small' 
                          sx={{ borderRadius: '4px' }} 
                        />
                      )
                    })}
                  </Box>
                )}
              >
                {CAUSES_OPTIONS.map((option) => (
                  <MenuItem key={option.id} value={option.id}>
                    {getLabel(option)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid>
      </Grid>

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
