'use client'

import { Box, Button, Tooltip } from '@mui/material'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { getAvailableActions, getDisabledReason } from '../workflow/workPermitStateMachine'
import { ACTION_CONFIGS } from '../types/event-contracts'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'
import type { WorkflowSignAction } from '../types/event-contracts'

interface Props {
  permit: WorkPermitDetail
  onAction: (action: WorkflowSignAction) => void
}

const WorkflowActions = ({ permit, onAction }: Props) => {
  const t = useWorkPermitTranslations()
  const availableActions = getAvailableActions(permit)

  if (availableActions.length === 0) return null

  return (
    <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
      {availableActions.map(action => {
        const config = ACTION_CONFIGS[action]
        const reason = getDisabledReason(action, permit)
        const label = t?.workflow?.[config.labelKey] ?? config.labelKey
        const btn = (
          <Button
            key={action}
            variant={config.variant}
            color={config.color}
            size='small'
            disabled={!!reason}
            onClick={() => onAction(action)}
            startIcon={<i className={config.icon} />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            {label}
          </Button>
        )
        return reason ? (
          <Tooltip key={action} title={reason}>{btn}</Tooltip>
        ) : btn
      })}
    </Box>
  )
}

export default WorkflowActions
