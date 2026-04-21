'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import type { FormStep } from '../JSAForm'
import type { Site } from '@/services/sitesService'
import type { RiskDict } from '@/hooks/useRiskTranslations'

type ControlTypeOption = { value: number; label: string }

type Props = {
  f: RiskDict['jsa']['form']
  taskName: string
  taskNameAr: string
  selectedDept: { id: string; name: string } | null
  selectedSite: Site | null
  expiryDate: string
  steps: FormStep[]
  controlTypeOptions: ControlTypeOption[]
  cardSx: object
  hdr: (bg: string) => object
}

const JSAFormReview = ({
  f,
  taskName,
  taskNameAr,
  selectedDept,
  selectedSite,
  expiryDate,
  steps,
  controlTypeOptions
}: Props) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
          bgcolor: 'success.lighter',
          mb: 2
        }}
      >
        <i className='ri-checkbox-circle-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
      </Box>
      <Typography variant='h5' fontWeight={700} gutterBottom>
        {f.reviewGeneralInfo ?? 'Review'}
      </Typography>
      <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
        {f.reviewDesc ?? 'Review all information before submitting'}
      </Typography>
    </Box>

    {/* General info card */}
    <Paper
      elevation={0}
      sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          bgcolor: 'primary.lighter',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}
      >
        <i className='ri-information-line' style={{ color: 'var(--mui-palette-primary-dark)' }} />
        <Typography variant='subtitle2' fontWeight={700} color='primary.dark'>
          {f.reviewGeneralInfo}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5 }}>
        <Grid container spacing={2}>
          {[
            { label: f.taskNameEnLabel, value: taskName || '—' },
            { label: f.taskNameArLabel, value: taskNameAr || '—' },
            { label: f.departmentLabel, value: selectedDept?.name || '—' },
            { label: f.locationLabel, value: selectedSite?.name || '—' },
            { label: f.expiryDateLabel, value: expiryDate || f.noExpiry }
          ].map(item => (
            <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
              <Typography variant='caption' color='text.secondary' display='block'>
                {item.label}
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {item.value}
              </Typography>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Paper>

    {/* Steps */}
    {steps.map((step, si) => (
      <Paper
        key={step._key}
        elevation={0}
        sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            bgcolor: 'action.hover',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: '8px',
                bgcolor: 'primary.main',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                fontWeight: 700
              }}
            >
              {si + 1}
            </Box>
            <Typography variant='body2' fontWeight={600}>
              {step.description}
            </Typography>
          </Box>
          <Chip
            label={f.hazardControlSummary
              ?.replace('{hazards}', String(step.hazards.length))
              ?.replace('{controls}', String(step.hazards.reduce((a, h) => a + h.controls.length, 0)))}
            size='small'
            variant='outlined'
          />
        </Box>
        {step.hazards.length > 0 && (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {step.hazards.map((hazard, hi) => (
              <Box key={hazard._key} sx={{ pl: 1.5, borderLeft: '3px solid', borderLeftColor: 'error.light' }}>
                <Typography variant='caption' fontWeight={700} color='error.dark'>
                  {f.hazardReviewLabel
                    ?.replace('{n}', String(hi + 1))
                    ?.replace('{desc}', hazard.description || hazard.hazardType || '—')}
                </Typography>
                {hazard.controls.map((ctrl, ci) => (
                  <Box
                    key={ctrl._key}
                    sx={{ mt: 0.5, pl: 1.5, borderLeft: '2px solid', borderLeftColor: 'success.light' }}
                  >
                    <Typography variant='caption' color='success.dark' fontWeight={600}>
                      {f.controlReviewLabel?.replace('{n}', String(ci + 1))} (
                      {controlTypeOptions.find(o => o.value === ctrl.controlType)?.label}):
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {' '}
                      {ctrl.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    ))}
  </Box>
)

export default JSAFormReview
