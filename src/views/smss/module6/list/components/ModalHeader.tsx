// React Imports
import { useDictionary } from '@/contexts/DictionaryContext'

// MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

type ModalHeaderProps = {
  isEdit: boolean
  onClose: () => void
}

const ModalHeader = ({ isEdit, onClose }: ModalHeaderProps) => {
  const dictionary = useDictionary()

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default'
      }}
    >
      <Box>
        <Typography variant='h5' sx={{ fontWeight: 700, mb: 0.5 }}>
          {isEdit ? dictionary['shared']?.EditRisk || 'Edit Risk' : dictionary['shared']?.AddNewRisk || 'Add New Risk'}
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {isEdit 
            ? dictionary['shared']?.EditDescription || 'Update risk information'
            : dictionary['shared']?.AddDescription || 'Create a new risk assessment'
          }
        </Typography>
      </Box>
      <Tooltip title={(dictionary['shared'] as any)?.Close || 'Close'}>
        <IconButton
          size='small'
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              color: 'primary.main',
              bgcolor: 'primary.lighter'
            }
          }}
        >
          <i className='ri-close-line text-2xl' />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default ModalHeader
