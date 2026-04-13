import { getWitnesses } from '@/services/incident'
import type { Witness } from '@/types/incidents'
import { useIncidentCrudList } from './useIncidentCrudList'

export const useWitnesses = (incidentId: string) => 
  useIncidentCrudList<Witness>(incidentId, getWitnesses, 'witnesses')
