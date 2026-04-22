'use client'

import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Autocomplete from '@mui/material/Autocomplete'
import Grid from '@mui/material/Grid'
import type { Site } from '@/services/sitesService'
import type { HazardFormState } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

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

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
  sites?: Site[]
  showIdentityOnly?: boolean
  showTaskConsequenceOnly?: boolean
}

const HazardStepBasicInfo = ({
  form,
  patch,
  sites = [],
  showIdentityOnly = false,
  showTaskConsequenceOnly = false
}: Props) => {
  const t = useRiskTranslations()
  const f = t?.hazard?.form?.fields
  const s = t?.hazard?.form?.sections
  const src = t?.hazard?.form?.sourceOptions
  const st = t?.hazard?.form?.statusOptions

  // Use translated hazard type options from dictionary, fall back to English defaults
  const HAZARD_TYPES_TRANSLATED: string[] = t?.hazard?.form?.hazardTypeOptions ?? [
    'Physical',
    'Chemical',
    'Biological',
    'Ergonomic',
    'Psychosocial',
    'Electrical',
    'Mechanical',
    'Fire',
    'Slip/Trip',
    'Environmental',
    'Radiation',
    'Other'
  ]

  const selectedSite = sites.find(site => site.id === form.locationId) ?? null

  const SOURCE_OPTIONS = [
    { value: 'Incident', label: src?.incident ?? 'Incident' },
    { value: 'Observation', label: src?.observation ?? 'Observation' },
    { value: 'Inspection', label: src?.inspection ?? 'Inspection' },
    { value: 'Audit', label: src?.audit ?? 'Audit' },
    { value: 'Near Miss', label: src?.nearMiss ?? 'Near Miss' }
  ]

  const STATUS_META: Record<number, { icon: string; color: string }> = {
    0: { icon: 'ri-checkbox-blank-circle-line', color: 'success' },
    1: { icon: 'ri-loader-4-line', color: 'info' },
    2: { icon: 'ri-eye-line', color: 'warning' },
    3: { icon: 'ri-lock-line', color: 'error' }
  }

  const STATUS_OPTIONS = [
    { value: 0, label: st?.open ?? 'Open' },
    { value: 1, label: st?.inProgress ?? 'In Progress' },
    { value: 2, label: st?.monitored ?? 'Monitored' },
    { value: 3, label: st?.closed ?? 'Closed' }
  ]

  const selectedSource = SOURCE_OPTIONS.find(o => o.value === form.source) ?? null
  const selectedStatus = STATUS_OPTIONS.find(o => o.value === form.status) ?? STATUS_OPTIONS[0]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page heading */}
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: showTaskConsequenceOnly ? 'error.lighter' : 'warning.lighter',
            mb: 2
          }}
        >
          <i
            className={showTaskConsequenceOnly ? 'ri-tools-line' : 'ri-alert-line'}
            style={{
              fontSize: 26,
              color: showTaskConsequenceOnly ? 'var(--mui-palette-error-main)' : 'var(--mui-palette-warning-main)'
            }}
          />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {showTaskConsequenceOnly
            ? (s?.taskConsequence ?? 'Task & Potential Consequence')
            : (s?.hazardIdentity ?? 'Hazard Identity')}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {showTaskConsequenceOnly
            ? (s?.taskConsequenceSubtitle ?? 'Describe the task involved and potential consequences')
            : (s?.hazardIdentitySubtitle ?? t?.hazard?.modal?.newSubtitle ?? 'Identify and classify the hazard')}
        </Typography>
      </Box>

      {/* Hazard Identity — shown on step 0 */}
      {!showTaskConsequenceOnly && (
        <Box>
          <SectionHeader
            icon='ri-alert-line'
            color='warning'
            title={s?.hazardIdentity ?? 'Hazard Identity'}
            subtitle={
              f?.hazardTypeEn && f?.descriptionEn
                ? `${f.hazardTypeEn} & ${f.descriptionEn}`
                : (s?.hazardIdentitySubtitle ?? 'Type and description of the hazard')
            }
          />
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                freeSolo
                options={HAZARD_TYPES_TRANSLATED}
                value={form.hazardType}
                onInputChange={(_, v) => patch({ hazardType: v })}
                onChange={(_, v) => patch({ hazardType: v ?? '' })}
                renderOption={(props, o) => {
                  const { key, ...r } = props
                  return (
                    <Box key={key} component='li' {...r}>
                      <Typography variant='body1'>{o}</Typography>
                    </Box>
                  )
                }}
                renderInput={p => (
                  <TextField
                    {...p}
                    label={f?.hazardTypeEn ?? 'Hazard Type (EN)'}
                    required
                    placeholder={f?.hazardTypePlaceholder ?? 'e.g. Chemical, Fire, Physical…'}
                    sx={fieldSx}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={f?.hazardTypeAr ?? 'Hazard Type (AR)'}
                value={form.hazardTypeAr}
                onChange={e => patch({ hazardTypeAr: e.target.value })}
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    required
                    multiline
                    rows={2}
                    label={f?.descriptionEn ?? 'Description (EN)'}
                    value={form.description}
                    onChange={e => patch({ description: e.target.value })}
                    placeholder={f?.descriptionEnPlaceholder ?? 'Describe the hazard in detail…'}
                    sx={fieldSx}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label={f?.descriptionAr ?? 'Description (AR)'}
                    value={form.descriptionAr}
                    onChange={e => patch({ descriptionAr: e.target.value })}
                    inputProps={{ dir: 'rtl' }}
                    sx={fieldSx}
                  />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Task & Consequence — shown on step 1 */}
      {!showIdentityOnly && (
        <>
          <Box>
            <SectionHeader
              icon='ri-tools-line'
              color='error'
              title={s?.taskConsequence ?? 'Task & Potential Consequence'}
              subtitle={s?.taskConsequenceSubtitle ?? 'Describe the task involved and potential consequences'}
            />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      label={f?.taskProcessEn ?? 'Task or Process (EN)'}
                      value={form.taskOrProcess}
                      onChange={e => patch({ taskOrProcess: e.target.value })}
                      placeholder={f?.taskProcessEnPlaceholder ?? 'e.g. Maintenance, Chemical handling…'}
                      sx={fieldSx}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      label={f?.taskProcessAr ?? 'Task or Process (AR)'}
                      value={form.taskOrProcessAr}
                      onChange={e => patch({ taskOrProcessAr: e.target.value })}
                      inputProps={{ dir: 'rtl' }}
                      sx={fieldSx}
                    />
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <Box sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label={f?.potentialConsequenceEn ?? 'Potential Consequence (EN)'}
                      value={form.potentialConsequence}
                      onChange={e => patch({ potentialConsequence: e.target.value })}
                      placeholder={f?.potentialConsequenceEnPlaceholder ?? 'e.g. Chemical burns, respiratory issues…'}
                      sx={fieldSx}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      label={f?.potentialConsequenceAr ?? 'Potential Consequence (AR)'}
                      value={form.potentialConsequenceAr}
                      onChange={e => patch({ potentialConsequenceAr: e.target.value })}
                      inputProps={{ dir: 'rtl' }}
                      sx={fieldSx}
                    />
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Location & Classification */}
          <Box>
            <SectionHeader
              icon='ri-map-pin-2-line'
              color='primary'
              title={s?.locationClassification ?? 'Location & Classification'}
              subtitle={s?.locationClassificationSubtitle ?? 'Where the hazard occurs and how it is classified'}
            />
            <Grid container spacing={2}>
              {/* Location */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  options={sites}
                  getOptionLabel={s => s.name}
                  isOptionEqualToValue={(o, v) => o.id === v.id}
                  value={selectedSite}
                  onChange={(_, v) => patch({ locationId: v?.id ?? null })}
                  renderOption={(props, s) => {
                    const { key, ...r } = props
                    return (
                      <Box key={key} component='li' {...r}>
                        <Typography variant='body1'>{s.name}</Typography>
                        {s.location && (
                          <Typography variant='caption' color='text.disabled' display='block'>
                            {s.location}
                          </Typography>
                        )}
                      </Box>
                    )
                  }}
                  renderInput={p => (
                    <TextField
                      {...p}
                      label={f?.location ?? 'Location'}
                      placeholder={f?.locationPlaceholder ?? 'Select location'}
                      sx={fieldSx}
                    />
                  )}
                />
              </Grid>

              {/* Source — Autocomplete */}
              <Grid size={{ xs: 12, sm: 3 }}>
                <Autocomplete
                  options={SOURCE_OPTIONS}
                  getOptionLabel={o => o.label}
                  isOptionEqualToValue={(o, v) => o.value === v.value}
                  value={selectedSource}
                  onChange={(_, v) => patch({ source: v?.value ?? '' })}
                  renderOption={(props, o) => {
                    const { key, ...r } = props
                    return (
                      <Box key={key} component='li' {...r}>
                        <Typography variant='body1'>{o.label}</Typography>
                      </Box>
                    )
                  }}
                  renderInput={p => <TextField {...p} label={f?.source ?? 'Source'} sx={fieldSx} />}
                />
              </Grid>

              {/* Status — Autocomplete with icons */}
              <Grid size={{ xs: 12, sm: 3 }}>
                <Autocomplete
                  options={STATUS_OPTIONS}
                  getOptionLabel={o => o.label}
                  isOptionEqualToValue={(o, v) => o.value === v.value}
                  value={selectedStatus}
                  onChange={(_, v) => v && patch({ status: v.value })}
                  disableClearable
                  renderOption={(props, o) => {
                    const { key, ...r } = props
                    const meta = STATUS_META[o.value] ?? { icon: 'ri-circle-line', color: 'default' }
                    return (
                      <Box key={key} component='li' {...r}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '8px',
                              flexShrink: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: `${meta.color}.lighter`
                            }}
                          >
                            <i
                              className={meta.icon}
                              style={{ fontSize: 14, color: `var(--mui-palette-${meta.color}-main)` }}
                            />
                          </Box>
                          <Typography variant='body1'>{o.label}</Typography>
                        </Box>
                      </Box>
                    )
                  }}
                  renderInput={p => <TextField {...p} label={f?.status ?? 'Status'} sx={fieldSx} />}
                />
              </Grid>
            </Grid>
          </Box>
        </>
      )}
    </Box>
  )
}

export default HazardStepBasicInfo
