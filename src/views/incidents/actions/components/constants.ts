export const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

export const CAPA_STATUSES = [
  { id: 0, nameEn: 'New', nameAr: 'جديدة', color: '#22c55e' },
  { id: 1, nameEn: 'Assigned', nameAr: 'مسندة', color: '#3b82f6' },
  { id: 2, nameEn: 'In Progress', nameAr: 'قيد التنفيذ', color: '#f59e0b' },
  { id: 3, nameEn: 'Waiting Approval', nameAr: 'بانتظار الموافقة', color: '#8b5cf6' },
  { id: 4, nameEn: 'Completed', nameAr: 'منجزة', color: '#10b981' },
  { id: 5, nameEn: 'Rejected', nameAr: 'مرفوضة', color: '#ef4444' }
]

export const ACTION_TYPES = [
  { id: 1, nameEn: 'Elimination', nameAr: '1. الإزالة (الحلول التصحيحية للخطر)' },
  { id: 2, nameEn: 'Substitution', nameAr: '2. الاستبدال' },
  { id: 3, nameEn: 'Engineering Solution', nameAr: '3. الحل الهندسي' },
  { id: 4, nameEn: 'Administrative Solution', nameAr: '4. الحل الإداري' },
  { id: 5, nameEn: 'PPE', nameAr: '5. حلول أدوات الوقاية الشخصية (PPE)' }
]

export const INPUT_HEIGHT = 40

export const getPriorityColor = (priority: string | number) =>
  PRIORITIES.find(p => p.id === Number(priority))?.color || 'default'

export const getPriorityLocalName = (priorityId: string | number, locale: string) => {
  const p = PRIORITIES.find(p => p.id === Number(priorityId))

  return p ? (locale === 'ar' ? p.nameAr : p.nameEn) : String(priorityId)
}

export const getStatusColor = (status: number): string =>
  CAPA_STATUSES.find(s => s.id === status)?.color || '#6b7280'

export const getStatusLocalName = (statusId: number | string, locale: string) => {
  const s = CAPA_STATUSES.find(c => c.id === Number(statusId))

  return s ? (locale === 'ar' ? s.nameAr : s.nameEn) : String(statusId)
}

export const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})
