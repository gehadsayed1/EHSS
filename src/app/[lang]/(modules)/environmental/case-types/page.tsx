/**
 * Environmental Case Types admin page — Server Component.
 * Fetches initial data via SSR and passes it to the client container.
 */

import { fetchCaseTypesPaged } from '@/server/queries/environmentalQueries'
import CaseTypeListTable from '@/views/smss/environmental/case-types/CaseTypeListTable'

import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { CaseTypeDetailType } from '@/services/operations-safety-services/environmental'

const EnvironmentalCaseTypesPage = async () => {
  await checkPagePermission(PERMISSIONS.ENVIRONMENTAL.VIEW)

  let initialData:
    | { items: CaseTypeDetailType[]; totalCount: number }
    | undefined

  try {
    const result = await fetchCaseTypesPaged({ Page: 1, PageSize: 10 })

    initialData = { items: result.items, totalCount: result.totalCount }
  } catch (error) {
    console.warn('[EnvironmentalCaseTypesPage] Failed to fetch case types:', error)
    initialData = undefined
  }

  return <CaseTypeListTable initialData={initialData} />
}

export default EnvironmentalCaseTypesPage
