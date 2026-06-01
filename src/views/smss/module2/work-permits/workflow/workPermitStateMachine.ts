import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'
import type { WorkflowAction, ActionState } from '../types/event-contracts'
import { WORKFLOW_ORDER, ACTION_NEXT_STATUS } from '../types/event-contracts'

export function getActionState(
  action: WorkflowAction,
  permit: WorkPermitDetail,
  isAdmin: boolean
): ActionState {
  const status = permit.status as number
  const nextStatus = ACTION_NEXT_STATUS[action] as number

  if (status >= nextStatus) return 'completed'

  if (isAdmin) return 'enabled'

  const firstIncomplete = WORKFLOW_ORDER.find(a => {
    const ns = ACTION_NEXT_STATUS[a] as number

    return status < ns
  })

  return action === firstIncomplete ? 'enabled' : 'disabled'
}

export function getCurrentAction(permit: WorkPermitDetail): WorkflowAction | null {
  const status = permit.status as number

  const first = WORKFLOW_ORDER.find(a => {
    const nextStatus = ACTION_NEXT_STATUS[a] as number

    return status < nextStatus
  })

  return first ?? null
}

export function isCompleted(permit: WorkPermitDetail): boolean {
  const status = permit.status as number

  return status >= WorkPermitStatus.Closed
}
