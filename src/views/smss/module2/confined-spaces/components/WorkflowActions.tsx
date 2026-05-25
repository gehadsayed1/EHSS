'use client'

import { Box, Button, Tooltip, Typography } from '@mui/material'
import { useSession } from 'next-auth/react'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import {
  getAvailableActions,
  getActionConfig,
  getGuardDisabledReason
} from '../workflow/confinedSpaceStateMachine'
import type { WorkflowAction } from '../workflow/confinedSpaceStateMachine'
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

  const actions = getAvailableActions(permit.status, isAdmin)
  if (actions.length === 0) return null

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {actions.map(action => {
        const config = getActionConfig(action)
        const guardReason = getGuardDisabledReason(action, permit)
        const isDisabled = (!isAdmin) && guardReason !== null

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

        if (guardReason) {
          return (
            <Tooltip
              key={action}
              title={<Typography variant='caption' sx={{ display: 'block', maxWidth: 220 }}>{guardReason}</Typography>}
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
