/**
 * Environmental Requirement Engine
 *
 * Pure domain logic for requirement workflow decisions.
 * No UI, no React, no API calls — only business rules.
 *
 * Rules:
 *   - Import only from stateMachine.ts and type definitions
 *   - All functions are pure and synchronous
 *   - Used by UI components to determine what actions to render
 */

import {
  canCompleteRequirement,
  canApproveOrRejectRequirement,
  isRequirementApproved,
  REQUIREMENT_STATUS
} from './stateMachine'

export interface RequirementEngineInput {
  id: string
  status: number
  assignedToUserId: string | null
  assignedToDepartmentId: string | null
  dueDate: string | null
  executorSignature: string | null
  approverSignature: string | null
  rejectionReason: string | null
}

export interface RequirementActions {
  canComplete: boolean
  canApprove: boolean
  canReject: boolean
  isTerminal: boolean
  isOverdue: boolean
}

/**
 * Derive all available actions for a requirement based on its current state.
 * This is the single place that decides what buttons to show in the UI.
 */
export function getRequirementActions(req: RequirementEngineInput): RequirementActions {
  return {
    canComplete: canCompleteRequirement(req.status),
    canApprove: canApproveOrRejectRequirement(req.status),
    canReject: canApproveOrRejectRequirement(req.status),
    isTerminal: isRequirementApproved(req.status),
    isOverdue: req.status === REQUIREMENT_STATUS.OVERDUE
  }
}

/**
 * Validate the complete-requirement form before calling the server action.
 * Returns a map of field → error message, or empty object if valid.
 */
export function validateCompleteForm(params: { signature: string | null; notes: string }): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!params.signature) errors.signature = 'signature_required'
  return errors
}

/**
 * Validate the approve-requirement form before calling the server action.
 */
export function validateApproveForm(params: { signature: string | null }): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!params.signature) errors.signature = 'signature_required'
  return errors
}

/**
 * Validate the reject-requirement form before calling the server action.
 */
export function validateRejectForm(params: { rejectionReason: string }): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!params.rejectionReason.trim()) errors.rejectionReason = 'rejection_required'
  return errors
}
