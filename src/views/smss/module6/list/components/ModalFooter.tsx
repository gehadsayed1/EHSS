// React Imports
import { useDictionary } from '@/contexts/DictionaryContext'

// MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

// Type Imports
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
  const dictionary = useDictionary()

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
        sx={{
          borderRadius: 2,
          px: 4,
          py: 1.5,
          fontWeight: 600,
          textTransform: 'none'
        }}
      >
        {currentStep === 0 ? (dictionary['shared']?.Cancel || 'Cancel') : (dictionary['shared']?.Back || 'Back')}
      </Button>
      
      <Box sx={{ display: 'flex', gap: 2 }}>
        {currentStep < steps.length - 1 ? (
          <Button
            variant='contained'
            disabled={!isStepValid() || loading}
            onClick={onNext}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
            }}
          >
            {dictionary['shared']?.next || 'Next'}
          </Button>
        ) : (
          <Button
            type='submit'
            variant='contained'
            disabled={loading || !isStepValid()}
            onClick={onSubmit}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
            }}
          >
            {loading 
              ? dictionary['shared']?.Saving || 'Saving...' 
              : isEdit 
                ? dictionary['shared']?.Update || 'Update' 
                : dictionary['shared']?.Add || 'Add'
            } {dictionary['shared']?.Risk || 'Risk'}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default ModalFooter
