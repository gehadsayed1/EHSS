'use client'

import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Autocomplete from '@mui/material/Autocomplete'

import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { BaseRiskData } from '../types'

type Props = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  sites?: Site[]
  activities?: Activity[]
}

// ── Reusable section header ──────────────────────────────────────────────────
const SectionHeader = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// ── Main component ────────────────────────────────────────────────────────────
const LocationInfoForm = ({ formData, onInputChange, sites = [], activities = [] }: Props) => {
  const t = useRiskTranslations()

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

  return (
    <Box sx={{ py: 1 }}>
      {/* ── Page heading — matches RiskTypeSelector width ── */}
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: 'success.lighter',
            mb: 2
          }}
        >
          <i className='ri-map-pin-2-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {t?.form?.locationInfo?.sectionLocationTitle ?? 'Location & Exposure'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {t?.form?.locationInfo?.sectionLocationSubtitle ??
            'Where does this risk occur and what activity is involved?'}
        </Typography>
      </Box>

      {/* ── Location & Activity fields ── */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Autocomplete
            fullWidth
            options={sites}
            getOptionLabel={s => `${s.name} (${s.nameAr})`}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            renderOption={(props, s) => {
              const { key, ...rest } = props

              
return (
                <Box key={key} component='li' {...rest}>
                  <Box>
                    <Typography variant='body1' fontWeight={500}>
                      {s.name}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {s.nameAr}
                    </Typography>
                    <Typography variant='caption' color='text.disabled'>
                      {s.location} · {s.address}
                    </Typography>
                  </Box>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                label={t?.overview?.location ?? 'Location'}
                placeholder={t?.form?.basicInfo?.searchSite ?? 'Search site...'}
                sx={fieldSx}
              />
            )}
            value={sites.find(s => s.id === formData.locationId) || null}
            onChange={(_, v) => onInputChange('locationId')({ target: { value: v?.id || '', name: 'locationId' } })}
            filterOptions={(opts, { inputValue }) => {
              const q = inputValue.toLowerCase()

              
return opts.filter(
                s =>
                  s.name.toLowerCase().includes(q) ||
                  s.nameAr.toLowerCase().includes(q) ||
                  s.location.toLowerCase().includes(q)
              )
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Autocomplete
            fullWidth
            options={activities}
            getOptionLabel={a => `${a.name} — ${a.nameAr}`}
            isOptionEqualToValue={(o, v) => String(o.id) === String(v.id)}
            renderOption={(props, a) => {
              const { key, ...rest } = props

              
return (
                <Box key={key} component='li' {...rest}>
                  <Box>
                    <Typography variant='body1' fontWeight={500}>
                      {a.name}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {a.nameAr}
                    </Typography>
                  </Box>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                label={t?.overview?.activity ?? 'Activity'}
                placeholder={t?.form?.basicInfo?.selectActivity ?? 'Select activity...'}
                sx={fieldSx}
              />
            )}
            value={activities.find(a => String(a.id) === String(formData.activityId)) || null}
            onChange={(_, v) =>
              onInputChange('activityId')({ target: { value: v ? String(v.id) : '', name: 'activityId' } })
            }
          />
        </Grid>
      </Grid>

      {/* ── Exposure Mechanism ── */}
      <SectionHeader
        icon='ri-lungs-line'
        color='error'
        title={t?.form?.locationInfo?.sectionExposureTitle ?? 'Exposure Mechanism'}
        subtitle={
          t?.form?.locationInfo?.sectionExposureSubtitle ??
          'Describe how people or the environment are exposed to this risk.'
        }
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            label={t?.form?.locationInfo?.exposureMechanismEn ?? 'Exposure Mechanism (English)'}
            multiline
            rows={3}
            value={formData.exposureMechanism || ''}
            onChange={e => onInputChange('exposureMechanism')(e)}
            sx={fieldSx}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            label={t?.form?.locationInfo?.exposureMechanismAr ?? 'Exposure Mechanism (Arabic)'}
            multiline
            rows={3}
            value={formData.exposureMechanismAr || ''}
            onChange={e => onInputChange('exposureMechanismAr')(e)}
            sx={fieldSx}
          />
        </Grid>
      </Grid>
    </Box>
  )
}

export default LocationInfoForm
