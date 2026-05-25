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
  startWork: { action: 'startWork', labelKey: 'startWork', icon: 'ri-play-circle-line', variant: 'contained', color: 'success', endpoint: 'POST /permits/{id}/start-work' },
  completeWork: { action: 'completeWork', labelKey: 'completeWork', icon: 'ri-check-circle-line', variant: 'contained', color: 'primary', endpoint: 'POST /permits/{id}/complete-work' },
  closePermit: { action: 'closePermit', labelKey: 'closePermit', icon: 'ri-lock-line', variant: 'contained', color: 'error', endpoint: 'POST /permits/{id}/close' }
}

export const STATUS_ACTIONS: Record<PermitStatus, WorkflowAction[]> = {
  [PermitStatus.Draft]: [],
  [PermitStatus.PendingApproval]: ['signSafetySupervisor'],
  [PermitStatus.Approved]: ['startWork'],
  [PermitStatus.InProgress]: ['completeWork'],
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

export function getReadyToStartDisabledReason(permit: ConfinedSpacePermitDetailType): string | null {
  if (permit.entryConditions.length > 0 && !permit.entryConditions.every(x => x.isMet === true)) {
    return 'Not all entry conditions are met'
  }
  if (permit.hazards.length === 0) {
    return 'No hazards defined'
  }
  if (permit.requiredPpe.length === 0) {
    return 'No required PPE defined'
  }
  return null
}

export function getCloseDisabledReason(permit: ConfinedSpacePermitDetailType): string | null {
  if (!permit.allWorkersAcknowledged) {
    return 'Not all workers have acknowledged'
  }
  if (!permit.allWorkersCompleted) {
    return 'Not all workers have completed'
  }
  if (!permit.safetySupervisorSignedAt) {
    return 'Safety supervisor has not signed'
  }
  return null
}

export function getGuardDisabledReason(action: WorkflowAction, permit: ConfinedSpacePermitDetailType): string | null {
  switch (action) {
    case 'startWork':
      return getReadyToStartDisabledReason(permit)
    case 'closePermit':
      return getCloseDisabledReason(permit)
    default:
      return null
  }
}
