'use client'

import { Box, Button, Chip, Tooltip } from '@mui/material'
import { useSession } from 'next-auth/react'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import { WORKFLOW_ORDER, getActionState } from '../workflow/taskWorkflowStateMachine'
import type { WorkflowAction, ActionState } from '../workflow/taskWorkflowStateMachine'

interface Props {
  task: TaskListItemDTO
  onReassign: () => void
  onAction: (action: WorkflowAction) => void
}

const stateSx: Record<ActionState, Record<string, unknown>> = {
  completed: { opacity: 0.55, cursor: 'default', '& .MuiButton-startIcon': { opacity: 0.7 } },
  enabled: {},
  disabled: { opacity: 0.4, cursor: 'not-allowed', '& .MuiButton-startIcon': { opacity: 0.4 } }
}

const ACTION_CONFIG: Record<WorkflowAction, { icon: string; color: 'info' | 'success' | 'primary'; variant: 'contained' | 'outlined' }> = {
  review: { icon: 'ri-mental-health-line', color: 'info', variant: 'contained' },
  complete: { icon: 'ri-check-double-line', color: 'success', variant: 'contained' },
  approve: { icon: 'ri-check-double-line', color: 'primary', variant: 'contained' }
}

const ActionButton = ({ action, state, label, onClick }: {
  action: WorkflowAction
  state: ActionState
  label: string
  onClick: () => void
}) => {
  const isDone = state === 'completed'
  const config = ACTION_CONFIG[action]
  const color = isDone ? 'success' : config.color

  const btn = (
    <Button
      variant={isDone ? 'outlined' : config.variant}
      color={color}
      size='small'
      disabled={state !== 'enabled'}
      onClick={state === 'enabled' ? onClick : undefined}
      startIcon={isDone ? <i className='ri-check-line' /> : <i className={config.icon} />}
      sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, ...stateSx[state] }}
    >
      {isDone ? label : label}
    </Button>
  )

  if (state === 'disabled') {
    return <Tooltip title='Complete the previous action first'><span>{btn}</span></Tooltip>
  }

  if (state === 'completed') {
    return <Tooltip title='Action completed'><span>{btn}</span></Tooltip>
  }

  
return btn
}

const WorkflowActions = ({ task, onReassign, onAction }: Props) => {
  const { data: session } = useSession()
  const user = session?.user as { roles?: string[] } | undefined
  const isAdmin = user?.roles?.includes('Admin') ?? false
  const t = useTaskTranslations()

  const isTerminal = (task.status as number) >= 2
  const canReassign = !isTerminal && (isAdmin || !!task.assignedToUserId)

  return (
    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
      {isAdmin && (
        <Chip label='Admin Override' size='small' color='warning' sx={{ mr: 0.5 }} />
      )}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {WORKFLOW_ORDER.map(action => {
          const state = getActionState(action, task, isAdmin)
          const label = t?.workflow?.[action] ?? action
          const permMap: Record<string, (typeof PERMISSIONS.TASKS)[keyof typeof PERMISSIONS.TASKS]> = {
            review: PERMISSIONS.TASKS.REASSIGN,
            complete: PERMISSIONS.TASKS.COMPLETE,
            approve: PERMISSIONS.TASKS.APPROVE
          }

          
return (
            <PermissionGate key={action} permission={permMap[action]}>
              <ActionButton
                action={action}
                state={state}
                label={label}
                onClick={() => onAction(action)}
              />
            </PermissionGate>
          )
        })}
        {canReassign && (
          <PermissionGate permission={PERMISSIONS.TASKS.REASSIGN}>
            <Button variant='outlined' color='info' size='small'
              startIcon={<i className='ri-refresh-line' />}
              onClick={onReassign}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
              {t?.workflow?.reassign ?? 'Reassign'}
            </Button>
          </PermissionGate>
        )}
      </Box>
    </Box>
  )
}

export default WorkflowActions
