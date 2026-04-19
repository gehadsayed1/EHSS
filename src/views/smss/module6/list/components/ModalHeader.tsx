import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type ModalHeaderProps = {
  isEdit: boolean
  onClose: () => void
}

const ModalHeader = ({ isEdit, onClose }: ModalHeaderProps) => {
  const t = useRiskTranslations()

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
          {isEdit ? t?.form?.editTitle : t?.form?.addTitle}
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {isEdit ? t?.form?.editDescription : t?.form?.addDescription}
        </Typography>
      </Box>
      <Tooltip title={t?.common?.close}>
        <IconButton
          size='small'
          onClick={onClose}
          sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main', bgcolor: 'primary.lighter' } }}
        >
          <i className='ri-close-line text-2xl' />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default ModalHeader
