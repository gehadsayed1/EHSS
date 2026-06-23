import type { NotificationData } from '../types/notification.types'

export const TYPE_STYLES: Record<string, { color: string; icon: string }> = {
  evacuation: { color: '#FF4560', icon: 'ri-alarm-warning-line' },
  fire: { color: '#FF4560', icon: 'ri-alarm-warning-line' },
  emergency: { color: '#FF4560', icon: 'ri-alarm-warning-line' },
  incident: { color: '#FEB019', icon: 'ri-error-warning-line' },
  accident: { color: '#FEB019', icon: 'ri-error-warning-line' },
  inspection: { color: '#008FFB', icon: 'ri-search-eye-line' },
  audit: { color: '#775DD0', icon: 'ri-clipboard-check-line' },
  finding: { color: '#775DD0', icon: 'ri-clipboard-check-line' },
  training: { color: '#00E396', icon: 'ri-graduation-cap-line' },
  certificate: { color: '#00E396', icon: 'ri-graduation-cap-line' },
  correctiveaction: { color: '#00E396', icon: 'ri-checkbox-circle-line' },
  safetypolicy: { color: '#1E88E5', icon: 'ri-file-shield-2-line' },
  policy: { color: '#1E88E5', icon: 'ri-file-shield-2-line' },
  documentuploaded: { color: '#008FFB', icon: 'ri-file-upload-line' },
  documentdeleted: { color: '#FF4560', icon: 'ri-file-delete-line' },
  firstaidexpired: { color: '#FF4560', icon: 'ri-first-aid-kit-line' },
  firstaidexpirings: { color: '#FEB019', icon: 'ri-alarm-warning-line' },
  firstaidlowstock: { color: '#FEB019', icon: 'ri-delete-back-2-line' },
}

export const DEFAULT_TYPE_STYLE = { color: '#1E88E5', icon: 'ri-notification-3-line' }

export function getTypeStyle(type: string) {
  const key = type.toLowerCase().replace(/[^a-z]/g, '')

  return TYPE_STYLES[key] ?? DEFAULT_TYPE_STYLE
}

export function getTypeStyleUnread(type: string) {
  const style = getTypeStyle(type)

  return { ...style, icon: style.icon.replace('-line', '-fill') }
}

export const NOTIFICATION_TYPE_OPTIONS = [
  { value: 'evacuation', en: 'Evacuation', ar: 'إخلاء', color: '#FF4560', icon: 'ri-alarm-warning-line' },
  { value: 'fire', en: 'Fire', ar: 'حريق', color: '#FF4560', icon: 'ri-alarm-warning-line' },
  { value: 'emergency', en: 'Emergency', ar: 'طوارئ', color: '#FF4560', icon: 'ri-alarm-warning-line' },
  { value: 'incident', en: 'Incident', ar: 'حادث', color: '#FEB019', icon: 'ri-error-warning-line' },
  { value: 'accident', en: 'Accident', ar: 'إصابة', color: '#FEB019', icon: 'ri-error-warning-line' },
  { value: 'inspection', en: 'Inspection', ar: 'تفتيش', color: '#008FFB', icon: 'ri-search-eye-line' },
  { value: 'audit', en: 'Audit', ar: 'تدقيق', color: '#775DD0', icon: 'ri-clipboard-check-line' },
  { value: 'finding', en: 'Finding', ar: 'ملاحظة', color: '#775DD0', icon: 'ri-clipboard-check-line' },
  { value: 'training', en: 'Training', ar: 'تدريب', color: '#00E396', icon: 'ri-graduation-cap-line' },
  { value: 'certificate', en: 'Certificate', ar: 'شهادة', color: '#00E396', icon: 'ri-graduation-cap-line' },
  { value: 'correctiveaction', en: 'Corrective Action', ar: 'إجراء تصحيحي', color: '#00E396', icon: 'ri-checkbox-circle-line' },
  { value: 'safetypolicy', en: 'Safety Policy', ar: 'سياسة السلامة', color: '#1E88E5', icon: 'ri-file-shield-2-line' },
  { value: 'policy', en: 'Policy', ar: 'سياسة', color: '#1E88E5', icon: 'ri-file-shield-2-line' },
  { value: 'documentuploaded', en: 'Document Uploaded', ar: 'مستند مرفوع', color: '#008FFB', icon: 'ri-file-upload-line' },
  { value: 'documentdeleted', en: 'Document Deleted', ar: 'مستند محذوف', color: '#FF4560', icon: 'ri-file-delete-line' },
  { value: 'firstaidexpired', en: 'First Aid Expired', ar: 'إسعافات منتهية', color: '#FF4560', icon: 'ri-first-aid-kit-line' },
  { value: 'firstaidexpirings', en: 'First Aid Expiring', ar: 'إسعافات وشيكة', color: '#FEB019', icon: 'ri-alarm-warning-line' },
  { value: 'firstaidlowstock', en: 'Low Stock Alert', ar: 'تنبيه مخزون منخفض', color: '#FEB019', icon: 'ri-delete-back-2-line' }
]

export const parseNotificationData = (dataStr: string): NotificationData => {
  try {
    return JSON.parse(dataStr)
  } catch {
    return {}
  }
}
