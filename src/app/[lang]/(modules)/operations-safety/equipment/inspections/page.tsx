/**
 * Equipment Inspections List Page — Server Component (SSR entry point)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentInspections → invalidated by create inspection
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EquipmentInspectionsList from '@/views/smss/equipment/inspections/InspectionsList'
import {
  fetchEquipmentInspectionsPaged,
  fetchEquipmentTypes,
  fetchEquipmentChecklists
} from '@/server/queries/equipmentQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentInspectionsPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const [dictionaryResult, inspectionsResult, typesResult, checklistsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentInspectionsPaged({
      Page: parsePage(sp),
      PageSize: parsePageSize(sp),
      SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
      from: typeof sp.from === 'string' ? sp.from : undefined,
      to: typeof sp.to === 'string' ? sp.to : undefined
    }),
    fetchEquipmentTypes(),
    fetchEquipmentChecklists()
  ])

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EquipmentInspectionsList
          initialInspections={inspectionsResult.status === 'fulfilled' ? inspectionsResult.value : undefined}
          ssrTypes={typesResult.status === 'fulfilled' ? typesResult.value : []}
          ssrChecklists={checklistsResult.status === 'fulfilled' ? checklistsResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
