'use client'

import { Box, Typography, TextField, Paper, Autocomplete } from '@mui/material'
import type { Site } from '@/services/sitesService'
import type { RiskDict } from '@/hooks/useRiskTranslations'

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
  cardSx: object
  hdr: (bg: string) => object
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
  onExpiry,
  cardSx,
  hdr
}: Props) => (
  <Paper sx={cardSx} elevation={0}>
    <Box sx={hdr('primary.lighter')}>
      <Typography variant='subtitle1' fontWeight={700} color='primary.dark'>
        <i className='ri-information-line' style={{ marginRight: 8 }} />
        {f.generalInfo}
      </Typography>
    </Box>
    <Box sx={{ p: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
      <TextField
        label={f.taskNameEn}
        size='small'
        required
        value={taskName}
        onChange={e => onTaskName(e.target.value)}
        error={!taskName.trim() && !!error}
      />
      <TextField
        label={f.taskNameAr}
        size='small'
        value={taskNameAr}
        onChange={e => onTaskNameAr(e.target.value)}
        inputProps={{ dir: 'rtl' }}
      />

      <Autocomplete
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
              <Typography variant='body2'>{d.name}</Typography>
            </Box>
          )
        }}
        renderInput={p => <TextField {...p} label={f.department} size='small' placeholder={f.searchDepartment} />}
      />

      <Autocomplete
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
              <Typography variant='body2'>{s.name}</Typography>
              {s.nameAr && (
                <Typography variant='caption' color='text.secondary' display='block'>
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
        renderInput={p => <TextField {...p} label={f.location} size='small' placeholder={f.searchLocation} />}
      />

      <TextField
        label={f.expiryDate}
        size='small'
        type='date'
        value={expiryDate}
        onChange={e => onExpiry(e.target.value)}
        InputLabelProps={{ shrink: true }}
      />
    </Box>
  </Paper>
)

export default JSAFormGeneralInfo
