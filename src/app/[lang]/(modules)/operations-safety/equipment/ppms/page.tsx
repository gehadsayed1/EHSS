/**
 * Equipment PPMs List Page — Server Component (SSR entry point)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentPPMs → invalidated by create/complete PPM
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import PPMList from '@/views/smss/equipment/ppms/PPMList'
import { fetchEquipmentPpmsPaged, fetchEquipmentTypes } from '@/server/queries/equipmentQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentPPMsPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const [dictionaryResult, ppmsResult, typesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentPpmsPaged({
      Page: parsePage(sp),
      PageSize: parsePageSize(sp),
      SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
      isCompleted: typeof sp.isCompleted === 'string' ? sp.isCompleted : undefined,
      from: typeof sp.from === 'string' ? sp.from : undefined,
      to: typeof sp.to === 'string' ? sp.to : undefined
    }),
    fetchEquipmentTypes()
  ])

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <PPMList
          initialPpms={ppmsResult.status === 'fulfilled' ? ppmsResult.value : undefined}
          ssrTypes={typesResult.status === 'fulfilled' ? typesResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
