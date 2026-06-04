import { PermitStatus } from '@/services/operations-safety-services/confinedSpace'

export { PermitStatus }
import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'

export type UIPhase = 'draft' | 'review' | 'approved' | 'active' | 'done' | 'locked'

export interface StatusConfig {
  phase: UIPhase
  labelKey: string
  color: 'default' | 'warning' | 'info' | 'success' | 'secondary' | 'error'
  icon: string
}

export const STATUS_CONFIG: Record<PermitStatus, StatusConfig> = {
  [PermitStatus.Draft]: {
    phase: 'draft',
    labelKey: 'draft',
    color: 'default',
    icon: 'ri-draft-line'
  },
  [PermitStatus.PendingApproval]: {
    phase: 'review',
    labelKey: 'pendingApproval',
    color: 'warning',
    icon: 'ri-time-line'
  },
  [PermitStatus.Approved]: {
    phase: 'approved',
    labelKey: 'approved',
    color: 'info',
    icon: 'ri-verified-badge-line'
  },
  [PermitStatus.InProgress]: {
    phase: 'active',
    labelKey: 'inProgress',
    color: 'success',
    icon: 'ri-play-circle-line'
  },
  [PermitStatus.Completed]: {
    phase: 'done',
    labelKey: 'completed',
    color: 'secondary',
    icon: 'ri-check-double-line'
  },
  [PermitStatus.Closed]: {
    phase: 'locked',
    labelKey: 'closed',
    color: 'error',
    icon: 'ri-lock-line'
  }
}

export type WorkflowAction = 'signSafetySupervisor' | 'startWork' | 'completeWork' | 'closePermit'

export interface ActionConfig {
  action: WorkflowAction
  labelKey: string
  icon: string
  variant: 'contained' | 'outlined'
  color: 'warning' | 'success' | 'error' | 'primary' | 'inherit'
  endpoint: string
}

export const ACTION_CONFIGS: Record<WorkflowAction, ActionConfig> = {
  signSafetySupervisor: { action: 'signSafetySupervisor', labelKey: 'signSafetySupervisor', icon: 'ri-verified-badge-line', variant: 'contained', color: 'warning', endpoint: 'POST /permits/{id}/sign-safety-supervisor' },
  startWork: { action: 'startWork', labelKey: 'startWork', icon: 'ri-play-circle-line', variant: 'contained', color: 'primary', endpoint: 'POST /permits/{id}/start-work' },
  completeWork: { action: 'completeWork', labelKey: 'completeWork', icon: 'ri-check-circle-line', variant: 'contained', color: 'primary', endpoint: 'POST /permits/{id}/complete-work' },
  closePermit: { action: 'closePermit', labelKey: 'closePermit', icon: 'ri-lock-line', variant: 'contained', color: 'error', endpoint: 'POST /permits/{id}/close' }
}

export const STATUS_ACTIONS: Record<PermitStatus, WorkflowAction[]> = {
  [PermitStatus.Draft]: [],
  [PermitStatus.PendingApproval]: ['signSafetySupervisor'],
  [PermitStatus.Approved]: [],
  [PermitStatus.InProgress]: ['startWork', 'completeWork'],
  [PermitStatus.Completed]: ['closePermit'],
  [PermitStatus.Closed]: []
}

export function getAvailableActions(status: PermitStatus, isAdmin = false): WorkflowAction[] {
  if (isAdmin) return Object.keys(ACTION_CONFIGS) as WorkflowAction[]
  
return STATUS_ACTIONS[status] ?? []
}

export function getActionConfig(action: WorkflowAction): ActionConfig {
  return ACTION_CONFIGS[action]
}

export function getPhaseForStatus(status: PermitStatus): UIPhase {
  return STATUS_CONFIG[status]?.phase ?? 'locked'
}

export function getStatusConfig(status: PermitStatus): StatusConfig {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG[PermitStatus.Closed]
}

export type GuardReasonKey =
  | 'guardEntryConditionsNotMet'
  | 'guardNoHazards'
  | 'guardNoRequiredPpe'
  | 'guardWorkersNotAcknowledged'
  | 'guardWorkersNotCompleted'
  | 'guardSafetySupervisorNotSigned'
  | 'guardNotPendingApproval'
  | 'guardNotInProgress'
  | 'guardNotCompleted'
  | 'guardWorkNotStarted'
  | 'guardWorkAlreadyStarted'

