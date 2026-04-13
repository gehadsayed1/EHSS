import { getWitnesses } from '@/services/incident'
import type { Witness } from '@/types/incidents'
import { useIncidentCrudList } from './useIncidentCrudList'

export const useWitnesses = (incidentId: string) =>
  useIncidentCrudList<Witness>(incidentId, async (id) => {
    const res = await getWitnesses(id)


return res.items
  }, 'witnesses')
