/**
 * Environmental Case Engine
 *
 * Pure domain logic for case lifecycle decisions.
 * No UI, no React, no API calls — only business rules.
 *
 * Rules:
 *   - Import only from stateMachine.ts and type definitions
 *   - All functions are pure and synchronous
 *   - Used by UI components to determine what actions to render
 */

import {
  canCloseCase,
  getBlockingRequirementsCount,
  getCaseReadinessPercent,
  getRequirementCounts,
  CASE_STATUS
} from './stateMachine'

export interface CaseEngineInput {
  id: string
  status: number
  requirements: Array<{ status: number }>
}

export interface CaseActions {
  canClose: boolean
  canEdit: boolean
  canDelete: boolean
  isOpen: boolean
  isClosed: boolean
}

export interface CaseReadiness {
  percent: number
  blockingCount: number
  counts: ReturnType<typeof getRequirementCounts>
  isReadyToClose: boolean
}

/**
 * Derive all available actions for a case based on its current state.
 * This is the single place that decides what buttons to show in the UI.
 */
export function getCaseActions(c: CaseEngineInput): CaseActions {
  return {
    canClose: canCloseCase({ caseStatus: c.status, requirements: c.requirements }),
    canEdit: c.status === CASE_STATUS.OPEN,
    canDelete: c.status === CASE_STATUS.OPEN,
    isOpen: c.status === CASE_STATUS.OPEN,
    isClosed: c.status === CASE_STATUS.CLOSED
  }
}

/**
 * Compute case readiness metrics for the close dialog and stats bar.
 */
export function getCaseReadiness(c: CaseEngineInput): CaseReadiness {
  const counts = getRequirementCounts(c.requirements)
  const percent = getCaseReadinessPercent(c.requirements)
  const blockingCount = getBlockingRequirementsCount(c.requirements)
  const isReadyToClose = canCloseCase({ caseStatus: c.status, requirements: c.requirements })

  return { percent, blockingCount, counts, isReadyToClose }
}

/**
 * Validate the close-case form before calling the server action.
 * Returns a map of field → error key, or empty object if valid.
 */
export function validateCloseCaseForm(params: {
  signature: string | null
  caseStatus: number
  requirements: Array<{ status: number }>
}): Record<string, string> {
  const errors: Record<string, string> = {}

  if (params.caseStatus !== CASE_STATUS.OPEN) {
    errors._global = 'case_already_closed'
    return errors
  }

  if (!params.signature) {
    errors.signature = 'signature_required'
  }

  // UI-level enforcement — backend also enforces this
  const blocking = getBlockingRequirementsCount(params.requirements)
  if (blocking > 0) {
    errors._warning = `blocking_requirements:${blocking}`
  }

  return errors
}
