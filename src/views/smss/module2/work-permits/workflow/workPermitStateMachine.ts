import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'
import type { WorkflowAction, ActionState } from '../types/event-contracts'
import { WORKFLOW_ORDER } from '../types/event-contracts'

function isActionCompleted(action: WorkflowAction, permit: WorkPermitDetail, status: WorkPermitStatus): boolean {
  switch (action) {
    case 'approveSupervisor':
      return permit.isDeptHeadSigned || status > WorkPermitStatus.Draft
    case 'signGroupSupervisor':
      return permit.isGroupSupervisorSigned || status >= WorkPermitStatus.Approved
    case 'approveSafetyManager':
      return permit.isSafetySupervisorSigned || status > WorkPermitStatus.Pending
    case 'startWork':
      return status > WorkPermitStatus.Approved
    case 'completeWork':
      return permit.isExecutorCompleted || status > WorkPermitStatus.InProgress
    case 'closePermit':
      return permit.isSafetyManagerClosed || status > WorkPermitStatus.Completed
  }
}

function getRequiredStatus(action: WorkflowAction): WorkPermitStatus {
  switch (action) {
    case 'approveSupervisor': return WorkPermitStatus.Draft
    case 'signGroupSupervisor': return WorkPermitStatus.Draft
    case 'approveSafetyManager': return WorkPermitStatus.Pending
    case 'startWork': return WorkPermitStatus.Approved
    case 'completeWork': return WorkPermitStatus.InProgress
    case 'closePermit': return WorkPermitStatus.Completed
  }
}

export function getActionState(
  action: WorkflowAction,
  permit: WorkPermitDetail,
  isAdmin: boolean = false
): ActionState {
  const status = permit.status as WorkPermitStatus
  const completed = isActionCompleted(action, permit, status)

  if (completed) return 'completed'

  if (action === 'signGroupSupervisor') {
    const enabled = !!permit.requestedByGroupSupervisorId && status !== WorkPermitStatus.Closed
    return enabled ? 'enabled' : 'disabled'
  }

  const enabled = status === getRequiredStatus(action)
  if (enabled) return 'enabled'

  return 'disabled'
}

export function getCurrentAction(permit: WorkPermitDetail): WorkflowAction | null {
  const status = permit.status as WorkPermitStatus

  for (const action of WORKFLOW_ORDER) {
    const completed = isActionCompleted(action, permit, status)
    const atCorrectStatus = status === getRequiredStatus(action)

    if (atCorrectStatus && !completed) {
      return action
    }
  }

  return null
}
