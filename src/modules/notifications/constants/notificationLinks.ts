export interface LinkTargetOption {
  label: Record<string, string>
  clickUrl: string
  icon?: string
  matchType?: string
}

export const LINK_TARGET_OPTIONS: LinkTargetOption[] = [
  { label: { en: 'None', ar: 'بدون' }, clickUrl: '', icon: 'ri-close-line' },
  { label: { en: 'Dashboard', ar: 'لوحة التحكم' }, clickUrl: '/dashboards/landing', icon: 'ri-dashboard-line' },
  { label: { en: 'Incidents', ar: 'الحوادث' }, clickUrl: '/incidents', icon: 'ri-error-warning-line', matchType: 'incident' },
  { label: { en: 'Risk Register', ar: 'سجل المخاطر' }, clickUrl: '/risk-management/risk-listing', icon: 'ri-bar-chart-box-line', matchType: 'riskassessment' },
  { label: { en: 'Inspections', ar: 'التفتيش' }, clickUrl: '/operations-safety/inspections', icon: 'ri-search-eye-line', matchType: 'inspection' },
  { label: { en: 'Audits', ar: 'التدقيق' }, clickUrl: '/operations-safety/audits', icon: 'ri-clipboard-line', matchType: 'audit' },
  { label: { en: 'Work Permits', ar: 'تصاريح العمل' }, clickUrl: '/operations-safety/work-permits', icon: 'ri-file-list-3-line', matchType: 'permit' },
  { label: { en: 'Confined Space', ar: 'الأماكن المغلقة' }, clickUrl: '/confined-space/dashboard', icon: 'ri-door-open-line' },
  { label: { en: 'Environmental Cases', ar: 'الحالات البيئية' }, clickUrl: '/environmental/dashboard', icon: 'ri-plant-line', matchType: 'environmental' },
  { label: { en: 'Equipment', ar: 'المعدات' }, clickUrl: '/equipment/dashboard', icon: 'ri-tools-line' },
  { label: { en: 'First Aid Boxes', ar: 'صناديق الإسعافات' }, clickUrl: '/first-aid/dashboard', icon: 'ri-first-aid-kit-line', matchType: 'firstaidexpired' },
  { label: { en: 'Evacuation Drills', ar: 'تدريبات الإخلاء' }, clickUrl: '/evacuation/dashboard', icon: 'ri-alarm-warning-line', matchType: 'evacuation' },
  { label: { en: 'Reports', ar: 'التقارير' }, clickUrl: '/reports/reports-list', icon: 'ri-file-chart-line' },
  { label: { en: 'Document Library', ar: 'مكتبة المستندات' }, clickUrl: '/document-library', icon: 'ri-folder-2-line' },
  { label: { en: 'Training', ar: 'التدريب' }, clickUrl: '/training/dashboard', icon: 'ri-graduation-cap-line', matchType: 'training' },
  { label: { en: 'Tasks', ar: 'المهام' }, clickUrl: '/task', icon: 'ri-task-line', matchType: 'correctiveaction' },
  { label: { en: 'Observations', ar: 'الملاحظات' }, clickUrl: '/observation', icon: 'ri-eye-line' },
  { label: { en: 'NIOSH Analysis', ar: 'تحليل NIOSH' }, clickUrl: '/niosh', icon: 'ri-calculator-line' }
]
