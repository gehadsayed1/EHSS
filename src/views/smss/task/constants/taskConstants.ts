export const TASK_SOURCES = [
  { value: 0, labelEn: 'Manual', labelAr: 'يدوي', icon: 'ri-hand-line' },
  { value: 1, labelEn: 'Inspection', labelAr: 'تفتيش', icon: 'ri-search-eye-line' },
  { value: 2, labelEn: 'Audit', labelAr: 'تدقيق', icon: 'ri-file-search-line' },
  { value: 3, labelEn: 'Environmental', labelAr: 'بيئي', icon: 'ri-leaf-line' },
  { value: 4, labelEn: 'Observation', labelAr: 'ملاحظة', icon: 'ri-eye-line' },
  { value: 5, labelEn: 'Confined Space', labelAr: 'مكان محصور', icon: 'ri-door-closed-line' },
  { value: 6, labelEn: 'Equipment', labelAr: 'معدات', icon: 'ri-tools-line' }
] as const

export enum TaskStatus {
  InProgress = 0,
  Completed = 1,
  Approved = 2,
  Overdue = 3
}

export const TASK_STATUS_CONFIG: Record<TaskStatus, { labelKey: string; color: string; bgcolor: string; icon: string }> = {
  [TaskStatus.InProgress]: { labelKey: 'inProgress', color: 'info.dark', bgcolor: 'info.lighter', icon: 'ri-time-line' },
  [TaskStatus.Completed]: { labelKey: 'completed', color: 'success.dark', bgcolor: 'success.lighter', icon: 'ri-check-line' },
  [TaskStatus.Approved]: { labelKey: 'approved', color: 'success.dark', bgcolor: 'success.lighter', icon: 'ri-check-double-line' },
  [TaskStatus.Overdue]: { labelKey: 'overdue', color: 'error.dark', bgcolor: 'error.lighter', icon: 'ri-alert-line' }
}
