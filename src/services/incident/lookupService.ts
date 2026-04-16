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
  // Group 1: Incident Causes (3.5)
  { id: 101, type: 1, nameEn: 'Slip', nameAr: 'الانزلاق' },
  { id: 102, type: 1, nameEn: 'Trip', nameAr: 'التعثر' },
  { id: 103, type: 1, nameEn: 'Collision', nameAr: 'الاصطدام' },
  { id: 104, type: 1, nameEn: 'Overexertion', nameAr: 'الإجهاد المفرط' },
  { id: 105, type: 1, nameEn: 'Fall - Same Level', nameAr: 'السقوط على نفس المستوى' },
  { id: 106, type: 1, nameEn: 'Fall - Different Level', nameAr: 'السقوط على مستوى مختلف' },
  { id: 107, type: 1, nameEn: 'Caught In / On / Between', nameAr: 'الوقوع في أو على أو بين' },
  { id: 108, type: 1, nameEn: 'Contact with Heat / Cold', nameAr: 'التلامس مع الحرارة أو البرودة' },
  { id: 109, type: 1, nameEn: 'Contact with Electric Current', nameAr: 'التلامس مع تيار كهربائي' },
  { id: 110, type: 1, nameEn: 'Inhalation / Absorption', nameAr: 'الاستنشاق أو الامتصاص' },
  { id: 111, type: 1, nameEn: 'Ingestion', nameAr: 'الابتلاع' },
  { id: 112, type: 1, nameEn: 'Poisoning', nameAr: 'التسمم' },
  { id: 113, type: 1, nameEn: 'Oil Spill', nameAr: 'انسكاب زيوت' },
  { id: 114, type: 1, nameEn: 'Unsafe Equipment', nameAr: 'معدات غير صالحة' },
  { id: 115, type: 1, nameEn: 'Unsafe Act', nameAr: 'تصرف غير آمن' },
  { id: 116, type: 1, nameEn: 'Intervention by Another Person', nameAr: 'تدخل أو دفع من شخص آخر' },
  { id: 117, type: 1, nameEn: 'Other', nameAr: 'أخرى' },

  // Group 2: Initial Contributing Factors (3.6)
  { id: 201, type: 2, nameEn: 'Unsafe Acts / Horseplay', nameAr: 'الأفعال غير الآمنة والمزاح' },
  { id: 202, type: 2, nameEn: 'Bypassing Safety Devices', nameAr: 'إبطال أجهزة السلامة' },
  { id: 203, type: 2, nameEn: 'Failure to Secure or Warn', nameAr: 'عدم التأمين أو التحذير' },
  { id: 204, type: 2, nameEn: 'Working Without Authority', nameAr: 'العمل بدون سلطة' },
  { id: 205, type: 2, nameEn: 'Working on Moving Equipment', nameAr: 'العمل على معدات متحركة' },
  { id: 206, type: 2, nameEn: 'Unsafe Posture', nameAr: 'اتخاذ أوضاع غير آمنة' },
  { id: 207, type: 2, nameEn: 'Unsafe Speed', nameAr: 'التشغيل أو العمل بسرعة غير آمنة' },
  { id: 208, type: 2, nameEn: 'Unsafe Loading / Placing / Mixing', nameAr: 'التحميل أو الوضع أو الخلط أو المزج غير الآمن' },
  { id: 209, type: 2, nameEn: 'Failure to Use PPE', nameAr: 'عدم استخدام معدات الحماية الشخصية أو غير الملائمة' },
  { id: 210, type: 2, nameEn: 'Improper Guarding', nameAr: 'حراسة غير سليمة' },
  { id: 211, type: 2, nameEn: 'Poor Housekeeping', nameAr: 'سوء التدبير المنزلي' },
  { id: 212, type: 2, nameEn: 'Poor Ventilation', nameAr: 'تهوية غير سليمة' },
  { id: 213, type: 2, nameEn: 'Defective Equipment', nameAr: 'معدات معيبة' },
  { id: 214, type: 2, nameEn: 'Inadequate Lighting', nameAr: 'إضاءة غير مناسبة' },
  { id: 215, type: 2, nameEn: 'Unsafe Clothing', nameAr: 'ملابس أو تجهيزات غير آمنة' },
  { id: 216, type: 2, nameEn: 'Hazardous Arrangement', nameAr: 'ترتيب خطير' },
  { id: 217, type: 2, nameEn: 'Other', nameAr: 'أخرى' }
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
