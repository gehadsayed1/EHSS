'use client'

import { Box, Typography, Paper, Chip } from '@mui/material'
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
  controlTypeOptions,
  cardSx,
  hdr
}: Props) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Paper elevation={0} sx={cardSx}>
      <Box sx={hdr('primary.lighter')}>
        <Typography variant='subtitle2' fontWeight={700} color='primary.dark'>
          <i className='ri-information-line' style={{ marginRight: 8 }} />
          {f.reviewGeneralInfo}
        </Typography>
      </Box>
      <Box sx={{ p: 2.5, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        {[
          { label: f.taskNameEnLabel, value: taskName || '—' },
          { label: f.taskNameArLabel, value: taskNameAr || '—' },
          { label: f.departmentLabel, value: selectedDept?.name || '—' },
          { label: f.locationLabel, value: selectedSite?.name || '—' },
          { label: f.expiryDateLabel, value: expiryDate || f.noExpiry }
        ].map(item => (
          <Box key={item.label}>
            <Typography variant='caption' color='text.secondary' display='block'>
              {item.label}
            </Typography>
            <Typography variant='body2' fontWeight={600}>
              {item.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Paper>

    {steps.map((step, si) => (
      <Paper key={step._key} elevation={0} sx={cardSx}>
        <Box sx={hdr('grey.100')}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: '50%',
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
              .replace('{hazards}', String(step.hazards.length))
              .replace('{controls}', String(step.hazards.reduce((a, h) => a + h.controls.length, 0)))}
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
                    .replace('{n}', String(hi + 1))
                    .replace('{desc}', hazard.description || hazard.hazardType || '—')}
                </Typography>
                {hazard.controls.map((ctrl, ci) => (
                  <Box
                    key={ctrl._key}
                    sx={{ mt: 0.5, pl: 1.5, borderLeft: '2px solid', borderLeftColor: 'success.light' }}
                  >
                    <Typography variant='caption' color='success.dark' fontWeight={600}>
                      {f.controlReviewLabel.replace('{n}', String(ci + 1))} (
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
