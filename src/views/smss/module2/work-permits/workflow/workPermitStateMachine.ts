import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'
import type { WorkPermitDetail } from '@/services/operations-safety-services/workPermits'
import type { WorkflowSignAction } from '../types/event-contracts'
import { STATUS_ACTIONS } from '../types/event-contracts'

export function getAvailableActions(permit: WorkPermitDetail): WorkflowSignAction[] {
  return STATUS_ACTIONS[permit.status as WorkPermitStatus] ?? []
}

export function getDisabledReason(action: WorkflowSignAction, permit: WorkPermitDetail): string | null {
  switch (action) {
    case 'signDeptHead':
      if (permit.signatures.deptHead) return 'Already signed'
      break
    case 'signGroupSupervisor':
      if (permit.signatures.groupSupervisor) return 'Already signed'
      if (!permit.signatures.deptHead) return 'Department head must sign first'
      break
    case 'signSafetySupervisor':
      if (permit.signatures.safetySupervisor) return 'Already signed'
      if (!permit.signatures.groupSupervisor && !permit.signatures.deptHead) return 'Supervisor must sign first'
      break
    case 'signSafetyManager':
      if (permit.signatures.safetyManager) return 'Already signed'
      if (!permit.signatures.safetySupervisor) return 'Safety supervisor must sign first'
      break
    case 'signExecutorCompletion':
      if (permit.signatures.executorCompletion) return 'Already signed'
      break
  }
  return null
}
