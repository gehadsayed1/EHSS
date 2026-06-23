'use client'

import { useEffect } from 'react'

import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

export default function NotificationsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[NotificationsPage] Error:', error)
  }, [error])

  return (
    <Box className='flex flex-col items-center justify-center min-h-[400px] gap-4 p-6'>
      <i className='ri-notification-off-line' style={{ fontSize: 48, opacity: 0.4 }} />
      <Typography variant='h6' color='text.secondary'>
        Something went wrong
      </Typography>
      <Typography variant='body2' color='text.disabled' className='text-center max-w-sm'>
        We could not load your notifications. Please try again.
      </Typography>
      <Button variant='outlined' onClick={reset} className='mt-2'>
        Try Again
      </Button>
    </Box>
  )
}
