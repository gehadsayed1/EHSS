'use client'

import { Box, Button } from '@mui/material'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import { PermitStatus } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'

interface WorkflowActionsProps {
  permit: ConfinedSpacePermitDetailType | null
  onAction: (action: string) => void
  isAdmin?: boolean
}

type ActionStyle = {
  variant: 'contained' | 'outlined'
  color:
    | 'warning'
    | 'success'
    | 'error'
    | 'primary'
    | 'inherit'
  icon: string
}

const ACTION_STYLES: Record<string, ActionStyle> = {
  signSafetySupervisor: { variant: 'contained', color: 'warning', icon: 'ri-verified-badge-line' },
  startWork: { variant: 'contained', color: 'success', icon: 'ri-play-circle-line' },
  completeWork: { variant: 'contained', color: 'primary', icon: 'ri-check-circle-line' },
  closePermit: { variant: 'contained', color: 'error', icon: 'ri-lock-line' },
  edit: { variant: 'outlined', color: 'inherit', icon: 'ri-pencil-line' },
  delete: { variant: 'outlined', color: 'error', icon: 'ri-delete-bin-line' },
}

const STATUS_ACTIONS: Record<number, string[]> = {
  [PermitStatus.Draft]: ['signSafetySupervisor'],
  [PermitStatus.PendingApproval]: [],
  [PermitStatus.RevisionRequired]: ['edit'],
  [PermitStatus.Approved]: ['startWork'],
  [PermitStatus.ReadyToStart]: ['startWork'],
  [PermitStatus.InProgress]: ['completeWork'],
  [PermitStatus.Completed]: ['closePermit'],
  [PermitStatus.Closed]: [],
}

const WorkflowActions = ({ permit, onAction }: WorkflowActionsProps) => {
  const t = useConfinedSpaceTranslations()

  if (!permit) return null

  const displayActions = STATUS_ACTIONS[permit.status] ?? []

  if (displayActions.length === 0) return null

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {displayActions.map(action => {
        const style = ACTION_STYLES[action]
        if (!style) return null

        const label =
          t?.workflow?.[action as keyof typeof t.workflow] ?? action

        return (
          <Button
            key={action}
            variant={style.variant}
            color={style.color}
            startIcon={<i className={style.icon} />}
            onClick={() => onAction(action)}
            sx={{
              textTransform: 'none',
              borderRadius: '10px',
              fontWeight: 600
            }}
          >
            {label}
          </Button>
        )
      })}
    </Box>
  )
}

export default WorkflowActions
