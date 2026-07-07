'use client'

import { useEffect, useState, useCallback } from 'react'
import { Box, Typography, Button } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { hideEvacuationOverlay } from '@/modules/notifications/utils/evacuationOverlayState'
import type { EvacuationOverlayDetail } from '@/modules/notifications/utils/evacuationOverlayState'

const AUTO_DISMISS_MS = 30_000

export default function EvacuationOverlay() {
  const [overlay, setOverlay] = useState<EvacuationOverlayDetail>({ visible: false })
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<EvacuationOverlayDetail>).detail
      setOverlay(detail)
      setPulse(detail.visible)
    }
    window.addEventListener('evacuation-overlay', handler)
    return () => window.removeEventListener('evacuation-overlay', handler)
  }, [])

  // Pulse animation interval
  useEffect(() => {
    if (!overlay.visible) return
    const interval = setInterval(() => setPulse(p => !p), 800)
    return () => clearInterval(interval)
  }, [overlay.visible])

  // Auto-dismiss
  useEffect(() => {
    if (!overlay.visible) return
    const timer = setTimeout(() => {
      setOverlay({ visible: false })
    }, AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [overlay.visible])

  const handleDismiss = useCallback(() => {
    setOverlay({ visible: false })
    hideEvacuationOverlay()
  }, [])

  if (!overlay.visible) return null

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: alpha('#d32f2f', 0.92),
        transition: 'background-color 0.8s ease',
        userSelect: 'none'
      }}
    >
      {/* Strobing border glow */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          width: 200,
          height: 200,
          border: '4px solid white',
          boxShadow: pulse
            ? '0 0 80px 40px rgba(255,255,255,0.6), inset 0 0 80px 40px rgba(255,255,255,0.2)'
            : '0 0 20px 5px rgba(255,255,255,0.3), inset 0 0 20px 5px rgba(255,255,255,0.1)',
          transition: 'box-shadow 0.4s ease',
          mb: 4
        }}
      >
        <i
          className='ri-alarm-warning-fill'
          style={{ fontSize: 100, color: 'white' }}
        />
      </Box>

      <Typography variant='h2' fontWeight={900} color='white' textAlign='center' sx={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}>
        {overlay.title || '⚠ EMERGENCY EVACUATION'}
      </Typography>

      {overlay.message && (
        <Typography variant='h5' color='white' mt={2} textAlign='center' maxWidth='80%' sx={{ opacity: 0.9 }}>
          {overlay.message}
        </Typography>
      )}

      <Button
        variant='outlined'
        size='large'
        onClick={handleDismiss}
        sx={{
          mt: 6,
          color: 'white',
          borderColor: 'rgba(255,255,255,0.6)',
          borderRadius: '12px',
          px: 4,
          py: 1,
          fontSize: '1rem',
          fontWeight: 600,
          '&:hover': {
            borderColor: 'white',
            bgcolor: 'rgba(255,255,255,0.1)'
          }
        }}
      >
        Dismiss
      </Button>
    </Box>
  )
}
