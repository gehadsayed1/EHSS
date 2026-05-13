/**
 * EHS Environmental Cases — Event Contracts
 *
 * RULES (enforced by TypeScript):
 *   - ALL onSuccess callbacks MUST be () => void  (signal only)
 *   - NO async patterns in event callbacks
 *   - NO data passing through callbacks
 *   - NO service calls inside callbacks
 *   - NO return values from callbacks
 */

export interface BaseEventContract {
  onSuccess?: () => void
  onError?: (error: Error) => void
}

/** Case form (create / edit) */
export interface CaseFormEvents extends BaseEventContract {
  onSuccess?: () => void
}

/** Requirement form (add / assign) */
export interface RequirementFormEvents extends BaseEventContract {
  onSuccess?: () => void
}

/** Requirement complete dialog */
export interface RequirementCompleteEvents extends BaseEventContract {
  onSuccess?: () => void
}

/** Requirement approve / reject dialog */
export interface RequirementApproveEvents extends BaseEventContract {
  onSuccess?: () => void
}

/** Close case dialog */
export interface CloseCaseEvents extends BaseEventContract {
  onSuccess?: () => void
}
