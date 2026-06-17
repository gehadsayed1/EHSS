/**
 * Equipment Types Admin Page — Server Component (SSR entry point)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentTypes → invalidated by create/update/delete/toggle
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EquipmentTypesList from '@/views/smss/equipment/types/EquipmentTypesList'
import { fetchEquipmentTypesPaged } from '@/server/queries/equipmentQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentTypesPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const [dictionaryResult, typesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentTypesPaged({
      Page: parsePage(sp),
      PageSize: parsePageSize(sp),
      SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined
    })
  ])

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EquipmentTypesList initialTypes={typesResult.status === 'fulfilled' ? typesResult.value : undefined} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
