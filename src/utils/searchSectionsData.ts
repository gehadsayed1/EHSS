// Popular Searches and Modules data for enhanced search functionality

export interface PopularSearchItem {
  id: string
  name: string
  url: string
  icon: string
  shortcut?: string
}

export interface ModuleItem {
  id: string
  name: string
  url: string
  icon: string
  description?: string
  pages?: {
    label: string
    href: string
    icon: string
  }[]
}

// Popular Searches data
export const popularSearches: PopularSearchItem[] = [
  {
    id: 'user-profile',
    name: 'User Profile',
    url: '/pages/user-profile',
    icon: 'ri-user-settings-line',
    shortcut: '⌘0'
  },
  {
    id: 'account-settings',
    name: 'Account Settings',
    url: '/pages/account-settings',
    icon: 'ri-settings-3-line'
  }
]

// EHSS Modules data - links to listing pages with containing pages
export const ehssModules: ModuleItem[] = [
  // ── Operations & Safety children (15) ─────────────────────────────────────────
  {
    id: 'work-permits',
    name: 'Work Permits',
    url: '/operations-safety/work-permits',
    icon: 'ri-file-check-line',
    description: 'Work permit issuance, templates, types',
    pages: [
      { label: 'Work Permits', href: '/operations-safety/work-permits', icon: 'ri-list-check' },
      { label: 'Templates', href: '/work-permits/templates', icon: 'ri-file-list-3-line' },
      { label: 'Types', href: '/work-permits/types', icon: 'ri-price-tag-3-line' }
    ]
  },
  {
    id: 'inspection',
    name: 'Inspection',
    url: '/operations-safety/inspections',
    icon: 'ri-file-search-line',
    description: 'Inspections, checklists, corrective lists',
    pages: [
      { label: 'Inspection List', href: '/operations-safety/inspections', icon: 'ri-search-line' },
      { label: 'Corrective Lists', href: '/operations-safety/corrective-lists', icon: 'ri-list-check-2' },
      { label: 'Statistics', href: '/operations-safety/inspections-statistics', icon: 'ri-bar-chart-grouped-line' }
    ]
  },
  {
    id: 'audit-review',
    name: 'Audit & Review',
    url: '/operations-safety/audits',
    icon: 'ri-file-search-line',
    description: 'Audits, findings, templates, statistics',
    pages: [
      { label: 'Audits', href: '/operations-safety/audits', icon: 'ri-clipboard-line' },
      { label: 'Audit Types', href: '/operations-safety/audits/settings', icon: 'ri-price-tag-3-line' },
      { label: 'Templates', href: '/operations-safety/audits/templates', icon: 'ri-file-list-3-line' },
      { label: 'Findings', href: '/operations-safety/audits/findings', icon: 'ri-list-check' },
      { label: 'Statistics', href: '/operations-safety/audits/statistics', icon: 'ri-bar-chart-grouped-line' }
    ]
  },
  {
    id: 'incidents-investigation',
    name: 'Incidents & Investigation',
    url: '/incidents',
    icon: 'ri-error-warning-line',
    description: 'Incident reporting, investigation, corrective actions',
    pages: [
      { label: 'Incident List', href: '/incidents', icon: 'ri-list-check' },
      { label: 'Corrective Actions', href: '/incidents/actions', icon: 'ri-tools-line' },
      { label: 'Dashboard', href: '/incidents/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'risk-management',
    name: 'Risks',
    url: '/risk-management/risk-listing',
    icon: 'ri-asterisk',
    description: 'Risk register, hazard identification, controls, statistics',
    pages: [
      { label: 'Risk Register', href: '/risk-management/risk-listing', icon: 'ri-file-list-3-line' },
      { label: 'Job Risk Analysis', href: '/risk-management/job-risk-analysis', icon: 'ri-search-eye-line' },
      { label: 'Hazard Identification', href: '/risk-management/hazard-identification', icon: 'ri-alert-line' },
      { label: 'Controls Management', href: '/risk-management/controls-management', icon: 'ri-settings-3-line' },
      { label: 'Statistics', href: '/risk-management/statistics', icon: 'ri-pie-chart-line' }
    ]
  },
  {
    id: 'environmental',
    name: 'EHS Management',
    url: '/operations-safety/environmental-cases',
    icon: 'ri-plant-line',
    description: 'Environmental cases, EHS dashboard, templates',
    pages: [
      { label: 'Environmental Cases', href: '/operations-safety/environmental-cases', icon: 'ri-leaf-line' },
      { label: 'EHS Dashboard', href: '/environmental/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'confined-spaces',
    name: 'Confined Spaces',
    url: '/operations-safety/confined-spaces',
    icon: 'ri-door-closed-line',
    description: 'Confined space permits, statistics dashboard',
    pages: [
      { label: 'Confined Spaces', href: '/operations-safety/confined-spaces', icon: 'ri-list-check' },
      { label: 'Statistics', href: '/confined-space/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'evacuation',
    name: 'Evacuation and Emergency',
    url: '/operations-safety/evacuations',
    icon: 'ri-run-line',
    description: 'Evacuation plans, templates, team assignments',
    pages: [
      { label: 'Evacuations', href: '/operations-safety/evacuations', icon: 'ri-list-check' },
      { label: 'Templates', href: '/evacuation/templates', icon: 'ri-file-list-3-line' },
      { label: 'Dashboard', href: '/evacuation/dashboard', icon: 'ri-dashboard-line' },
      { label: 'Team Assignments', href: '/evacuation/team-assignments', icon: 'ri-team-line' }
    ]
  },
  {
    id: 'equipment-management',
    name: 'Equipment Management',
    url: '/operations-safety/equipment',
    icon: 'ri-tools-fill',
    description: 'Equipment, inspections, PPMs, calibrations',
    pages: [
      { label: 'Equipment', href: '/operations-safety/equipment', icon: 'ri-tools-line' },
      { label: 'Inspections', href: '/operations-safety/equipment/inspections', icon: 'ri-file-search-line' },
      { label: 'PPMs', href: '/operations-safety/equipment/ppms', icon: 'ri-settings-3-line' },
      { label: 'Calibrations', href: '/operations-safety/equipment/calibrations', icon: 'ri-scales-line' },
      { label: 'Dashboard', href: '/operations-safety/equipment/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'reports-analytics',
    name: 'Reports & Analytics',
    url: '/reports/reports-list',
    icon: 'ri-file-chart-line',
    description: 'Reports, templates, schedules, KPIs',
    pages: [
      { label: 'Reports List', href: '/reports/reports-list', icon: 'ri-file-list-3-line' },
      { label: 'Generate Report', href: '/reports/generate', icon: 'ri-add-circle-line' },
      { label: 'Templates', href: '/reports/templates', icon: 'ri-file-settings-line' },
      { label: 'Schedules', href: '/reports/schedules', icon: 'ri-calendar-schedule-line' },
      { label: 'KPIs', href: '/reports/kpis', icon: 'ri-bar-chart-line' },
      { label: 'Prebuilt', href: '/reports/prebuilt', icon: 'ri-download-cloud-line' },
      { label: 'Dashboard', href: '/reports/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'safety-tasks',
    name: 'Safety Tasks Evaluation',
    url: '/task',
    icon: 'ri-task-line',
    description: 'Task management, ratings, performance evaluation',
    pages: [
      { label: 'Tasks', href: '/task', icon: 'ri-list-check' },
      { label: 'My Ratings', href: '/task/ratings', icon: 'ri-star-line' },
      { label: 'Dashboard', href: '/task/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'first-aid',
    name: 'First Aid',
    url: '/first-aid/boxes',
    icon: 'ri-first-aid-kit-line',
    description: 'First aid boxes, items, alerts, dashboard',
    pages: [
      { label: 'First Aid Boxes', href: '/first-aid/boxes', icon: 'ri-inbox-line' },
      { label: 'Items', href: '/first-aid/items', icon: 'ri-medicine-bottle-line' },
      { label: 'Alerts', href: '/first-aid/alerts', icon: 'ri-notification-3-line' },
      { label: 'Dashboard', href: '/first-aid/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'niosh',
    name: 'NIOSH Lifting Analysis',
    url: '/niosh',
    icon: 'ri-bar-chart-line',
    description: 'NIOSH lifting analysis, ergonomic assessments',
    pages: [
      { label: 'Lifting Analyses', href: '/niosh', icon: 'ri-list-check-2' }
    ]
  },
  {
    id: 'training-capacity',
    name: 'Training & Capacity Building',
    url: '/training/programs',
    icon: 'ri-building-2-line',
    description: 'Training programs, sessions, certificates, record',
    pages: [
      { label: 'Training Programs', href: '/training/programs', icon: 'ri-book-read-line' },
      { label: 'Training Planning', href: '/training/plans', icon: 'ri-calendar-event-line' },
      { label: 'Sessions', href: '/training/sessions', icon: 'ri-presentation-line' },
      { label: 'Certificates', href: '/training/certificates', icon: 'ri-medal-line' },
      { label: 'My Training Record', href: '/training/employees/me/record', icon: 'ri-user-star-line' },
      { label: 'Dashboard', href: '/training/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'observation',
    name: 'Observation',
    url: '/observation',
    icon: 'ri-eye-line',
    description: 'Employee observations, observation dashboard',
    pages: [
      { label: 'Employee Observations', href: '/observation', icon: 'ri-list-check' },
      { label: 'Dashboard', href: '/observation/dashboard', icon: 'ri-dashboard-line' }
    ]
  },

  // ── Standalone modules ────────────────────────────────────────────────────────
  {
    id: 'company-profile',
    name: 'Company Profile',
    url: '/master-data-compliance-management/company-info',
    icon: 'ri-dashboard-3-line',
    description: 'Company info, safety policy, structure, employees, departments',
    pages: [
      { label: 'Company Info', href: '/master-data-compliance-management/company-info', icon: 'ri-dashboard-3-line' },
      { label: 'Safety Policy', href: '/master-data-compliance-management/safety-policy', icon: 'ri-shield-check-line' },
      { label: 'Safety Structure', href: '/master-data-compliance-management/safety-structure', icon: 'ri-organization-chart' },
      { label: 'Licenses', href: '/master-data-compliance-management/licenses', icon: 'ri-file-shield-2-line' },
      { label: 'Contracts', href: '/master-data-compliance-management/contracts', icon: 'ri-file-text-line' },
      { label: 'External Entities', href: '/master-data-compliance-management/external-entities', icon: 'ri-community-line' },
      { label: 'Employees', href: '/master-data-compliance-management/employees', icon: 'ri-team-line' },
      { label: 'Departments & Sites', href: '/master-data-compliance-management/departments-sites', icon: 'ri-building-4-line' },
      { label: 'Users & Permissions', href: '/master-data-compliance-management/users-permissions', icon: 'ri-user-3-line' }
    ]
  },
  {
    id: 'spi',
    name: 'Service Performance Indicators',
    url: '/spi',
    icon: 'ri-donut-chart-line',
    description: 'SPI Dashboard, accident rate, LTIR, LTIFR',
    pages: [
      { label: 'SPI Dashboard', href: '/spi', icon: 'ri-dashboard-line' },
      { label: 'Accident Rate', href: '/spi/accident-rate', icon: 'ri-bar-chart-line' },
      { label: 'LTIR', href: '/spi/ltir', icon: 'ri-health-book-line' },
      { label: 'LTIFR', href: '/spi/ltifr', icon: 'ri-line-chart-line' },
      { label: 'Accident Cost Rate', href: '/spi/accident-cost-rate', icon: 'ri-money-dollar-circle-line' }
    ]
  },
  {
    id: 'document-library',
    name: 'Document Library',
    url: '/document-library',
    icon: 'ri-book-open-line',
    description: 'Documents, categories, library dashboard',
    pages: [
      { label: 'Documents', href: '/document-library', icon: 'ri-file-list-line' },
      { label: 'Categories', href: '/document-library/categories', icon: 'ri-folder-line' },
      { label: 'Dashboard', href: '/document-library/dashboard', icon: 'ri-dashboard-line' }
    ]
  },
  {
    id: 'notifications',
    name: 'Notifications',
    url: '/notifications',
    icon: 'ri-notification-3-line',
    description: 'All notifications, send notifications',
    pages: [
      { label: 'All Notifications', href: '/notifications', icon: 'ri-list-check' },
      { label: 'Send Notification', href: '/notifications/compose', icon: 'ri-send-plane-line' }
    ]
  },
  {
    id: 'lookup-management',
    name: 'Lookup Management',
    url: '/lookups',
    icon: 'ri-database-2-line',
    description: 'Lookup tables, reference data management',
    pages: [
      { label: 'Lookups', href: '/lookups', icon: 'ri-list-settings-line' },
      { label: 'Statistics', href: '/lookups/statistics', icon: 'ri-bar-chart-2-line' }
    ]
  },
  {
    id: 'audit-logs',
    name: 'Activity Log',
    url: '/audit-logs/list',
    icon: 'ri-file-list-3-line',
    description: 'Activity logs, audit log dashboard',
    pages: [
      { label: 'Activity Log', href: '/audit-logs/list', icon: 'ri-list-check' },
      { label: 'Dashboard', href: '/audit-logs/dashboard', icon: 'ri-dashboard-line' }
    ]
  }
]

// Helper function to get localized names
export const getLocalizedPopularSearches = (locale: string): PopularSearchItem[] => {
  return popularSearches.map(item => ({
    ...item,
    name: getLocalizedName(item.id, locale) || item.name
  }))
}

export const getLocalizedModules = (locale: string): ModuleItem[] => {
  return ehssModules.map(item => ({
    ...item,
    name: getLocalizedModuleName(item.id, locale) || item.name,
    description: getLocalizedModuleDescription(item.id, locale) || item.description
  }))
}

// Helper functions for localization (can be extended with actual translations)
const getLocalizedName = (id: string, locale: string): string | null => {
  const translations: Record<string, Record<string, string>> = {
    'user-profile': { en: 'User Profile', ar: 'ملف المستخدم' },
    'account-settings': { en: 'Account Settings', ar: 'إعدادات الحساب' }
  }
  
  return translations[id]?.[locale] || null
}

const getLocalizedModuleName = (id: string, locale: string): string | null => {
  const translations: Record<string, Record<string, string>> = {
    'work-permits': { en: 'Work Permits', ar: 'تصاريح العمل' },
    'inspection': { en: 'Inspection', ar: 'الفحص' },
    'audit-review': { en: 'Audit & Review', ar: 'التدقيق والمراجعة' },
    'incidents-investigation': { en: 'Incidents & Investigation', ar: 'الحوادث والتحقيقات' },
    'risk-management': { en: 'Risks', ar: 'المخاطر' },
    'environmental': { en: 'EHS Management', ar: 'إدارة البيئة والصحة والسلامة' },
    'confined-spaces': { en: 'Confined Spaces', ar: 'الأماكن المغلقة' },
    'evacuation': { en: 'Evacuation and Emergency', ar: 'الإخلاء والطوارئ' },
    'equipment-management': { en: 'Equipment Management', ar: 'إدارة المعدات' },
    'reports-analytics': { en: 'Reports & Analytics', ar: 'التقارير والتحليلات' },
    'safety-tasks': { en: 'Safety Tasks Evaluation', ar: 'المهام وتقييم الأداء' },
    'first-aid': { en: 'First Aid', ar: 'الإسعافات الأولية' },
    'niosh': { en: 'NIOSH Lifting Analysis', ar: 'تحليل الرفع الآمن' },
    'training-capacity': { en: 'Training & Capacity Building', ar: 'التدريب وبناء القدرات' },
    'observation': { en: 'Observation', ar: 'الرصد' },
    'company-profile': { en: 'Company Profile', ar: 'الملف التعريفي للشركة' },
    'spi': { en: 'Service Performance Indicators', ar: 'مؤشرات أداء الخدمة' },
    'document-library': { en: 'Document Library', ar: 'مكتبة المستندات' },
    'notifications': { en: 'Notifications', ar: 'الإشعارات' },
    'lookup-management': { en: 'Lookup Management', ar: 'إدارة البيانات المرجعية' },
    'audit-logs': { en: 'Activity Log', ar: 'سجل النشاط' }
  }
  
  return translations[id]?.[locale] || null
}

const getLocalizedModuleDescription = (id: string, locale: string): string | null => {
  const translations: Record<string, Record<string, string>> = {
    'work-permits': {
      en: 'Work permit issuance, templates, types',
      ar: 'إصدار تصاريح العمل، القوالب، الأنواع'
    },
    'inspection': {
      en: 'Inspections, checklists, corrective lists',
      ar: 'الفحوصات، قوائم الفحص، قوائم التصحيح'
    },
    'audit-review': {
      en: 'Audits, findings, templates, statistics',
      ar: 'التدقيق، النتائج، القوالب، الإحصائيات'
    },
    'incidents-investigation': {
      en: 'Incident reporting, investigation, corrective actions',
      ar: 'الإبلاغ عن الحوادث، التحقيق، الإجراءات التصحيحية'
    },
    'risk-management': {
      en: 'Risk register, hazard identification, controls, statistics',
      ar: 'سجل المخاطر، تحديد المخاطر، الضوابط، الإحصائيات'
    },
    'environmental': {
      en: 'Environmental cases, EHS dashboard, templates',
      ar: 'الحالات البيئية، لوحة تحكم البيئة والصحة، القوالب'
    },
    'confined-spaces': {
      en: 'Confined space permits, statistics dashboard',
      ar: 'تصاريح الأماكن المغلقة، لوحة إحصائيات'
    },
    'evacuation': {
      en: 'Evacuation plans, templates, team assignments',
      ar: 'خطط الإخلاء، القوالب، تعيينات الفريق'
    },
    'equipment-management': {
      en: 'Equipment, inspections, PPMs, calibrations',
      ar: 'المعدات، الفحوصات، الصيانة الوقائية، المعايرات'
    },
    'reports-analytics': {
      en: 'Reports, templates, schedules, KPIs',
      ar: 'التقارير، القوالب، الجداول، مؤشرات الأداء'
    },
    'safety-tasks': {
      en: 'Task management, ratings, performance evaluation',
      ar: 'إدارة المهام، التقييمات، تقييم الأداء'
    },
    'first-aid': {
      en: 'First aid boxes, items, alerts, dashboard',
      ar: 'صناديق الإسعافات الأولية، العناصر، التنبيهات'
    },
    'niosh': {
      en: 'NIOSH lifting analysis, ergonomic assessments',
      ar: 'تحليل الرفع الآمن، تقييمات العمل المريح'
    },
    'training-capacity': {
      en: 'Training programs, sessions, certificates, record',
      ar: 'برامج التدريب، الجلسات، الشهادات، السجل'
    },
    'observation': {
      en: 'Employee observations, observation dashboard',
      ar: 'مشاركات العاملين، لوحة تحكم الرصد'
    },
    'company-profile': {
      en: 'Company info, safety policy, structure, employees, departments',
      ar: 'معلومات الشركة، سياسة السلامة، الهيكل، الموظفون'
    },
    'spi': {
      en: 'SPI Dashboard, accident rate, LTIR, LTIFR',
      ar: 'لوحة مؤشرات الأداء، معدل الحوادث'
    },
    'document-library': {
      en: 'Documents, categories, library dashboard',
      ar: 'المستندات، الفئات، لوحة تحكم المكتبة'
    },
    'notifications': {
      en: 'All notifications, send notifications',
      ar: 'جميع الإشعارات، إرسال الإشعارات'
    },
    'lookup-management': {
      en: 'Lookup tables, reference data management',
      ar: 'جداول البيانات المرجعية، إدارة البيانات'
    },
    'audit-logs': {
      en: 'Activity logs, audit log dashboard',
      ar: 'سجلات النشاط، لوحة تحكم سجلات التدقيق'
    }
  }
  
  return translations[id]?.[locale] || null
}
