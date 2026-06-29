'use client'

import type { ReactNode } from 'react'

import { useRouter } from 'next/navigation'

import { Box, Chip, Typography, IconButton } from '@mui/material'

import type { ThemeColor } from '@/@core/types'

import DirectionalIcon from '@/components/DirectionalIcon'

export type StatusBadge = {
  label: string
  color?: ThemeColor
  icon?: string
}

export type DetailPageHeaderProps = {
  title: ReactNode
  status?: StatusBadge | StatusBadge[]
  subtitle?: ReactNode
  icon?: ReactNode
  breadcrumbs?: ReactNode
  actions?: ReactNode
  backHref?: string
  onBack?: () => void
  hideBack?: boolean
}

const DetailPageHeader = ({
  title,
  status,
  subtitle,
  icon,
  breadcrumbs,
  actions,
  backHref,
  onBack,
  hideBack = false
}: DetailPageHeaderProps) => {
  const router = useRouter()

  const handleBack = () => {
    if (onBack) {
      onBack()

      return
    }

    if (backHref) {
      router.push(backHref)

      return
    }

    window.history.back()
  }

  const renderStatus = (s: StatusBadge | StatusBadge[] | undefined) => {
    if (!s) return null

    const badges = Array.isArray(s) ? s : [s]

    return badges.map((badge, i) => (
      <Chip
        key={i}
        label={badge.label}
        color={badge.color ?? 'primary'}
        size='small'
        icon={badge.icon ? <i className={badge.icon} /> : undefined}
        sx={{ fontWeight: 600, textTransform: 'capitalize' }}
      />
    ))
  }

  return (
    <Box>
      {breadcrumbs && <Box sx={{ mb: 2 }}>{breadcrumbs}</Box>}

      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {!hideBack && (
            <IconButton
              onClick={handleBack}
              sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
            >
              <DirectionalIcon ltrIconClass='ri-arrow-left-line' rtlIconClass='ri-arrow-right-line' />
            </IconButton>
          )}

          {icon && (
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: '16px',
                background:
                  'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
              }}
            >
              {icon}
            </Box>
          )}

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              {typeof title === 'string' ? (
                <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
                  {title}
                </Typography>
              ) : (
                title
              )}
              {renderStatus(status)}
            </Box>
            {subtitle && (
              <Box
                sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', fontSize: '0.875rem' }}
              >
                {subtitle}
              </Box>
            )}
          </Box>
        </Box>

        {actions && <Box sx={{ display: 'flex', gap: 2 }}>{actions}</Box>}
      </Box>
    </Box>
  )
}

export default DetailPageHeader
