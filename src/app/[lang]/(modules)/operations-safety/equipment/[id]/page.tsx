/**
 * Equipment Detail Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server fetches full EquipmentDTO by ID
 *   2. Inspections, PPMs, Calibrations, Attachments fetched in parallel
 *   3. Checklists + users fetched for forms
 *   4. All data passed as props to EquipmentDetail (client shell)
 *   5. Client shell NEVER re-fetches on mount
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.equipmentById(id)                    → invalidated by update
 *   - CACHE_TAGS.equipmentInspectionsByEquipment(id)  → invalidated by create inspection
 *   - CACHE_TAGS.equipmentPPMsByEquipment(id)         → invalidated by create/complete PPM
 *   - CACHE_TAGS.equipmentCalibrationsByEquipment(id) → invalidated by create calibration
 *   - CACHE_TAGS.equipmentAttachments(id)             → invalidated by upload/delete
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EquipmentDetail from '@/views/smss/module2/equipment/detail/EquipmentDetail'
import {
  fetchEquipmentById,
  fetchEquipmentInspections,
  fetchEquipmentPpms,
  fetchEquipmentCalibrations,
  fetchEquipmentAttachments,
  fetchEquipmentChecklists
} from '@/server/queries/equipmentQueries'
import { fetchUsers } from '@/server/queries/lookupQueries'
import { getDictionary } from '@/utils/getDictionary'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function EquipmentDetailPage({ params }: Props) {
  const { lang, id } = await params

  await checkPagePermission([PERMISSIONS.EQUIPMENT.VIEW, PERMISSIONS.EQUIPMENT.CREATE, PERMISSIONS.EQUIPMENT.EDIT, PERMISSIONS.EQUIPMENT.INSPECT, PERMISSIONS.EQUIPMENT.PPM_MANAGE])

  const [
    dictionaryResult,
    equipmentResult,
    inspectionsResult,
    ppmsResult,
    calibrationsResult,
    attachmentsResult,
    checklistsResult,
    usersResult
  ] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEquipmentById(id),
    fetchEquipmentInspections(id),
    fetchEquipmentPpms(id),
    fetchEquipmentCalibrations(id),
    fetchEquipmentAttachments(id),
    fetchEquipmentChecklists(),
    fetchUsers()
  ])

  // If equipment fetch fails, surface a clean error
  if (equipmentResult.status === 'rejected') {
    return (
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <p>{lang === 'ar' ? 'تعذر تحميل بيانات المعدة' : 'Failed to load equipment data'}</p>
        </div>
      </LocaleProvider>
    )
  }

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EquipmentDetail
          initialEquipment={equipmentResult.value}
          initialInspections={inspectionsResult.status === 'fulfilled' ? inspectionsResult.value : []}
          initialPpms={ppmsResult.status === 'fulfilled' ? ppmsResult.value : []}
          initialCalibrations={calibrationsResult.status === 'fulfilled' ? calibrationsResult.value : []}
          initialAttachments={attachmentsResult.status === 'fulfilled' ? attachmentsResult.value : []}
          ssrChecklists={checklistsResult.status === 'fulfilled' ? checklistsResult.value : []}
          ssrUsers={
            usersResult.status === 'fulfilled'
              ? usersResult.value.map(u => ({ id: u.id, name: u.fullName, nameAr: u.fullNameAr || u.fullName }))
              : []
          }
        />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
