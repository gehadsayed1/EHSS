/**
 * Equipment Checklists Admin Page — Server Component (SSR entry point)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentChecklists → invalidated by create/update/delete
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import ChecklistListTable from '@/views/smss/equipment/checklists/ChecklistListTable'
import { fetchEquipmentChecklistsPaged } from '@/server/queries/equipmentQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentChecklistsPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const [dictionaryResult, checklistsResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentChecklistsPaged({
      Page: parsePage(sp),
      PageSize: parsePageSize(sp),
      SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined
    })
  ])

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <ChecklistListTable
          initialChecklists={checklistsResult.status === 'fulfilled' ? checklistsResult.value : undefined}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
