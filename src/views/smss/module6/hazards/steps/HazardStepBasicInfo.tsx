'use client'

import { useEffect, useState } from 'react'
import {
  Box,
  TextField,
  Typography,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Grid,
  InputAdornment
} from '@mui/material'
import { getSites } from '@/services/sitesService'
import type { Site } from '@/services/sitesService'
import type { HazardFormState } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
}

const HAZARD_TYPES = [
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

const SectionCard = ({
  icon,
  title,
  color,
  children
}: {
  icon: string
  title: string
  color: string
  children: React.ReactNode
}) => (
  <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        bgcolor: `${color}.lighter`,
        borderRadius: '8px 8px 0 0',
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }}
    >
      <i className={icon} style={{ fontSize: 16, color: `var(--mui-palette-${color}-main)` }} />
      <Typography variant='subtitle2' fontWeight={700} color={`${color}.dark`}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Paper>
)

const HazardStepBasicInfo = ({ form, patch }: Props) => {
  const t = useRiskTranslations()
  const f = t?.hazard?.form?.fields
  const s = t?.hazard?.form?.sections
  const src = t?.hazard?.form?.sourceOptions
  const st = t?.hazard?.form?.statusOptions

  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    getSites()
      .then(data => setSites(data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const selectedSite = sites.find(s => s.id === form.locationId) ?? null

  const SOURCE_OPTIONS = [
    { value: 'Incident', label: src?.incident ?? 'Incident' },
    { value: 'Observation', label: src?.observation ?? 'Observation' },
    { value: 'Inspection', label: src?.inspection ?? 'Inspection' },
    { value: 'Audit', label: src?.audit ?? 'Audit' },
    { value: 'Near Miss', label: src?.nearMiss ?? 'Near Miss' }
  ]

  const STATUS_OPTIONS = [
    { value: 0, label: st?.open ?? 'Open' },
    { value: 1, label: st?.inProgress ?? 'In Progress' },
    { value: 2, label: st?.monitored ?? 'Monitored' },
    { value: 3, label: st?.closed ?? 'Closed' }
  ]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Hazard Identity */}
      <SectionCard icon='ri-alert-line' title={s?.hazardIdentity ?? 'Hazard Identity'} color='warning'>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              freeSolo
              options={HAZARD_TYPES}
              value={form.hazardType}
              onInputChange={(_, v) => patch({ hazardType: v })}
              onChange={(_, v) => patch({ hazardType: v ?? '' })}
              renderInput={p => (
                <TextField
                  {...p}
                  label={f?.hazardTypeEn ?? 'Hazard Type (EN)'}
                  size='small'
                  required
                  placeholder={f?.hazardTypePlaceholder ?? 'e.g. Chemical, Fire, Physical…'}
                  InputProps={{
                    ...p.InputProps,
                    startAdornment: (
                      <InputAdornment position='start'>
                        <i className='ri-alert-line' style={{ fontSize: 15, opacity: 0.45 }} />
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.hazardTypeAr ?? 'Hazard Type (AR)'}
              size='small'
              fullWidth
              value={form.hazardTypeAr}
              onChange={e => patch({ hazardTypeAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              placeholder='نوع الخطر'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.descriptionEn ?? 'Description (EN)'}
              size='small'
              fullWidth
              required
              multiline
              minRows={3}
              value={form.description}
              onChange={e => patch({ description: e.target.value })}
              placeholder={f?.descriptionEnPlaceholder ?? 'Describe the hazard in detail…'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.descriptionAr ?? 'Description (AR)'}
              size='small'
              fullWidth
              multiline
              minRows={3}
              value={form.descriptionAr}
              onChange={e => patch({ descriptionAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              placeholder='وصف الخطر بالتفصيل…'
            />
          </Grid>
        </Grid>
      </SectionCard>

      {/* Task & Consequence */}
      <SectionCard icon='ri-tools-line' title={s?.taskConsequence ?? 'Task & Potential Consequence'} color='error'>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.taskProcessEn ?? 'Task or Process (EN)'}
              size='small'
              fullWidth
              value={form.taskOrProcess}
              onChange={e => patch({ taskOrProcess: e.target.value })}
              placeholder={f?.taskProcessEnPlaceholder ?? 'e.g. Maintenance, Chemical handling…'}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-tools-line' style={{ fontSize: 14, opacity: 0.45 }} />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.taskProcessAr ?? 'Task or Process (AR)'}
              size='small'
              fullWidth
              value={form.taskOrProcessAr}
              onChange={e => patch({ taskOrProcessAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              placeholder='المهمة أو العملية'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.potentialConsequenceEn ?? 'Potential Consequence (EN)'}
              size='small'
              fullWidth
              multiline
              minRows={2}
              value={form.potentialConsequence}
              onChange={e => patch({ potentialConsequence: e.target.value })}
              placeholder={f?.potentialConsequenceEnPlaceholder ?? 'e.g. Chemical burns, respiratory issues…'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={f?.potentialConsequenceAr ?? 'Potential Consequence (AR)'}
              size='small'
              fullWidth
              multiline
              minRows={2}
              value={form.potentialConsequenceAr}
              onChange={e => patch({ potentialConsequenceAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              placeholder='العواقب المحتملة'
            />
          </Grid>
        </Grid>
      </SectionCard>

      {/* Location & Classification */}
      <SectionCard
        icon='ri-map-pin-2-line'
        title={s?.locationClassification ?? 'Location & Classification'}
        color='primary'
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Autocomplete
              options={sites}
              loading={loading}
              getOptionLabel={s => s.name}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedSite}
              onChange={(_, v) => patch({ locationId: v?.id ?? null })}
              renderOption={(props, s) => {
                const { key, ...r } = props
                return (
                  <Box key={key} component='li' {...r}>
                    <Typography variant='body2'>{s.name}</Typography>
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
                  size='small'
                  placeholder={f?.locationPlaceholder ?? 'Select location'}
                  InputProps={{
                    ...p.InputProps,
                    startAdornment: (
                      <InputAdornment position='start'>
                        <i className='ri-map-pin-line' style={{ fontSize: 14, opacity: 0.45 }} />
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl size='small' fullWidth>
              <InputLabel>{f?.source ?? 'Source'}</InputLabel>
              <Select
                label={f?.source ?? 'Source'}
                value={form.source}
                onChange={e => patch({ source: e.target.value })}
              >
                <MenuItem value=''>{f?.sourceNone ?? 'None'}</MenuItem>
                {SOURCE_OPTIONS.map(o => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 3 }}>
            <FormControl size='small' fullWidth>
              <InputLabel>{f?.status ?? 'Status'}</InputLabel>
              <Select
                label={f?.status ?? 'Status'}
                value={form.status}
                onChange={e => patch({ status: Number(e.target.value) })}
              >
                {STATUS_OPTIONS.map(o => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </SectionCard>
    </Box>
  )
}

export default HazardStepBasicInfo
