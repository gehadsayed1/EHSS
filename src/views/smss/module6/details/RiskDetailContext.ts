import { createContext, useContext } from 'react'

import type { RiskDataType } from '@/services/riskService'

const RiskDetailContext = createContext<RiskDataType | null>(null)

export const useRiskDetail = () => {
  const ctx = useContext(RiskDetailContext)
  if (!ctx) throw new Error('useRiskDetail must be used inside RiskDetailLayout')
  return ctx
}

export default RiskDetailContext
