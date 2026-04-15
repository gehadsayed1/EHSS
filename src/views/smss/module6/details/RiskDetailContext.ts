import { createContext, useContext } from 'react'

import type { RiskDataType } from '@/services/riskService'

export interface RiskDetailContextValue {
  risk: RiskDataType
  refreshRisk: () => void
}

const RiskDetailContext = createContext<RiskDetailContextValue | null>(null)

export const useRiskDetail = (): RiskDetailContextValue => {
  const ctx = useContext(RiskDetailContext)
  if (!ctx) throw new Error('useRiskDetail must be used inside RiskDetailLayout')
  return ctx
}

export default RiskDetailContext
