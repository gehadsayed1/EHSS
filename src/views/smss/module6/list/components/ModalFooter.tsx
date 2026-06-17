import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { StepNavigationProps } from '../types'

const ModalFooter = ({
  currentStep,
  steps,
  isStepValid,
  loading,
  onBack,
  onNext,
  onClose,
  onSubmit,
  isEdit
}: StepNavigationProps) => {
  const t = useRiskTranslations()
  const theme = useTheme()
  const isRtl = theme.direction === 'rtl'
  const isLastStep = currentStep === steps.length - 1

  // Arrow icons flip based on text direction
  const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'
  const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: 3,
        py: 1.5,
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: theme =>
          theme.palette.mode === 'dark'
            ? 'rgba(var(--mui-palette-background-defaultChannel) / 0.6)'
            : 'background.default'
      }}
    >
      {/* Left: back / cancel + step dots */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Button
          variant='outlined'
          color='secondary'
          onClick={currentStep === 0 ? onClose : onBack}
          disabled={loading}
          startIcon={
            currentStep === 0 ? (
              <i className='ri-close-line' style={{ fontSize: 16 }} />
            ) : (
              <i className={backArrow} style={{ fontSize: 16 }} />
            )
          }
          sx={{
            borderRadius: '6px',
            px: 3,
            py: 1,
            fontWeight: 600,
            textTransform: 'none',
            borderColor: 'divider',
            color: 'text.secondary',
            '&:hover': { borderColor: 'text.secondary', bgcolor: 'action.hover' }
          }}
        >
          {currentStep === 0 ? t?.common?.cancel : t?.common?.back}
        </Button>

        {/* Step dots */}
        {!isEdit && steps.length > 1 && (
          <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
            {steps.map((_, i) => (
              <Box
                key={i}
                sx={{
                  width: i === currentStep ? 20 : 8,
                  height: 6,
                  borderRadius: '14px',
                  bgcolor: i === currentStep ? 'primary.main' : i < currentStep ? 'primary.light' : 'divider',
                  transition: 'all 0.3s ease',
                  opacity: i < currentStep ? 0.6 : 1
                }}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* Right: next / submit */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {!isLastStep && (
          <Typography variant='caption' color='text.disabled' sx={{ display: { xs: 'none', sm: 'block' } }}>
            {currentStep + 1} / {steps.length}
          </Typography>
        )}

        {!isLastStep ? (
          <Button
            variant='contained'
            disabled={!isStepValid() || loading}
            onClick={onNext}
            endIcon={<i className={nextArrow} style={{ fontSize: 16 }} />}
            sx={{
              borderRadius: '6px',
              px: 4,
              py: 1,
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.45)',
                transform: 'translateY(-1px)'
              },
              transition: 'all 0.2s'
            }}
          >
            {t?.common?.next}
          </Button>
        ) : (
          <Button
            type='submit'
            variant='contained'
            disabled={loading || !isStepValid()}
            onClick={onSubmit}
            startIcon={
              loading ? (
                <CircularProgress size={16} color='inherit' />
              ) : (
                <i className={isEdit ? 'ri-save-line' : 'ri-shield-check-line'} style={{ fontSize: 16 }} />
              )
            }
            sx={{
              borderRadius: '6px',
              px: 4,
              py: 1,
              fontWeight: 700,
              textTransform: 'none',
              background: isEdit
                ? 'linear-gradient(135deg, var(--mui-palette-warning-main), var(--mui-palette-warning-dark))'
                : 'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
              boxShadow: isEdit
                ? '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.4)'
                : '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
              '&:hover': {
                boxShadow: isEdit
                  ? '0 6px 16px rgba(var(--mui-palette-warning-mainChannel) / 0.5)'
                  : '0 6px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.5)',
                transform: 'translateY(-1px)'
              },
              '&:disabled': {
                background: 'var(--mui-palette-action-disabledBackground)',
                boxShadow: 'none'
              },
              transition: 'all 0.2s'
            }}
          >
            {loading ? t?.common?.saving : isEdit ? t?.common?.update : t?.common?.add}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default ModalFooter
