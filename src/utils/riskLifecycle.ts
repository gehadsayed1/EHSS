import { RiskStatus } from '@/types/risk/enums'
import type { RiskDataType } from '@/services/riskService'

export interface LifecycleStatus {
  status: RiskStatus
  statusName: string
  statusColor: string
}

const STATUS_META: Record<RiskStatus, { statusName: string; statusColor: string }> = {
  [RiskStatus.Open]: { statusName: 'Open', statusColor: '🟢' },
  [RiskStatus.InProgress]: { statusName: 'In Progress', statusColor: '🔵' },
  [RiskStatus.Monitored]: { statusName: 'Monitored', statusColor: '🟡' },
  [RiskStatus.Closed]: { statusName: 'Closed', statusColor: '⚫' }
}

/**
 * Single source of truth for Risk lifecycle status.
 *
 * Strategy:
 * 1. Backend `status` field is authoritative — always use it when present.
 * 2. `statusName` / `statusColor` from the backend are used as display labels
 *    so Arabic names returned by the API are preserved.
 * 3. `closedAt` is only used as a tiebreaker when backend status is missing.
 */
export function getRiskLifecycleStatus(risk: RiskDataType): LifecycleStatus {
  // Backend status is a known valid enum value — trust it directly
  const backendStatus = risk.status as RiskStatus
  if (backendStatus in STATUS_META) {
    return {
      status: backendStatus,
      // Prefer backend-supplied names (may be localised), fall back to our map
      statusName: risk.statusName || STATUS_META[backendStatus].statusName,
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
 * Uses backend status as the authority — closedAt alone is not sufficient
 * because the backend may not clear it on reopen.
 */
export function isRiskClosed(risk: RiskDataType): boolean {
  return (risk.status as RiskStatus) === RiskStatus.Closed
}
