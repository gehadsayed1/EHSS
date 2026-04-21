'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Autocomplete from '@mui/material/Autocomplete'
import type { Site } from '@/services/sitesService'
import type { RiskDict } from '@/hooks/useRiskTranslations'

// ── Shared field style ────────────────────────────────────────────────────────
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

// ── Section header ────────────────────────────────────────────────────────────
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
  f: RiskDict['jsa']['form']
  taskName: string
  taskNameAr: string
  expiryDate: string
  departments: { id: string; name: string }[]
  sites: Site[]
  selectedDept: { id: string; name: string } | null
  selectedSite: Site | null
  loadingLookups: boolean
  error: string | null
  onTaskName: (v: string) => void
  onTaskNameAr: (v: string) => void
  onDept: (v: { id: string; name: string } | null) => void
  onSite: (v: Site | null) => void
  onExpiry: (v: string) => void
}

const JSAFormGeneralInfo = ({
  f,
  taskName,
  taskNameAr,
  expiryDate,
  departments,
  sites,
  selectedDept,
  selectedSite,
  loadingLookups,
  error,
  onTaskName,
  onTaskNameAr,
  onDept,
  onSite,
  onExpiry
}: Props) => (
  <Box>
    {/* Page heading */}
    <Box sx={{ textAlign: 'center', mb: 2 }}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 52,
          height: 52,
          borderRadius: '14px',
          bgcolor: 'primary.lighter',
          mb: 2
        }}
      >
        <i className='ri-information-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
      </Box>
      <Typography variant='h5' fontWeight={700} gutterBottom>
        {f.generalInfo ?? 'General Information'}
      </Typography>
      <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
        {f.generalInfoDesc ?? 'Task name, location, department and expiry date'}
      </Typography>
    </Box>

    <SectionHeader
      icon='ri-file-text-line'
      color='primary'
      title={f.generalInfo ?? 'General Information'}
      subtitle={f.generalInfoDesc ?? 'Task name, location, department and expiry date'}
    />

    <Grid container spacing={2}>
      {/* Task Name EN */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={f.taskNameEn ?? 'Task Name (English)'}
          required
          value={taskName}
          onChange={e => onTaskName(e.target.value)}
          error={!taskName.trim() && !!error}
          sx={fieldSx}
        />
      </Grid>

      {/* Task Name AR */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={f.taskNameAr ?? 'Task Name (Arabic)'}
          value={taskNameAr}
          onChange={e => onTaskNameAr(e.target.value)}
          inputProps={{ dir: 'rtl' }}
          sx={fieldSx}
        />
      </Grid>

      {/* Department */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={departments}
          loading={loadingLookups}
          getOptionLabel={d => d.name ?? ''}
          isOptionEqualToValue={(o, v) => o.id === v.id}
          value={selectedDept}
          onChange={(_, v) => onDept(v)}
          renderOption={(props, d) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body1'>{d.name}</Typography>
              </Box>
            )
          }}
          renderInput={p => (
            <TextField {...p} label={f.department ?? 'Department'} placeholder={f.searchDepartment} sx={fieldSx} />
          )}
        />
      </Grid>

      {/* Location */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={sites}
          loading={loadingLookups}
          getOptionLabel={s => s.name ?? ''}
          isOptionEqualToValue={(o, v) => o.id === v.id}
          value={selectedSite}
          onChange={(_, v) => onSite(v)}
          renderOption={(props, s) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body1'>{s.name}</Typography>
                {s.nameAr && (
                  <Typography variant='body2' color='text.secondary'>
                    {s.nameAr}
                  </Typography>
                )}
                {s.location && (
                  <Typography variant='caption' color='text.disabled' display='block'>
                    {s.location}
                  </Typography>
                )}
              </Box>
            )
          }}
          renderInput={p => (
            <TextField {...p} label={f.location ?? 'Location'} placeholder={f.searchLocation} sx={fieldSx} />
          )}
        />
      </Grid>

      {/* Expiry Date */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={f.expiryDate ?? 'Expiry Date'}
          type='date'
          value={expiryDate}
          onChange={e => onExpiry(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={fieldSx}
        />
      </Grid>
    </Grid>
  </Box>
)

export default JSAFormGeneralInfo
