export const OBSERVATION_TYPES = [
  { value: 0, labelEn: 'Hazard', labelAr: 'خطر', color: 'warning', icon: 'ri-alert-line' },
  { value: 1, labelEn: 'Incident', labelAr: 'حادث', color: 'error', icon: 'ri-fire-line' },
  { value: 2, labelEn: 'Complaint', labelAr: 'شكوى', color: 'warning', icon: 'ri-feedback-line' },
  { value: 3, labelEn: 'Suggestion', labelAr: 'اقتراح', color: 'success', icon: 'ri-lightbulb-line' },
  { value: 4, labelEn: 'Question', labelAr: 'تساؤل', color: 'info', icon: 'ri-question-line' },
  { value: 5, labelEn: 'General', labelAr: 'ملاحظة عامة', color: 'default', icon: 'ri-chat-1-line' },
  { value: 6, labelEn: 'Work Permit', labelAr: 'تصريح عمل', color: 'primary', icon: 'ri-file-text-line' }
] as const

export enum ObservationStatus {
  New = 0,
  InProgress = 1,
  Completed = 2,
  Closed = 3
}

export const OBSERVATION_STATUS_CONFIG: Record<ObservationStatus, { labelKey: string; color: string; bgcolor: string; icon: string }> = {
  [ObservationStatus.New]: { labelKey: 'new', color: 'info.dark', bgcolor: 'info.lighter', icon: 'ri-checkbox-blank-circle-line' },
  [ObservationStatus.InProgress]: { labelKey: 'inProgress', color: 'warning.dark', bgcolor: 'warning.lighter', icon: 'ri-time-line' },
  [ObservationStatus.Completed]: { labelKey: 'completed', color: 'success.dark', bgcolor: 'success.lighter', icon: 'ri-check-double-line' },
  [ObservationStatus.Closed]: { labelKey: 'closed', color: 'text.secondary', bgcolor: 'action.hover', icon: 'ri-lock-line' }
}

export enum ObservationUrgency {
  Normal = 0,
  Urgent = 1,
  Critical = 2,
  VeryUrgent = 3
}

export const OBSERVATION_URGENCY_LABELS = [
  { value: 0, labelEn: 'Normal', labelAr: 'عادي', color: 'success.main' },
  { value: 1, labelEn: 'Urgent', labelAr: 'عاجل', color: 'warning.main' },
  { value: 2, labelEn: 'Critical', labelAr: 'حرج', color: 'error.main' },
  { value: 3, labelEn: 'Very Urgent', labelAr: 'عاجل جداً', color: 'error.dark' }
] as const
