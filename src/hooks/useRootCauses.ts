import { getInvestigationRootCauses } from '@/services/incident'
import type { RootCauseAnalysis } from '@/types/incidents'
import { useIncidentCrudList } from './useIncidentCrudList'

export const useRootCauses = (taskId: string) =>
  useIncidentCrudList<RootCauseAnalysis & { id: string }>(taskId, async (id) => {
    const res = await getInvestigationRootCauses(id)

    return res as (RootCauseAnalysis & { id: string })[]
  }, 'root-causes')
