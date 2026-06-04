'use client'

import { Box, Button, Tooltip } from '@mui/material'
import { useSession } from 'next-auth/react'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import {
  getAvailableActions,
  getActionConfig,
  getGuardDisabledReason
} from '../workflow/confinedSpaceStateMachine'
import type { GuardReasonKey, WorkflowAction } from '../workflow/confinedSpaceStateMachine'
import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'

interface WorkflowActionsProps {
  permit: ConfinedSpacePermitDetailType | null
  onAction: (action: WorkflowAction) => void
}

const WorkflowActions = ({ permit, onAction }: WorkflowActionsProps) => {
  const t = useConfinedSpaceTranslations()
  const { data: session } = useSession()
  const user = session?.user as { roles?: string[] } | undefined
  const isAdmin = user?.roles?.includes('Admin') ?? false

  if (!permit) return null

  let actions = getAvailableActions(permit.status, isAdmin)

  // In InProgress state, show only startWork or completeWork based on workStartedAt
  if (permit.status === 3) {
    if (permit.workStartedAt) {
      actions = actions.filter(a => a !== 'startWork')
    } else {
      actions = actions.filter(a => a !== 'completeWork')
    }
  }

  if (actions.length === 0) return null

  const getGuardReasonText = (key: GuardReasonKey): string =>
    t?.guardReasons?.[key] ?? key

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {actions.map(action => {
        const config = getActionConfig(action)
        const guardKey = getGuardDisabledReason(action, permit)
        const isDisabled = (!isAdmin) && guardKey !== null

        const label = t?.workflow?.[config.labelKey as keyof typeof t.workflow] ?? action

        const btn = (
          <Button
            key={action}
            variant={config.variant}
            color={config.color}
            disabled={isDisabled}
            startIcon={<i className={config.icon} />}
            onClick={() => onAction(action)}
            sx={{ textTransform: 'none', borderRadius: '10px', fontWeight: 600 }}
          >
            {label}
          </Button>
        )

        if (guardKey) {
          return (
            <Tooltip
              key={action}
              title={getGuardReasonText(guardKey)}
              arrow
            >
              <span>{btn}</span>
            </Tooltip>
          )
        }

        return btn
      })}
    </Box>
  )
}

export default WorkflowActions
