export const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

export const CAPA_STATUSES = [
  { id: 0, nameEn: 'New', nameAr: 'جديد' },
  { id: 1, nameEn: 'Assigned', nameAr: 'مسند' },
  { id: 2, nameEn: 'In Progress', nameAr: 'قيد التنفيذ' },
  { id: 3, nameEn: 'Waiting Approval', nameAr: 'انتظار الموافقة' },
  { id: 4, nameEn: 'Approved', nameAr: 'تمت الموافقة' },
  { id: 5, nameEn: 'Rejected', nameAr: 'مرفوض' },
  { id: 6, nameEn: 'Closed', nameAr: 'مغلق' }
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

export const getStatusColor = (status: number) => {
  const map: Record<number, string> = {
    0: 'success',
    1: 'success',
    2: 'info',
    3: 'primary',
    4: 'success',
    5: 'error',
    6: 'default'
  }

  return (map[status] || 'default') as any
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
