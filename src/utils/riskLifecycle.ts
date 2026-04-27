import { RiskStatus } from '@/types/risk/enums'
import type { RiskDataType } from '@/services/riskService'

export interface LifecycleStatus {
  status: RiskStatus
  statusName: string
  statusColor: string
}

// Minimal shape required for lifecycle status resolution.
// Both RiskListItemDTO and RiskDataType satisfy this interface.
interface RiskStatusFields {
  status: number
  statusName: string
  statusColor: string
  // Optional fields used only in the fallback branch (detail context only)
  closedAt?: string | null
  reviews?: unknown[]
  assessments?: unknown[]
  controlMeasures?: unknown[]
}

const STATUS_META: Record<RiskStatus, { statusName: string; statusColor: string }> = {
  [RiskStatus.Open]: { statusName: 'Open', statusColor: '🟢' },
  [RiskStatus.InProgress]: { statusName: 'In Progress', statusColor: '🔵' },
  [RiskStatus.Monitored]: { statusName: 'Monitored', statusColor: '🟡' },
  [RiskStatus.Closed]: { statusName: 'Closed', statusColor: '⚫' }
}

/**
 * Single source of truth for Risk lifecycle status.
 * Accepts both RiskListItemDTO (list context) and RiskDataType (detail context).
 *
 * Strategy:
 * 1. Backend `status` field is authoritative — always use it when present.
 * 2. `statusName` from the backend is intentionally NOT used for display —
 *    the backend may return Arabic names regardless of the current locale.
 *    The frontend translation enum (passed via statusLabels) is the source of truth.
 * 3. `closedAt` / nested arrays are only used as a tiebreaker when backend
 *    status is missing — only possible in detail context (RiskDataType).
 */
export function getRiskLifecycleStatus(
  risk: RiskStatusFields,
  statusLabels?: Partial<Record<RiskStatus, string>>
): LifecycleStatus {
  const backendStatus = risk.status as RiskStatus
  if (backendStatus in STATUS_META) {
    return {
      status: backendStatus,
      statusName: statusLabels?.[backendStatus] ?? STATUS_META[backendStatus].statusName,
      statusColor: risk.statusColor || STATUS_META[backendStatus].statusColor
    }
  }

  // Fallback: backend status missing — infer from child counts + closedAt
  if (risk.closedAt != null) {
    return { status: RiskStatus.Closed, ...STATUS_META[RiskStatus.Closed] }
  }
  if ((risk.reviews?.length ?? 0) > 0 || (risk.assessments?.length ?? 0) > 0) {
    return { status: RiskStatus.Monitored, ...STATUS_META[RiskStatus.Monitored] }
  }
  if ((risk.controlMeasures?.length ?? 0) > 0) {
    return { status: RiskStatus.InProgress, ...STATUS_META[RiskStatus.InProgress] }
  }
  return { status: RiskStatus.Open, ...STATUS_META[RiskStatus.Open] }
}

/**
 * Returns true only when the risk is definitively closed.
 */
export function isRiskClosed(risk: RiskStatusFields): boolean {
  return (risk.status as RiskStatus) === RiskStatus.Closed
}
