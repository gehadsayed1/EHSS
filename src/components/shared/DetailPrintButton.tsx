'use client'

import { Button, CircularProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface DetailPrintButtonProps {
  onClick: () => void
  loading?: boolean
  disabled?: boolean
  label?: string
  permission?: AppPermission
}

export default function DetailPrintButton({
  onClick,
  loading = false,
  disabled = false,
  label,
  permission
}: DetailPrintButtonProps) {
  const { hasPermission } = useAppPermission()
  const dictionary = useDictionary()
  const defaultLabel = dictionary?.shared?.Print ?? 'Print'
  const loadingLabel = dictionary?.shared?.GeneratingPDF ?? 'Generating PDF...'

  if (permission && !hasPermission(permission)) return null

  return (
    <Button
      onClick={onClick}
      variant='contained'
      color='secondary'
      disabled={disabled || loading}
      startIcon={
        loading ? (
          <CircularProgress size={16} sx={{ color: 'inherit' }} />
        ) : (
          <i className='ri-printer-line' />
        )
      }
      sx={{ borderRadius: 1, fontWeight: 600, textTransform: 'none' }}
    >
      {loading ? loadingLabel : (label || defaultLabel)}
    </Button>
  )
}
