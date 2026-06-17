'use client'

import type { ReactNode } from 'react'

import { Box, Typography, Button, CircularProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface StandardFormProps {
  title: string
  icon?: string
  image?: string
  loading?: boolean
  onCancel?: () => void
  onSubmit: (e?: any) => void
  children: ReactNode
  submitLabel?: string
  cancelLabel?: string
  submitPermission?: AppPermission
}

const submitBtn = (loading: boolean, submitLabel: string | undefined, shared: Record<string, string>) => (
  <Button
    variant='contained'
    type='submit'
    disabled={loading}
    sx={{
      px: 10,
      py: 2.5,
      borderRadius: '8px',
      fontWeight: 700,
      textTransform: 'none',
      boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
      '&:hover': {
        boxShadow: '0 6px 20px rgba(var(--mui-palette-primary-mainChannel) / 0.6)'
      }
    }}
  >
    {loading ? <CircularProgress size={24} color='inherit' /> : submitLabel || shared.save || 'Save'}
  </Button>
)

const StandardForm = ({
  title,
  icon,
  image,
  loading,
  onCancel,
  onSubmit,
  children,
  submitLabel,
  cancelLabel,
  submitPermission
}: StandardFormProps) => {
  const dictionary = useDictionary()
  const shared = (dictionary as any)?.shared || {}

  return (
    <form noValidate autoComplete='off' onSubmit={onSubmit}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          mb: 8,
          animation: 'fadeInDown 0.6s ease-out',
          '@keyframes fadeInDown': {
            from: { opacity: 0, transform: 'translateY(-20px)' },
            to: { opacity: 1, transform: 'translateY(0)' }
          }
        }}
      >
        {image && (
          <Box
            component='img'
            src={image}
            alt={title}
            sx={{
              width: 120,
              height: 120,
              objectFit: 'contain',
              filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.15))',
              mb: 3,
              animation: 'float 3s ease-in-out infinite',
              '@keyframes float': {
                '0%, 100%': { transform: 'translateY(0)' },
                '50%': { transform: 'translateY(-10px)' }
              }
            }}
          />
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
          {icon && <i className={icon} style={{ fontSize: 32, color: 'var(--mui-palette-primary-main)' }} />}
          <Typography
            variant='h4'
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              textAlign: 'center',
              fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' }
            }}
          >
            {title}
          </Typography>
        </Box>
        <Box sx={{ width: 80, height: 4, bgcolor: 'primary.main', mt: 1.5, borderRadius: 2, opacity: 0.4 }} />
      </Box>

      {/* Body */}
      <Box 
        sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, 
          gap: 5,
          '& > .full-width': {
            gridColumn: { md: 'span 2' }
          }
        }}
      >
        {children}
      </Box>

      {/* Footer */}
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mt: 10,
          pt: 5,
          borderTop: '1px dashed',
          borderColor: 'divider'
        }}
      >
        <Button 
          variant='outlined' 
          color='secondary' 
          onClick={onCancel} 
          sx={{ 
            px: 8, 
            py: 2.5,
            borderRadius: '8px',
            fontWeight: 600,
            textTransform: 'none'
          }}
        >
          {cancelLabel || shared.Cancel || 'Cancel'}
        </Button>
        {submitPermission ? (
          <PermissionGate permission={submitPermission}>{submitBtn(!!loading, submitLabel, shared)}</PermissionGate>
        ) : (
          submitBtn(!!loading, submitLabel, shared)
        )}
      </Box>
    </form>
  )
}

export default StandardForm
