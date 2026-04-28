import { RiskLevel, AcceptanceDecision, LikelihoodLevel, SeverityLevel } from '@/types/risk/enums'

/** score = (likelihood_enum + 1) * (severity_enum + 1), range 1–36 */
export const calcRiskScore = (likelihood: number, severity: number): number => (likelihood + 1) * (severity + 1)

export const calcRiskLevel = (score: number): RiskLevel => {
  if (score <= 4) return RiskLevel.Low
  if (score <= 12) return RiskLevel.Medium
  if (score <= 24) return RiskLevel.High
  return RiskLevel.VeryHigh
}

export const getRiskLevelLabel = (level: RiskLevel, labels?: Record<string, string>): string => {
  if (labels?.[String(level)]) return labels[String(level)]
  return RiskLevel.getEnglishName(level)
}

export const getRiskLevelMuiColor = (level: RiskLevel): 'success' | 'warning' | 'error' => {
  if (level === RiskLevel.Low) return 'success'
  if (level === RiskLevel.Medium) return 'warning'
  return 'error'
}

export const suggestDecision = (residualLevel: RiskLevel): AcceptanceDecision => {
  if (residualLevel === RiskLevel.Low) return AcceptanceDecision.Accept
  if (residualLevel === RiskLevel.VeryHigh) return AcceptanceDecision.Stop
  return AcceptanceDecision.Reduce
}

export const LIKELIHOOD_OPTIONS = LikelihoodLevel.getAllLevels().filter(l => typeof l.value === 'number')
export const SEVERITY_OPTIONS = SeverityLevel.getAllLevels().filter(s => typeof s.value === 'number')
export const DECISION_OPTIONS = AcceptanceDecision.getAllDecisions().filter(d => typeof d.value === 'number')
