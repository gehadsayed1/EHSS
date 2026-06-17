'use client'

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

const STATUS_META: Record<string, { icon: string; color: string; descKey: string }> = {
  '0': { icon: 'ri-checkbox-blank-circle-line', color: 'success', descKey: 'statusOpenDesc' },
  '1': { icon: 'ri-loader-4-line', color: 'info', descKey: 'statusInProgressDesc' },
  '2': { icon: 'ri-eye-line', color: 'warning', descKey: 'statusMonitoredDesc' },
  '3': { icon: 'ri-lock-line', color: 'error', descKey: 'statusClosedDesc' }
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

const OtherRiskForm = ({ formData, onInputChange }: OtherRiskFormProps) => {
  const t = useRiskTranslations()
  const rs = t?.form?.riskStatusSection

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

  const statusOptions = [
    { value: String(RiskStatus.Open), label: t?.enums?.riskStatus?.['0'] ?? rs?.statusOpen ?? 'Open' },
    {
      value: String(RiskStatus.InProgress),
      label: t?.enums?.riskStatus?.['1'] ?? rs?.statusInProgress ?? 'In Progress'
    },
    { value: String(RiskStatus.Monitored), label: t?.enums?.riskStatus?.['2'] ?? rs?.statusMonitored ?? 'Monitored' },
    { value: String(RiskStatus.Closed), label: t?.enums?.riskStatus?.['3'] ?? rs?.statusClosed ?? 'Closed' }
  ]

  const selectedStatus =
    statusOptions.find(o => o.value === (formData.status !== undefined ? String(formData.status) : '')) ?? null

  return (
    <Grid container spacing={2}>
      {/* ── Page heading ── */}
      <Grid size={{ xs: 12 }}>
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
            <i className='ri-send-plane-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {t?.form?.steps?.statusSubmit ?? 'Status & Submit'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {t?.form?.riskStatusSection?.sectionSubtitle ??
              'Set the current status and implementation timeline for this risk'}
          </Typography>
        </Box>
      </Grid>

      {/* ── Risk Status section header ── */}
      <Grid size={{ xs: 12 }}>
        <SectionHeader
          icon='ri-bar-chart-grouped-line'
          color='primary'
          title={rs?.sectionTitle ?? 'Risk Status'}
          subtitle={rs?.sectionSubtitle ?? 'Set the current status and implementation timeline for this risk'}
        />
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

      {/* ── Status ── */}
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
            const meta = STATUS_META[option.value] ?? { icon: 'ri-circle-line', color: 'default', descKey: '' }

            
return (
              <Box key={key} component='li' {...rest}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '8px',
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: `${meta.color}.lighter`
                    }}
                  >
                    <i className={meta.icon} style={{ fontSize: 16, color: `var(--mui-palette-${meta.color}-main)` }} />
                  </Box>
                  <Box>
                    <Typography variant='body1' fontWeight={500}>
                      {option.label}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {rs?.[meta.descKey] ?? ''}
                    </Typography>
                  </Box>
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
