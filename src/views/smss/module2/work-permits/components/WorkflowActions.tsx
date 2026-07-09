'use client'

import { Box, Button, Tooltip, Chip, Typography, Paper } from '@mui/material'
import { useSession } from 'next-auth/react'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { getActionState, getCurrentAction } from '../workflow/workPermitStateMachine'
import { ACTION_CONFIGS, WORKFLOW_ORDER } from '../types/event-contracts'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'
import type { WorkflowAction, ActionState } from '../types/event-contracts'

interface Props {
  permit: WorkPermitDetail
  onAction: (action: WorkflowAction) => void
}

const stateSx: Record<ActionState, Record<string, any>> = {
  completed: {
    opacity: 0.55,
    cursor: 'default',
    '& .MuiButton-startIcon': { opacity: 0.7 }
  },
  enabled: {},
  disabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
    '& .MuiButton-startIcon': { opacity: 0.4 }
  }
}

const ActionButton = ({
  action,
  state,
  label,
  config,
  onClick
}: {
  action: WorkflowAction
  state: ActionState
  label: string
  config: typeof ACTION_CONFIGS[WorkflowAction]
  onClick: () => void
}) => {
  const isDone = state === 'completed'
  const color = isDone ? 'success' : config.color

  const btn = (
    <Button
      variant={isDone ? 'outlined' : config.variant}
      color={color}
      size='small'
      disabled={state !== 'enabled'}
      onClick={state === 'enabled' ? onClick : undefined}
      startIcon={
        isDone
          ? <i className='ri-check-line' />
          : <i className={config.icon} />
      }
      sx={{
        textTransform: 'none',
        fontWeight: 600,
        borderRadius: 2,
        minWidth: 150,
        ...stateSx[state]
      }}
    >
      {isDone ? `${label}` : label}
    </Button>
  )

  if (state === 'disabled') {
    return (
      <Tooltip key={action} title='Complete the previous action first' arrow>
        <span>{btn}</span>
      </Tooltip>
    )
  }

  if (state === 'completed') {
    return (
      <Tooltip key={action} title='Action completed' arrow>
        <span>{btn}</span>
      </Tooltip>
    )
  }

  return btn
}

const ACTION_PERMISSION: Partial<Record<WorkflowAction, AppPermission>> = {
  signGroupSupervisor: PERMISSIONS.PERMITS.EDIT,
  approveSupervisor: PERMISSIONS.PERMITS.APPROVE,
  approveSafetyManager: PERMISSIONS.PERMITS.APPROVE,
  startWork: PERMISSIONS.PERMITS.EDIT,
  completeWork: PERMISSIONS.PERMITS.CLOSE,
  closePermit: PERMISSIONS.PERMITS.CLOSE,
}

const WorkflowActions = ({ permit, onAction }: Props) => {
  const t = useWorkPermitTranslations()
  const { data: session } = useSession()
  const user = session?.user as { roles?: string[] } | undefined
  const isAdmin = user?.roles?.includes('Admin') ?? false

  const currentAction = getCurrentAction(permit)
  const groupSupState = getActionState('signGroupSupervisor', permit, isAdmin)
  const groupSupConfig = ACTION_CONFIGS['signGroupSupervisor']

  return (
    <Paper sx={{ p: 2.5, borderRadius: '14px', border: '1px solid', borderColor: 'divider', width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant='subtitle2' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, color: 'text.secondary' }}>
          {t?.workflow?.title ?? 'Workflow Actions'}
        </Typography>
        {isAdmin && (
          <Chip label='Admin Override' size='small' color='warning' variant='tonal' sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
        )}
        <Box sx={{ flex: 1 }} />
        <Typography variant='caption' color='text.disabled'>
          {currentAction
            ? (t?.workflow?.nextAction ?? 'Next:') + ' ' + (t?.workflow?.[currentAction] ?? currentAction)
            : (t?.workflow?.allDone ?? 'All completed')}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        {permit.requestedByGroupSupervisorId && (
          <ActionButton
            action='signGroupSupervisor'
            state={groupSupState}
            label={t?.workflow?.signGroupSupervisor ?? 'Group Supervisor'}
            config={groupSupConfig}
            onClick={() => onAction('signGroupSupervisor')}
          />
        )}
        {WORKFLOW_ORDER.map(action => {
          const config = ACTION_CONFIGS[action]
          const state = getActionState(action, permit, isAdmin)
          const label = t?.workflow?.[config.labelKey] ?? config.labelKey
          const perm = ACTION_PERMISSION[action]

          const btn = (
            <ActionButton
              key={action}
              action={action}
              state={state}
              label={label}
              config={config}
              onClick={() => onAction(action)}
            />
          )

          return perm ? (
            <PermissionGate key={action} permission={perm}>
              {btn}
            </PermissionGate>
          ) : btn
        })}
      </Box>
    </Paper>
  )
}

export default WorkflowActions
