'use client'

import type { ReactNode } from 'react'

import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

import { useAppPermission } from '@/hooks/usePermissions'

interface PermissionReadyGuardProps {
  children: ReactNode
}

export function PermissionReadyGuard({ children }: PermissionReadyGuardProps) {
  const { isReady } = useAppPermission()

  if (!isReady) {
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
