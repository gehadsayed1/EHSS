/**
 * Equipment Calibrations List Page — Server Component (SSR entry point)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentCalibrations → invalidated by create calibration
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import CalibrationList from '@/views/smss/equipment/calibrations/CalibrationList'
import { fetchEquipmentCalibrationsPaged, fetchEquipmentTypes } from '@/server/queries/equipmentQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EquipmentCalibrationsPage({ searchParams, params }: Props) {
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.EQUIPMENT.VIEW)

  const [dictionaryResult, calibrationsResult, typesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentCalibrationsPaged({
      Page: parsePage(sp),
      PageSize: parsePageSize(sp),
      SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
      from: typeof sp.from === 'string' ? sp.from : undefined,
      to: typeof sp.to === 'string' ? sp.to : undefined
    }),
    fetchEquipmentTypes()
  ])

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <CalibrationList
          initialCalibrations={calibrationsResult.status === 'fulfilled' ? calibrationsResult.value : undefined}
          ssrTypes={typesResult.status === 'fulfilled' ? typesResult.value : []}
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
