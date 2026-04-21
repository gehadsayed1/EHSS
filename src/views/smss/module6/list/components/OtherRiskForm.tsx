import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Autocomplete from '@mui/material/Autocomplete'
import { RiskStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { OtherRiskData } from '../types'

type OtherRiskFormProps = {
  formData: Partial<OtherRiskData>
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  statuses: { status: string; statusName: string }[]
}

const STATUS_META: Record<string, { icon: string; color: string }> = {
  '0': { icon: 'ri-checkbox-blank-circle-line', color: 'success' },
  '1': { icon: 'ri-loader-4-line', color: 'info' },
  '2': { icon: 'ri-eye-line', color: 'warning' },
  '3': { icon: 'ri-lock-line', color: 'error' }
}

const OtherRiskForm = ({ formData, onInputChange }: OtherRiskFormProps) => {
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
    '& .MuiInputLabel-root': { fontSize: '1rem' },
    '& .MuiOutlinedInput-input': { fontSize: '1rem' }
  }

  const statusOptions = [
    { value: String(RiskStatus.Open), label: t?.enums?.riskStatus?.['0'] ?? 'Open' },
    { value: String(RiskStatus.InProgress), label: t?.enums?.riskStatus?.['1'] ?? 'In Progress' },
    { value: String(RiskStatus.Monitored), label: t?.enums?.riskStatus?.['2'] ?? 'Monitored' },
    { value: String(RiskStatus.Closed), label: t?.enums?.riskStatus?.['3'] ?? 'Closed' }
  ]

  const selectedStatus =
    statusOptions.find(o => o.value === (formData.status !== undefined ? String(formData.status) : '')) ?? null

  return (
    <Grid container spacing={3}>
      {/* ── Page heading ── */}
      <Grid size={{ xs: 12 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 64,
              height: 64,
              borderRadius: '14px',
              bgcolor: 'primary.lighter',
              mb: 2
            }}
          >
            <i className='ri-shield-check-line' style={{ fontSize: 34, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h4' fontWeight={700} gutterBottom>
            {t?.form?.type?.other ?? 'Risk Details'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {t?.form?.type?.otherDesc ?? 'Assess operational, safety, or environmental risks'}
          </Typography>
        </Box>
      </Grid>

      {/* ── Implementation Due Date ── */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          type='date'
          label={t?.form?.implementationDueDate ?? 'Implementation Due Date'}
          value={formData.implementationDueDate || ''}
          onChange={e => onInputChange('implementationDueDate')(e)}
          InputLabelProps={{ shrink: true }}
          sx={fieldSx}
        />
      </Grid>

      {/* ── Status — Autocomplete matching location/department style ── */}
      <Grid size={{ xs: 12, md: 6 }}>
        <Autocomplete
          fullWidth
          options={statusOptions}
          getOptionLabel={o => o.label}
          isOptionEqualToValue={(o, v) => o.value === v.value}
          value={selectedStatus}
          onChange={(_, newValue) =>
            onInputChange('status')({ target: { value: newValue?.value ?? '', name: 'status' } })
          }
          renderOption={(props, option) => {
            const { key, ...rest } = props
            const meta = STATUS_META[option.value] ?? { icon: 'ri-circle-line', color: 'default' }
            return (
              <Box key={key} component='li' {...rest}>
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
                    <i className={meta.icon} style={{ fontSize: 15, color: `var(--mui-palette-${meta.color}-main)` }} />
                  </Box>
                  <Typography variant='body1'>{option.label}</Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={params => <TextField {...params} label={t?.form?.status ?? 'Status'} sx={fieldSx} />}
        />
      </Grid>
    </Grid>
  )
}

export default OtherRiskForm
