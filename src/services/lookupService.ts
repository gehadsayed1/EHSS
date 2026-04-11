import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export type IncidentCause = {
  id: number
  nameEn: string
  nameAr: string
  type?: number | null
}

// Fallback static data — used when the API endpoint is not yet deployed
const STATIC_CAUSES: IncidentCause[] = [
  { id: 9,  nameEn: 'Inhalation or Absorption',     nameAr: 'الاستنشاق أو الامتصاص' },
  { id: 13, nameEn: 'Improper Equipment',            nameAr: 'معدات غير صالحة' },
  { id: 14, nameEn: 'Unsafe Act',                    nameAr: 'تصرف غير آمن' },
  { id: 8,  nameEn: 'Failure to use PPE',            nameAr: 'عدم استخدام معدات الحماية الشخصية' },
  { id: 11, nameEn: 'Improper Ventilation',          nameAr: 'تهوية غير سليمة' },
  { id: 1,  nameEn: 'Lack of Training',              nameAr: 'نقص التدريب' },
  { id: 2,  nameEn: 'Unsafe Condition',              nameAr: 'حالة غير آمنة' },
  { id: 3,  nameEn: 'Human Error',                   nameAr: 'خطأ بشري' },
  { id: 4,  nameEn: 'Equipment Failure',             nameAr: 'عطل في المعدات' },
  { id: 5,  nameEn: 'Procedural Violation',          nameAr: 'مخالفة الإجراءات' },
]

export const getIncidentCauses = async (): Promise<IncidentCause[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.lookups.incidentCauses)
    const data = response.data

    const result = Array.isArray(data) ? data : data.items || []

    // If API returns empty, use fallback
    return result.length > 0 ? result : STATIC_CAUSES
  } catch {
    // API not yet deployed — use static fallback silently
    return STATIC_CAUSES
  }
}
