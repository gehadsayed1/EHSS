import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { RiskType } from '../types'

type RiskTypeSelectorProps = {
  selectedRiskType: RiskType | null
  onRiskTypeSelect: (type: RiskType) => void
}

const riskTypes: {
  type: RiskType
  icon: string
  color: 'warning' | 'primary'
  gradient: string
  featureKeys: [string, string, string, string]
}[] = [
  {
    type: 'chemical',
    icon: 'ri-flask-line',
    color: 'warning',
    gradient: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
    featureKeys: ['chemicalFeature1', 'chemicalFeature2', 'chemicalFeature3', 'chemicalFeature4']
  },
  {
    type: 'other',
    icon: 'ri-shield-check-line',
    color: 'primary',
    gradient: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
    featureKeys: ['otherFeature1', 'otherFeature2', 'otherFeature3', 'otherFeature4']
  }
]

const RiskTypeSelector = ({ selectedRiskType, onRiskTypeSelect }: RiskTypeSelectorProps) => {
  const t = useRiskTranslations()

  return (
    <Box sx={{ py: 2 }}>
      {/* Section heading */}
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
          <i className='ri-list-check-3' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {t?.form?.type?.selectTitle ?? 'Select Risk Type'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 420, mx: 'auto' }}>
          {t?.form?.type?.selectHint ?? 'Choose the category that best describes the risk you want to register.'}
        </Typography>
      </Box>

      <Grid container spacing={2} justifyContent='center' alignItems='stretch'>
        {riskTypes.map(({ type, icon, color, gradient, featureKeys }) => {
          const isSelected = selectedRiskType === type
          const label = type === 'chemical' ? t?.form?.type?.chemical : t?.form?.type?.other
          const desc = type === 'chemical' ? t?.form?.type?.chemicalDesc : t?.form?.type?.otherDesc
          const features = featureKeys.map(k => t?.form?.type?.[k] ?? k)

          return (
            <Grid size={{ xs: 12, sm: 6 }} key={type} sx={{ display: 'flex' }}>
              <Box
                onClick={() => onRiskTypeSelect(type)}
                sx={{
                  cursor: 'pointer',
                  position: 'relative',
                  borderRadius: '14px',
                  border: '2px solid',
                  borderColor: isSelected ? `${color}.main` : 'divider',
                  bgcolor: 'background.paper',
                  p: 2,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  transition: 'all 0.25s ease',
                  overflow: 'hidden',
                  '&:hover': {
                    borderColor: `${color}.main`,
                    transform: 'translateY(-2px)',
                    boxShadow: theme =>
                      theme.palette.mode === 'dark'
                        ? `0 8px 24px rgba(var(--mui-palette-${color}-mainChannel) / 0.3)`
                        : `0 8px 24px rgba(var(--mui-palette-${color}-mainChannel) / 0.2)`
                  },
                  ...(isSelected && {
                    boxShadow: theme =>
                      theme.palette.mode === 'dark'
                        ? `0 8px 28px rgba(var(--mui-palette-${color}-mainChannel) / 0.4)`
                        : `0 8px 28px rgba(var(--mui-palette-${color}-mainChannel) / 0.25)`,
                    bgcolor: theme =>
                      theme.palette.mode === 'dark'
                        ? `rgba(var(--mui-palette-${color}-mainChannel) / 0.08)`
                        : `rgba(var(--mui-palette-${color}-mainChannel) / 0.04)`
                  })
                }}
              >
                {/* Selected checkmark — square badge */}
                {isSelected && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 12,
                      insetInlineEnd: 12,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: gradient,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 2px 8px rgba(var(--mui-palette-${color}-mainChannel) / 0.5)`
                    }}
                  >
                    <i className='ri-check-line' style={{ fontSize: 14, color: 'white' }} />
                  </Box>
                )}

                {/* Icon — centered */}
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '14px',
                    background: isSelected ? gradient : `rgba(var(--mui-palette-${color}-mainChannel) / 0.1)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 2.5,
                    mx: 'auto',
                    transition: 'all 0.25s ease',
                    boxShadow: isSelected ? `0 4px 14px rgba(var(--mui-palette-${color}-mainChannel) / 0.4)` : 'none'
                  }}
                >
                  <i
                    className={icon}
                    style={{
                      fontSize: 28,
                      color: isSelected ? 'white' : `var(--mui-palette-${color}-main)`
                    }}
                  />
                </Box>

                <Typography variant='h6' fontWeight={700} sx={{ mb: 0.75, textAlign: 'center' }}>
                  {label}
                </Typography>
                <Typography variant='body1' color='text.secondary' sx={{ mb: 2, lineHeight: 1.6, textAlign: 'center' }}>
                  {desc}
                </Typography>

                {/* Feature chips — centered */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center' }}>
                  {features.map(f => (
                    <Chip
                      key={f}
                      label={f}
                      size='small'
                      variant={isSelected ? 'filled' : 'outlined'}
                      color={isSelected ? color : 'default'}
                      sx={{
                        fontSize: '0.78rem',
                        height: 26,
                        fontWeight: 500,
                        borderRadius: '4px',
                        opacity: isSelected ? 1 : 0.7
                      }}
                    />
                  ))}
                </Box>
              </Box>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export default RiskTypeSelector