export function getReadyToStartDisabledReason(permit: ConfinedSpacePermitDetailType): GuardReasonKey | null {
  if (permit.entryConditions.length > 0 && !permit.entryConditions.every(x => x.isMet === true)) {
    return 'guardEntryConditionsNotMet'
  }

  if (permit.hazards.length === 0) {
    return 'guardNoHazards'
  }

  const hasRealPpeItems = permit.requiredPpeItems && permit.requiredPpeItems.length > 0
  const hasRealSafetyItems = permit.safetyRequirementItems && permit.safetyRequirementItems.length > 0

  if (hasRealPpeItems && !permit.requiredPpeItems!.every(x => x.isMet === true)) {
    return 'guardNoRequiredPpe'
  }

  if (!hasRealPpeItems && permit.requiredPpe.length === 0) {
    return 'guardNoRequiredPpe'
  }

  if (hasRealSafetyItems && !permit.safetyRequirementItems!.every(x => x.isMet === true)) {
    return 'guardNoRequiredPpe'
  }

  if (!hasRealSafetyItems && permit.safetyRequirements.length === 0) {
    return 'guardNoRequiredPpe'
  }

  
return null
}

export function getCloseDisabledReason(permit: ConfinedSpacePermitDetailType): GuardReasonKey | null {
  if (!permit.allWorkersAcknowledged) {
    return 'guardWorkersNotAcknowledged'
  }

  if (!permit.allWorkersCompleted) {
    return 'guardWorkersNotCompleted'
  }

  if (!permit.safetySupervisorSignedAt) {
    return 'guardSafetySupervisorNotSigned'
  }

  
return null
}

export function getGuardDisabledReason(action: WorkflowAction, permit: ConfinedSpacePermitDetailType): GuardReasonKey | null {
  switch (action) {
    case 'signSafetySupervisor':
      if (permit.status !== PermitStatus.PendingApproval) {
        return 'guardNotPendingApproval'
      }

      
      return getReadyToStartDisabledReason(permit)
    case 'startWork':
      if (permit.status !== PermitStatus.InProgress) {
        return 'guardNotInProgress'
      }

      
      if (permit.workStartedAt) {
        return 'guardWorkAlreadyStarted'
      }

      
      if (!permit.allWorkersAcknowledged) {
        return 'guardWorkersNotAcknowledged'
      }

      
return null
    case 'completeWork':
      if (permit.status !== PermitStatus.InProgress) {
        return 'guardNotInProgress'
      }

      
      if (!permit.workStartedAt) {
        return 'guardWorkNotStarted'
      }

      
      if (!permit.allWorkersCompleted) {
        return 'guardWorkersNotCompleted'
      }

      
return null
    case 'closePermit':
      if (permit.status !== PermitStatus.Completed) {
        return 'guardNotCompleted'
      }

      
return getCloseDisabledReason(permit)
    default:
      return null
  }
}

export type ActionState = 'completed' | 'enabled' | 'disabled'

export const WORKFLOW_ORDER: readonly WorkflowAction[] = [
  'signSafetySupervisor',
  'startWork',
  'completeWork',
  'closePermit'
]

function isActionCompleted(action: WorkflowAction, permit: ConfinedSpacePermitDetailType): boolean {
  switch (action) {
    case 'signSafetySupervisor':
      return !!permit.safetySupervisorSignedAt || permit.status > PermitStatus.PendingApproval
    case 'startWork':
      return !!permit.workStartedAt || permit.status > PermitStatus.InProgress
    case 'completeWork':
      return !!permit.workCompletedAt || permit.status >= PermitStatus.Completed
    case 'closePermit':
      return permit.status >= PermitStatus.Closed
  }
}

function getRequiredStatus(action: WorkflowAction): PermitStatus {
  switch (action) {
    case 'signSafetySupervisor': return PermitStatus.PendingApproval
    case 'startWork': return PermitStatus.InProgress
    case 'completeWork': return PermitStatus.InProgress
    case 'closePermit': return PermitStatus.Completed
  }
}

export function getActionState(
  action: WorkflowAction,
  permit: ConfinedSpacePermitDetailType
): ActionState {
  const completed = isActionCompleted(action, permit)

  if (completed) return 'completed'

  const enabled = permit.status === getRequiredStatus(action)

  if (enabled) return 'enabled'

  return 'disabled'
}

export function getCurrentAction(permit: ConfinedSpacePermitDetailType): WorkflowAction | null {
  for (const action of WORKFLOW_ORDER) {
    const completed = isActionCompleted(action, permit)
    const atCorrectStatus = permit.status === getRequiredStatus(action)

    if (atCorrectStatus && !completed) {
      return action
    }
  }

  return null
}
