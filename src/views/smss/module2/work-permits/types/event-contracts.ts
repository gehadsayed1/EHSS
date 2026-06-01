import type { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'

export type WorkflowSignAction =
  | 'signDeptHead'
  | 'signGroupSupervisor'
  | 'signSafetySupervisor'
  | 'signExecutorCompletion'
  | 'signSafetyManager'

export type PermissionCheck = {
  action: WorkflowSignAction
  labelKey: string
  icon: string
  variant: 'contained' | 'outlined'
  color: 'warning' | 'info' | 'success' | 'primary' | 'secondary'
}

export const STATUS_ACTIONS: Partial<Record<WorkPermitStatus, WorkflowSignAction[]>> = {
  [0 as WorkPermitStatus]: ['signDeptHead', 'signGroupSupervisor'],
  [1 as WorkPermitStatus]: ['signSafetySupervisor', 'signSafetyManager'],
  [2 as WorkPermitStatus]: [],
  [3 as WorkPermitStatus]: ['signExecutorCompletion'],
  [4 as WorkPermitStatus]: [],
  [5 as WorkPermitStatus]: []
}

export const ACTION_CONFIGS: Record<WorkflowSignAction, PermissionCheck> = {
  signDeptHead: {
    action: 'signDeptHead',
    labelKey: 'signDeptHead',
    icon: 'ri-pen-nib-line',
    variant: 'contained',
    color: 'warning'
  },
  signGroupSupervisor: {
    action: 'signGroupSupervisor',
    labelKey: 'signGroupSupervisor',
    icon: 'ri-pen-nib-line',
    variant: 'contained',
    color: 'info'
  },
  signSafetySupervisor: {
    action: 'signSafetySupervisor',
    labelKey: 'signSafetySupervisor',
    icon: 'ri-shield-check-line',
    variant: 'contained',
    color: 'success'
  },
  signExecutorCompletion: {
    action: 'signExecutorCompletion',
    labelKey: 'signExecutorCompletion',
    icon: 'ri-check-double-line',
    variant: 'contained',
    color: 'primary'
  },
  signSafetyManager: {
    action: 'signSafetyManager',
    labelKey: 'signSafetyManager',
    icon: 'ri-verified-badge-line',
    variant: 'contained',
    color: 'secondary'
  }
}
