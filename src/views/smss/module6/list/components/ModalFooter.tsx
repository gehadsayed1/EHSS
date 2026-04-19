import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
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

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default'
      }}
    >
      <Button
        variant='outlined'
        color='secondary'
        onClick={currentStep === 0 ? onClose : onBack}
        disabled={loading}
        sx={{ borderRadius: 2, px: 4, py: 1.5, fontWeight: 600, textTransform: 'none' }}
      >
        {currentStep === 0 ? t?.common?.cancel : t?.common?.back}
      </Button>

      <Box sx={{ display: 'flex', gap: 2 }}>
        {currentStep < steps.length - 1 ? (
          <Button
            variant='contained'
            disabled={!isStepValid() || loading}
            onClick={onNext}
            sx={{ borderRadius: 2, px: 4, py: 1.5, fontWeight: 600, textTransform: 'none' }}
          >
            {t?.common?.next}
          </Button>
        ) : (
          <Button
            type='submit'
            variant='contained'
            disabled={loading || !isStepValid()}
            onClick={onSubmit}
            sx={{ borderRadius: 2, px: 4, py: 1.5, fontWeight: 600, textTransform: 'none' }}
          >
            {loading ? t?.common?.saving : isEdit ? t?.common?.update : t?.common?.add}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default ModalFooter
