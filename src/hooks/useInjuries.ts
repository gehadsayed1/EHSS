import { getInjuries } from '@/services/incident'
import type { Injury } from '@/types/incidents'
import { useIncidentCrudList } from './useIncidentCrudList'

export const useInjuries = (incidentId: string) => 
  useIncidentCrudList<Injury>(incidentId, getInjuries, 'injuries')
