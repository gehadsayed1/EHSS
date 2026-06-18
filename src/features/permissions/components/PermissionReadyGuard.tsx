'use client'

import { useEffect, useState, type ReactNode } from 'react'

import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

import { useAppPermission } from '@/hooks/usePermissions'

interface PermissionReadyGuardProps {
  children: ReactNode
}

export function PermissionReadyGuard({ children }: PermissionReadyGuardProps) {
  const { isReady } = useAppPermission()
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
  }, [])

  if (!hydrated || !isReady) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          width: '100%'
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return <>{children}</>
}
