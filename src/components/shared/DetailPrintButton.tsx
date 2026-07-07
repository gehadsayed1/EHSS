'use client'

import { Button, CircularProgress } from '@mui/material'

interface DetailPrintButtonProps {
  onClick: () => void
  loading?: boolean
  disabled?: boolean
  label?: string
}

export default function DetailPrintButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'Print'
}: DetailPrintButtonProps) {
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
      {loading ? 'Generating PDF...' : label}
    </Button>
  )
}
