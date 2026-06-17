'use client'

import { useState } from 'react'

import { Button, CircularProgress, Tooltip } from '@mui/material'

import { useSession } from 'next-auth/react'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { verifyControlAction } from '@/server/actions/controlActions'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// 0 = Not Verified, 1 = In Progress, 2 = Verified
const NEXT_STATUS: Record<number, { status: number; color: 'warning' | 'success' }> = {
  0: { status: 1, color: 'warning' },
  1: { status: 2, color: 'success' }
}

type Props = {
  controlId: string
  currentStatus: number

  /** Whether a verificationMethod has been set on this control */
  hasMethod?: boolean
  onSuccess: (controlId: string, newStatus: number) => void
  onError?: (msg: string) => void
}

const VerifyControlButton = ({ controlId, currentStatus, hasMethod = true, onSuccess, onError }: Props) => {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const t = useRiskTranslations()
  const vt = t?.controls?.verification ?? {}

  const next = NEXT_STATUS[currentStatus]

  // Already verified — show disabled success badge
  if (!next) {
    return (
      <Button
        size='small'
        variant='contained'
        color='success'
        disabled
        startIcon={<i className='ri-checkbox-circle-line' style={{ fontSize: 13 }} />}
        sx={{ textTransform: 'none', fontSize: '0.72rem', fontWeight: 600, minWidth: 110, height: 32, px: 1.5 }}
      >
        {vt?.verified ?? 'Verified'}
      </Button>
    )
  }

  // Status 0 but no method — show disabled button with tooltip
  if (currentStatus === 0 && !hasMethod) {
    return (
      <Tooltip title={vt?.noMethod ?? 'Add a verification method first'} arrow>
        <span>
          <Button
            size='small'
            variant='outlined'
            color='error'
            disabled
            startIcon={<i className='ri-close-circle-line' style={{ fontSize: 13 }} />}
            sx={{
              textTransform: 'none',
              fontSize: '0.72rem',
              fontWeight: 600,
              minWidth: 110,
              height: 32,
              px: 1.5,
              opacity: 0.5
            }}
          >
            {vt?.notVerified ?? 'Not Verified'}
          </Button>
        </span>
      </Tooltip>
    )
  }

  const handleClick = async () => {
    if (!session?.user?.id) {
      onError?.('No active session. Please log in again.')
      
return
    }

    setLoading(true)

    try {
      const result = await verifyControlAction(controlId, next.status, session.user.id)

      if (!result.success) throw new Error(result.error ?? 'Failed to verify control')
      onSuccess(controlId, next.status)
    } catch {
      onError?.(vt?.updateFailed ?? 'Failed to update verification status.')
    } finally {
      setLoading(false)
    }
  }

  // Determine label and icon based on transition
  const label =
    currentStatus === 0 ? (vt?.startVerification ?? 'Start Verification') : (vt?.markVerified ?? 'Mark as Verified')

  const icon = currentStatus === 0 ? 'ri-time-line' : 'ri-checkbox-circle-line'

  return (
    <PermissionGate permission={PERMISSIONS.CONTROLS.VERIFY}>
      <Tooltip title={label} arrow>
        <span>
          <Button
            size='small'
            variant='outlined'
            color={next.color}
            onClick={handleClick}
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={11} color='inherit' /> : <i className={icon} style={{ fontSize: 13 }} />
            }
            sx={{
              textTransform: 'none',
              fontSize: '0.72rem',
              fontWeight: 600,
              minWidth: 110,
              height: 32,
              px: 1.5
            }}
          >
            {label}
          </Button>
        </span>
      </Tooltip>
    </PermissionGate>
  )
}

export default VerifyControlButton
