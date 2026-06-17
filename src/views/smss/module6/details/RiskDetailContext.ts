import { createContext, useContext } from 'react'

import type { RiskDataType } from '@/services/riskService'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'

export interface RiskDetailContextValue {
  risk: RiskDataType
  refreshRisk: () => void
  departments: Department[]
  users: User[]
  sites: Site[]
  activities: Activity[]
}

const RiskDetailContext = createContext<RiskDetailContextValue | null>(null)

export const useRiskDetail = (): RiskDetailContextValue => {
  const ctx = useContext(RiskDetailContext)

  if (!ctx) throw new Error('useRiskDetail must be used inside RiskDetailLayout')
  
return ctx
}

export default RiskDetailContext
