/**
 * Environmental Case State Machine
 *
 * Defines all valid states and enforces legal transitions.
 * This is the single source of truth for case lifecycle logic.
 *
 * Backend status codes:
 *   Case:        1 = Open, 2 = Closed
 *   Requirement: 1 = Open, 2 = Completed, 3 = Overdue, 4 = Approved
 *
 * Rules:
 *   - NO UI logic here — pure domain functions only
 *   - NO imports from React, MUI, or Next.js
 *   - All functions are pure and synchronous
 */

// ─── Case States ──────────────────────────────────────────────────────────────

export const CASE_STATUS = {
  OPEN: 1,
  CLOSED: 2
} as const

export type CaseStatus = (typeof CASE_STATUS)[keyof typeof CASE_STATUS]

// ─── Requirement States ───────────────────────────────────────────────────────

export const REQUIREMENT_STATUS = {
  OPEN: 1,
  COMPLETED: 2,
  OVERDUE: 3,
  APPROVED: 4
} as const

export type RequirementStatus = (typeof REQUIREMENT_STATUS)[keyof typeof REQUIREMENT_STATUS]

// ─── Transition Guards ────────────────────────────────────────────────────────

/**
 * A case can be closed only when:
 *   1. It is currently Open
 *   2. It has at least one requirement
 *   3. ALL requirements are Approved
 */
export function canCloseCase(params: { caseStatus: number; requirements: Array<{ status: number }> }): boolean {
  if (params.caseStatus !== CASE_STATUS.OPEN) return false
  if (params.requirements.length === 0) return false
  return params.requirements.every(r => r.status === REQUIREMENT_STATUS.APPROVED)
}

/**
 * Returns the count of requirements blocking case closure.
 * Used to build the warning message in the close dialog.
 */
export function getBlockingRequirementsCount(requirements: Array<{ status: number }>): number {
  return requirements.filter(r => r.status !== REQUIREMENT_STATUS.APPROVED).length
}

/**
 * A requirement can be completed (by executor) when:
 *   - Status is Open OR Overdue
 */
export function canCompleteRequirement(status: number): boolean {
  return status === REQUIREMENT_STATUS.OPEN || status === REQUIREMENT_STATUS.OVERDUE
}

/**
 * A requirement can be approved or rejected (by manager) when:
 *   - Status is Completed
 */
export function canApproveOrRejectRequirement(status: number): boolean {
  return status === REQUIREMENT_STATUS.COMPLETED
}

/**
 * A requirement is in a terminal approved state.
 */
export function isRequirementApproved(status: number): boolean {
  return status === REQUIREMENT_STATUS.APPROVED
}

/**
 * Compute the overall case readiness percentage (approved / total).
 */
export function getCaseReadinessPercent(requirements: Array<{ status: number }>): number {
  if (requirements.length === 0) return 0
  const approved = requirements.filter(r => r.status === REQUIREMENT_STATUS.APPROVED).length
  return Math.round((approved / requirements.length) * 100)
}

/**
 * Compute requirement counts by status for the stats bar.
 */
export function getRequirementCounts(requirements: Array<{ status: number }>): {
  total: number
  open: number
  completed: number
  overdue: number
  approved: number
} {
  return {
    total: requirements.length,
    open: requirements.filter(r => r.status === REQUIREMENT_STATUS.OPEN).length,
    completed: requirements.filter(r => r.status === REQUIREMENT_STATUS.COMPLETED).length,
    overdue: requirements.filter(r => r.status === REQUIREMENT_STATUS.OVERDUE).length,
    approved: requirements.filter(r => r.status === REQUIREMENT_STATUS.APPROVED).length
  }
}
