import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'

export type WorkflowAction =
  | 'approveSupervisor'
  | 'signGroupSupervisor'
  | 'approveSafetyManager'
  | 'startWork'
  | 'completeWork'
  | 'closePermit'

export type ActionState = 'completed' | 'enabled' | 'disabled'

export type ActionConfig = {
  action: WorkflowAction
  labelKey: WorkflowAction
  icon: string
  variant: 'contained' | 'outlined'
  color: 'warning' | 'info' | 'success' | 'primary' | 'secondary'
  needsSignature: boolean
}

export const WORKFLOW: Record<WorkPermitStatus, Partial<Record<WorkflowAction, { nextStatus: WorkPermitStatus }>>> = {
  [WorkPermitStatus.Draft]: {
    approveSupervisor: { nextStatus: WorkPermitStatus.Pending }
  },
  [WorkPermitStatus.Pending]: {
    approveSafetyManager: { nextStatus: WorkPermitStatus.Approved },
    signGroupSupervisor: { nextStatus: WorkPermitStatus.Approved }
  },
  [WorkPermitStatus.Approved]: {
    startWork: { nextStatus: WorkPermitStatus.InProgress }
  },
  [WorkPermitStatus.InProgress]: {
    completeWork: { nextStatus: WorkPermitStatus.Completed }
  },
  [WorkPermitStatus.Completed]: {
    closePermit: { nextStatus: WorkPermitStatus.Closed }
  },
  [WorkPermitStatus.Closed]: {}
}

export const WORKFLOW_ORDER: readonly WorkflowAction[] = [
  'approveSupervisor',
  'approveSafetyManager',
  'startWork',
  'completeWork',
  'closePermit'
]

export const ACTION_NEXT_STATUS: Record<WorkflowAction, WorkPermitStatus> = {
  approveSupervisor: WorkPermitStatus.Pending,
  signGroupSupervisor: WorkPermitStatus.Approved,
  approveSafetyManager: WorkPermitStatus.Approved,
  startWork: WorkPermitStatus.InProgress,
  completeWork: WorkPermitStatus.Completed,
  closePermit: WorkPermitStatus.Closed
}

export const ACTION_CONFIGS: Record<WorkflowAction, ActionConfig> = {
  approveSupervisor: {
    action: 'approveSupervisor',
    labelKey: 'approveSupervisor',
    icon: 'ri-user-star-line',
    variant: 'contained',
    color: 'warning',
    needsSignature: true
  },
  signGroupSupervisor: {
    action: 'signGroupSupervisor',
    labelKey: 'signGroupSupervisor',
    icon: 'ri-user-follow-line',
    variant: 'contained',
    color: 'info',
    needsSignature: true
  },
  approveSafetyManager: {
    action: 'approveSafetyManager',
    labelKey: 'approveSafetyManager',
    icon: 'ri-shield-check-line',
    variant: 'contained',
    color: 'success',
    needsSignature: true
  },
  startWork: {
    action: 'startWork',
    labelKey: 'startWork',
    icon: 'ri-play-circle-line',
    variant: 'contained',
    color: 'info',
    needsSignature: true
  },
  completeWork: {
    action: 'completeWork',
    labelKey: 'completeWork',
    icon: 'ri-check-double-line',
    variant: 'contained',
    color: 'primary',
    needsSignature: true
  },
  closePermit: {
    action: 'closePermit',
    labelKey: 'closePermit',
    icon: 'ri-lock-line',
    variant: 'contained',
    color: 'secondary',
    needsSignature: true
  }
}

export const ADMIN_ACTIONS: WorkflowAction[] = [
  'approveSupervisor',
  'signGroupSupervisor',
  'approveSafetyManager',
  'startWork',
  'completeWork',
  'closePermit'
]
