/**
 * Equipment List Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server reads searchParams → builds query params
 *   2. fetchEquipmentPaged + fetchEquipmentTypes + departments run in parallel
 *   3. Results passed as props to EquipmentList (client container)
 *   4. Client container NEVER re-fetches the equipment list on mount
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipment      → invalidated by create/delete actions
 *   - CACHE_TAGS.equipmentTypes → invalidated by type mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EquipmentList from '@/views/smss/module2/equipment/list/EquipmentList'
import { fetchEquipmentPaged, fetchEquipmentTypes } from '@/server/queries/equipmentQueries'
import { fetchDepartments } from '@/server/queries/lookupQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { EquipmentPagedParams } from '@/types/equipment'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentPage({ searchParams, params }: Props) {
  await redirectActionOnlyUser('Equipment', [14, 15, 16], (await params).lang)
  
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const queryParams: EquipmentPagedParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    typeId: typeof sp.typeId === 'string' ? sp.typeId : undefined
  }

  const [dictionaryResult, equipmentResult, typesResult, departmentsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentPaged(queryParams),
    fetchEquipmentTypes(),
    fetchDepartments()
  ])

  if (process.env.NODE_ENV === 'development') {
    if (equipmentResult.status === 'rejected') {
      console.warn('[EquipmentPage] Failed to fetch equipment:', equipmentResult.reason)
    }

    if (typesResult.status === 'rejected') {
      console.warn('[EquipmentPage] Failed to fetch types:', typesResult.reason)
    }
  }

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EquipmentList
          initialEquipment={equipmentResult.status === 'fulfilled' ? equipmentResult.value : undefined}
          initialTypes={typesResult.status === 'fulfilled' ? typesResult.value : []}
          ssrDepartments={departmentsResult.status === 'fulfilled' ? departmentsResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
