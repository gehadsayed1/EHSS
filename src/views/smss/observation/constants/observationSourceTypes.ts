export interface SourceTypeOption {
  value: number
  labelEn: string
  labelAr: string
}

export const OBSERVATION_SOURCE_TYPES: SourceTypeOption[] = [
  { value: 1, labelEn: 'Inspection', labelAr: 'تفتيش' },
  { value: 2, labelEn: 'Audit', labelAr: 'تدقيق' },
  { value: 3, labelEn: 'Corrective Action', labelAr: 'إجراء تصحيحي' },
  { value: 4, labelEn: 'Investigation', labelAr: 'تحقيق' },
  { value: 5, labelEn: 'Control Measure', labelAr: 'إجراء رقابي' },
  { value: 6, labelEn: 'Safety Task', labelAr: 'مهمة سلامة' },
  { value: 7, labelEn: 'Environmental', labelAr: 'بيئي' },
  { value: 8, labelEn: 'Confined Space', labelAr: 'مكان مغلق' },
  { value: 9, labelEn: 'Work Permit', labelAr: 'تصريح عمل' },
  { value: 10, labelEn: 'Risk Review', labelAr: 'مراجعة مخاطر' },
  { value: 11, labelEn: 'Risk Assessment', labelAr: 'تقييم مخاطر' },
  { value: 12, labelEn: 'JSA', labelAr: 'تحليل سلامة الوظيفة' },
  { value: 13, labelEn: 'Evacuation', labelAr: 'إخلاء' },
  { value: 14, labelEn: 'Equipment Inspection', labelAr: 'فحص معدات' },
  { value: 15, labelEn: 'Equipment PPM', labelAr: 'صيانة وقائية' },
  { value: 16, labelEn: 'Equipment Calibration', labelAr: 'معايرة معدات' },
  { value: 17, labelEn: 'Hazard', labelAr: 'خطر' },
  { value: 18, labelEn: 'Risk Register', labelAr: 'سجل المخاطر' },
  { value: 19, labelEn: 'Environmental Case', labelAr: 'حالة بيئية' }
]
