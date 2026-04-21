'use client'

import { useState } from 'react'
import { Button, CircularProgress, Tooltip } from '@mui/material'
import { useSession } from 'next-auth/react'
import { verifyControlAction } from '@/server/actions/controlActions'

// 0 = Not Verified, 1 = In Progress, 2 = Verified
const NEXT_STATUS: Record<number, { status: number; labelEn: string; labelAr: string; color: 'warning' | 'success' }> =
  {
    0: { status: 1, labelEn: 'Start Verification', labelAr: 'بدء التحقق', color: 'warning' },
    1: { status: 2, labelEn: 'Mark as Verified', labelAr: 'تم التحقق', color: 'success' }
  }

type Props = {
  controlId: string
  currentStatus: number
  onSuccess: (controlId: string, newStatus: number) => void
  onError?: (msg: string) => void
}

const VerifyControlButton = ({ controlId, currentStatus, onSuccess, onError }: Props) => {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)

  const next = NEXT_STATUS[currentStatus]

  // Already verified — show disabled badge
  if (!next) {
    return (
      <Button
        size='small'
        variant='contained'
        color='success'
        disabled
        startIcon={<i className='ri-checkbox-circle-line' style={{ fontSize: 13 }} />}
        sx={{ textTransform: 'none', fontSize: '0.72rem', fontWeight: 600, width: 110, height: 32, px: 0 }}
      >
        Verified / محقق
      </Button>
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
      onError?.('Failed to update verification status.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Tooltip title={`${next.labelEn} / ${next.labelAr}`}>
      <span>
        <Button
          size='small'
          variant='outlined'
          color={next.color}
          onClick={handleClick}
          disabled={loading}
          startIcon={
            loading ? (
              <CircularProgress size={11} color='inherit' />
            ) : (
              <i className={next.status === 1 ? 'ri-time-line' : 'ri-checkbox-circle-line'} style={{ fontSize: 13 }} />
            )
          }
          sx={{ textTransform: 'none', fontSize: '0.72rem', fontWeight: 600, width: 110, height: 32, px: 0 }}
        >
          {next.labelEn}
        </Button>
      </span>
    </Tooltip>
  )
}

export default VerifyControlButton
