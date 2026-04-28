// Accident Rate Severity System
export enum AccidentRateSeverity {
  GOOD = 'good',
  MODERATE = 'moderate',
  CRITICAL = 'critical'
}

export interface SeverityConfig {
  severity: AccidentRateSeverity
  color: 'success' | 'warning' | 'error'
  icon: string
  emoji: string
  animation: 'none' | 'pulse' | 'blink'
}

export const SEVERITY_CONFIGS: Record<AccidentRateSeverity, SeverityConfig> = {
  [AccidentRateSeverity.GOOD]: {
    severity: AccidentRateSeverity.GOOD,
    color: 'success',
    icon: 'ri-shield-check-line',
    emoji: '🙂',
    animation: 'none'
  },
  [AccidentRateSeverity.MODERATE]: {
    severity: AccidentRateSeverity.MODERATE,
    color: 'warning',
    icon: 'ri-alert-line',
    emoji: '😐',
    animation: 'pulse'
  },
  [AccidentRateSeverity.CRITICAL]: {
    severity: AccidentRateSeverity.CRITICAL,
    color: 'error',
    icon: 'ri-error-warning-line',
    emoji: '😨',
    animation: 'blink'
  }
}

/**
 * Detects severity from API response interpretation fields
 * Supports both English and Arabic
 */
export const detectSeverity = (interpretation?: string, interpretationAr?: string): AccidentRateSeverity => {
  const text = `${interpretation || ''} ${interpretationAr || ''}`.toLowerCase()

  // Critical patterns
  if (text.includes('critical') || text.includes('خطير') || text.includes('high') || text.includes('عالي')) {
    return AccidentRateSeverity.CRITICAL
  }

  // Moderate patterns
  if (text.includes('moderate') || text.includes('متوسط') || text.includes('medium') || text.includes('وسط')) {
    return AccidentRateSeverity.MODERATE
  }

  // Good/Low patterns (default)
  return AccidentRateSeverity.GOOD
}
