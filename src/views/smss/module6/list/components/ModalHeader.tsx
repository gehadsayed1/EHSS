import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type ModalHeaderProps = {
  isEdit: boolean
  onClose: () => void

  /** Override the title shown in the header (defaults to risk form titles) */
  title?: string

  /** Override the subtitle/description shown below the title */
  subtitle?: string

  /** Override the icon class (defaults to ri-edit-2-line / ri-file-warning-line) */
  icon?: string
}

const ModalHeader = ({ isEdit, onClose, title, subtitle, icon: iconOverride }: ModalHeaderProps) => {
  const t = useRiskTranslations()

  const color = isEdit ? 'warning' : 'primary'
  const icon = iconOverride ?? (isEdit ? 'ri-edit-2-line' : 'ri-file-warning-line')

  const resolvedTitle = title ?? (isEdit ? t?.form?.editTitle : t?.form?.addTitle)
  const resolvedSubtitle = subtitle ?? (isEdit ? t?.form?.editDescription : t?.form?.addDescription)

  return (
    <Box
      sx={{
        position: 'relative',

        // Full width — no overflow clipping so gradient reaches edge-to-edge
        width: '100%',
        flexShrink: 0,
        px: 3,
        py: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        background: theme =>
          theme.palette.mode === 'dark'
            ? `linear-gradient(135deg,
                rgba(var(--mui-palette-${color}-mainChannel) / 0.18) 0%,
                rgba(var(--mui-palette-background-paperChannel) / 1) 55%)`
            : `linear-gradient(135deg,
                rgba(var(--mui-palette-${color}-mainChannel) / 0.1) 0%,
                rgba(var(--mui-palette-background-paperChannel) / 1) 55%)`,

        // Left accent bar — clipped to header only via inset
        '&::before': {
          content: '""',
          position: 'absolute',
          insetInlineStart: 0,
          top: 0,
          bottom: 0,
          width: 5,
          background: `linear-gradient(180deg,
            var(--mui-palette-${color}-light),
            var(--mui-palette-${color}-dark))`
        },

        // Decorative radial glow — top-right, clipped via clipPath so it doesn't overflow
        '&::after': {
          content: '""',
          position: 'absolute',
          top: -50,
          insetInlineEnd: -50,
          width: 180,
          height: 180,
          borderRadius: '50%',
          background: `radial-gradient(circle,
            rgba(var(--mui-palette-${color}-mainChannel) / 0.14) 0%,
            transparent 70%)`,
          pointerEvents: 'none'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pl: 1 }}>
        {/* Left: icon + text */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          {/* Icon badge */}
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '14px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `linear-gradient(135deg,
                var(--mui-palette-${color}-light),
                var(--mui-palette-${color}-dark))`,
              boxShadow: `0 4px 14px rgba(var(--mui-palette-${color}-mainChannel) / 0.4)`
            }}
          >
            <i className={icon} style={{ fontSize: 22, color: 'white' }} />
          </Box>

          {/* Title block */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.4 }}>
              <Typography
                variant='h6'
                sx={{
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.3px',
                  background: theme =>
                    theme.palette.mode === 'dark'
                      ? `linear-gradient(90deg,
                          var(--mui-palette-${color}-light) 0%,
                          var(--mui-palette-text-primary) 60%)`
                      : `linear-gradient(90deg,
                          var(--mui-palette-${color}-dark) 0%,
                          var(--mui-palette-text-primary) 60%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}
              >
                {resolvedTitle}
              </Typography>
              <Chip
                label={isEdit ? (t?.common?.edit ?? 'Edit') : (t?.common?.add ?? 'New')}
                size='small'
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  bgcolor: `rgba(var(--mui-palette-${color}-mainChannel) / 0.12)`,
                  color: `${color}.dark`,
                  border: '1px solid',
                  borderColor: `rgba(var(--mui-palette-${color}-mainChannel) / 0.25)`,
                  '& .MuiChip-label': { px: 1 }
                }}
              />
            </Box>
            <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 400, lineHeight: 1.4 }}>
              {resolvedSubtitle}
            </Typography>
          </Box>
        </Box>

        {/* Close button */}
        <Tooltip title={t?.common?.close}>
          <IconButton
            size='small'
            onClick={onClose}
            sx={{
              color: 'text.secondary',
              border: '1.5px solid',
              borderColor: 'divider',
              borderRadius: '14px',
              width: 34,
              height: 34,
              flexShrink: 0,
              transition: 'all 0.2s ease',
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
    </Box>
  )
}

export default ModalHeader
