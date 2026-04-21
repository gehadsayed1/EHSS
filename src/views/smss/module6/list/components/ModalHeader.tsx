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
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        py: 2.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        background: theme =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(var(--mui-palette-primary-mainChannel) / 0.15) 0%, rgba(var(--mui-palette-background-paperChannel) / 1) 60%)'
            : 'linear-gradient(135deg, rgba(var(--mui-palette-primary-mainChannel) / 0.08) 0%, rgba(var(--mui-palette-background-paperChannel) / 1) 60%)',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          insetInlineStart: 0,
          top: 0,
          bottom: 0,
          width: 4,
          background: 'linear-gradient(180deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: 1 }}>
        {/* Icon badge — square */}
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
            flexShrink: 0
          }}
        >
          <i className={isEdit ? 'ri-edit-2-line' : 'ri-shield-check-line'} style={{ fontSize: 22, color: 'white' }} />
        </Box>

        <Box>
          <Typography
            variant='h5'
            sx={{
              fontWeight: 700,
              lineHeight: 1.2,
              background: theme =>
                theme.palette.mode === 'dark'
                  ? 'linear-gradient(90deg, var(--mui-palette-primary-light), var(--mui-palette-text-primary))'
                  : 'linear-gradient(90deg, var(--mui-palette-primary-dark), var(--mui-palette-text-primary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            {isEdit ? t?.form?.editTitle : t?.form?.addTitle}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.25 }}>
            {isEdit ? t?.form?.editDescription : t?.form?.addDescription}
          </Typography>
        </Box>
      </Box>

      <Tooltip title={t?.common?.close}>
        <IconButton
          size='small'
          onClick={onClose}
          sx={{
            color: 'text.secondary',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '14px',
            width: 32,
            height: 32,
            transition: 'all 0.2s',
            '&:hover': {
              color: 'error.main',
              borderColor: 'error.light',
              bgcolor: 'error.lighter',
              transform: 'rotate(90deg)'
            }
          }}
        >
          <i className='ri-close-line' style={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default ModalHeader
