export interface SourceTypeConfig {
  labelEn: string
  labelAr: string
  icon: string
  color: string
}

export const UNIFIED_SOURCE_TYPES: Record<number, SourceTypeConfig> = {
  1: { labelEn: 'Inspection', labelAr: 'تفتيش', icon: 'ri-file-search-line', color: '#008FFB' },
  2: { labelEn: 'Audit', labelAr: 'تدقيق', icon: 'ri-search-line', color: '#775DD0' },
  3: { labelEn: 'Corrective Action', labelAr: 'إجراء تصحيحي', icon: 'ri-tools-line', color: '#FEB019' },
  4: { labelEn: 'Investigation', labelAr: 'تحقيق', icon: 'ri-search-eye-line', color: '#FF4560' },
  5: { labelEn: 'Control Measure', labelAr: 'إجراء رقابي', icon: 'ri-shield-check-line', color: '#00E396' },
  6: { labelEn: 'Safety Task', labelAr: 'مهمة سلامة', icon: 'ri-flag-line', color: '#546E7A' },
  7: { labelEn: 'Environmental', labelAr: 'بيئي', icon: 'ri-plant-line', color: '#26A69A' },
  8: { labelEn: 'Confined Space', labelAr: 'مكان مغلق', icon: 'ri-door-open-line', color: '#FEB019' },
  9: { labelEn: 'Work Permit', labelAr: 'تصريح عمل', icon: 'ri-file-text-line', color: '#008FFB' },
  10: { labelEn: 'Risk Review', labelAr: 'مراجعة مخاطر', icon: 'ri-eye-line', color: '#FF4560' },
  11: { labelEn: 'Risk Assessment', labelAr: 'تقييم مخاطر', icon: 'ri-bar-chart-box-line', color: '#775DD0' },
  12: { labelEn: 'JSA', labelAr: 'تحليل سلامة الوظيفة', icon: 'ri-list-check-2', color: '#00E396' },
  13: { labelEn: 'Evacuation', labelAr: 'إخلاء', icon: 'ri-run-line', color: '#546E7A' },
  14: { labelEn: 'Equipment Inspection', labelAr: 'فحص معدات', icon: 'ri-search-eye-line', color: '#008FFB' },
  15: { labelEn: 'Equipment PPM', labelAr: 'صيانة وقائية', icon: 'ri-tools-line', color: '#26A69A' },
  16: { labelEn: 'Equipment Calibration', labelAr: 'معايرة معدات', icon: 'ri-scales-3-line', color: '#775DD0' },
  17: { labelEn: 'Hazard', labelAr: 'خطر', icon: 'ri-alert-line', color: '#FF4560' },
  18: { labelEn: 'Risk Register', labelAr: 'سجل المخاطر', icon: 'ri-book-line', color: '#FEB019' },
  19: { labelEn: 'Environmental Case', labelAr: 'حالة بيئية', icon: 'ri-globe-line', color: '#26A69A' }
}

export interface StatusConfig {
  labelEn: string
  labelAr: string
  color: 'secondary' | 'primary' | 'info' | 'warning' | 'success' | 'error'
}

export const UNIFIED_TASK_STATUSES: Record<number, StatusConfig> = {
  0: { labelEn: 'Draft', labelAr: 'مسودة', color: 'secondary' },
  1: { labelEn: 'Open', labelAr: 'مفتوح', color: 'primary' },
  2: { labelEn: 'In Progress', labelAr: 'قيد التنفيذ', color: 'info' },
  3: { labelEn: 'Pending', labelAr: 'معلق', color: 'warning' },
  4: { labelEn: 'Completed', labelAr: 'مكتمل', color: 'success' },
  5: { labelEn: 'Approved', labelAr: 'معتمد', color: 'success' },
  6: { labelEn: 'Closed', labelAr: 'مغلق', color: 'secondary' },
  7: { labelEn: 'Overdue', labelAr: 'متأخر', color: 'error' },
  8: { labelEn: 'Rejected', labelAr: 'مرفوض', color: 'error' }
}

interface SortOption {
  label: string
  labelAr: string
  value: string
}

export const UNIFIED_TASK_SORT_OPTIONS: SortOption[] = [
  { label: 'Due Date', labelAr: 'تاريخ الاستحقاق', value: 'DueDate' },
  { label: 'Created At', labelAr: 'تاريخ الإنشاء', value: 'CreatedAt' },
  { label: 'Title', labelAr: 'العنوان', value: 'Title' }
]

export function getSourceTypeLabel(key: number): string {
  return UNIFIED_SOURCE_TYPES[key]?.labelEn ?? `Source ${key}`
}

export function getSourceTypeLabelAr(key: number): string {
  return UNIFIED_SOURCE_TYPES[key]?.labelAr ?? `مصدر ${key}`
}

export function getSourceTypeIcon(key: number): string {
  return UNIFIED_SOURCE_TYPES[key]?.icon ?? 'ri-question-line'
}

export function getSourceTypeColor(key: number): string {
  return UNIFIED_SOURCE_TYPES[key]?.color ?? '#999'
}

export function getStatusLabel(key: number): string {
  return UNIFIED_TASK_STATUSES[key]?.labelEn ?? `Status ${key}`
}

export function getStatusLabelAr(key: number): string {
  return UNIFIED_TASK_STATUSES[key]?.labelAr ?? `حالة ${key}`
}

export function getStatusColor(key: number): StatusConfig['color'] {
  return UNIFIED_TASK_STATUSES[key]?.color ?? 'secondary'
}
