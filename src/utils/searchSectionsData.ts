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
    id: 'analytics',
    name: 'Analytics',
    url: '/dashboards/analytics',
    icon: 'ri-bar-chart-line',
    shortcut: '⌘1'
  },
  {
    id: 'crm',
    name: 'CRM',
    url: '/apps/crm',
    icon: 'ri-customer-service-line',
    shortcut: '⌘2'
  },
  {
    id: 'ecommerce',
    name: 'eCommerce',
    url: '/apps/ecommerce',
    icon: 'ri-shopping-cart-line',
    shortcut: '⌘3'
  },
  {
    id: 'user-list',
    name: 'User List',
    url: '/apps/user/list',
    icon: 'ri-user-line',
    shortcut: '⌘4'
  },
  {
    id: 'apps',
    name: 'Apps',
    url: '/apps',
    icon: 'ri-apps-line',
    shortcut: '⌘5'
  },
  {
    id: 'calendar',
    name: 'Calendar',
    url: '/apps/calendar',
    icon: 'ri-calendar-line',
    shortcut: '⌘6'
  },
  {
    id: 'invoice-list',
    name: 'Invoice List',
    url: '/apps/invoice/list',
    icon: 'ri-file-list-line',
    shortcut: '⌘7'
  },
  {
    id: 'roles-permissions',
    name: 'Roles & Permissions',
    url: '/apps/roles',
    icon: 'ri-lock-line',
    shortcut: '⌘8'
  },
  {
    id: 'pages',
    name: 'Pages',
    url: '/pages',
    icon: 'ri-file-line',
    shortcut: '⌘9'
  },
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
  },
  {
    id: 'pricing',
    name: 'Pricing',
    url: '/pages/pricing',
    icon: 'ri-price-tag-line'
  },
  {
    id: 'faq',
    name: 'FAQ',
    url: '/pages/faq',
    icon: 'ri-question-line'
  },
  {
    id: 'forms-layouts',
    name: 'Form Layouts',
    url: '/forms/form-layouts',
    icon: 'ri-layout-line'
  },
  {
    id: 'form-validation',
    name: 'Form Validation',
    url: '/forms/form-validation',
    icon: 'ri-checkbox-circle-line'
  },
  {
    id: 'form-wizard',
    name: 'Form Wizard',
    url: '/forms/form-wizard',
    icon: 'ri-magic-line'
  },
  {
    id: 'apex-charts',
    name: 'Apex Charts',
    url: '/charts/apex-charts',
    icon: 'ri-line-chart-line'
  }
]

// EHSS Modules data - links to listing pages with containing pages
export const ehssModules: ModuleItem[] = [
  {
    id: 'master-data-compliance',
    name: 'Master Data & Compliance',
    url: '/master-data-compliance-management/company-info',
    icon: 'ri-database-2-line',
    description: 'Company info, safety policies, licenses, contracts',
    pages: [
      { label: 'Company Info', href: '/master-data-compliance-management/company-info', icon: 'ri-building-line' },
      { label: 'Safety Policy', href: '/master-data-compliance-management/safety-policy', icon: 'ri-shield-check-line' },
      { label: 'Licenses', href: '/master-data-compliance-management/licenses', icon: 'ri-file-list-line' },
      { label: 'Contracts', href: '/master-data-compliance-management/contracts', icon: 'ri-file-text-line' }
    ]
  },
  {
    id: 'operations-safety',
    name: 'Operations & Safety',
    url: '/operations-safety/work-permits',
    icon: 'ri-safe-2-line',
    description: 'Work permits, inspections, audits, EHS management',
    pages: [
      { label: 'Work Permits', href: '/operations-safety/work-permits', icon: 'ri-file-check-line' },
      { label: 'Inspection', href: '/operations-safety/inspection', icon: 'ri-search-eye-line' },
      { label: 'Audit', href: '/operations-safety/audit', icon: 'ri-clipboard-line' },
      { label: 'EHS Management', href: '/operations-safety/ehs-management', icon: 'ri-leaf-line' }
    ]
  },
  {
    id: 'incidents-investigation',
    name: 'Incidents & Investigation',
    url: '/incidents/dashboard',
    icon: 'ri-error-warning-line',
    description: 'Incident reporting, investigation, corrective actions',
    pages: [
      { label: 'Dashboard', href: '/incidents/dashboard', icon: 'ri-dashboard-line' },
      { label: 'Report Incident', href: '/incidents/report', icon: 'ri-alert-line' },
      { label: 'Investigation', href: '/incidents/investigation', icon: 'ri-search-line' },
      { label: 'Corrective Actions', href: '/incidents/corrective-actions', icon: 'ri-refresh-line' }
    ]
  },
  {
    id: 'training-capacity',
    name: 'Training & Capacity',
    url: '/training/dashboard',
    icon: 'ri-building-2-line',
    description: 'Training programs, sessions, certificates',
    pages: [
      { label: 'Dashboard', href: '/training/dashboard', icon: 'ri-dashboard-line' },
      { label: 'Training Programs', href: '/training/programs', icon: 'ri-book-read-line' },
      { label: 'Training Sessions', href: '/training/sessions', icon: 'ri-presentation-line' },
      { label: 'Certificates', href: '/training/certificates', icon: 'ri-medal-line' }
    ]
  },
  {
    id: 'reports-analytics',
    name: 'Reports & Analytics',
    url: '/reports-analytics/operational-reports',
    icon: 'ri-file-ai-2-line',
    description: 'Operational reports, incident reports, dashboards',
    pages: [
      { label: 'Operational Reports', href: '/reports-analytics/operational-reports', icon: 'ri-file-chart-line' },
      { label: 'Incident Reports', href: '/reports-analytics/incident-reports', icon: 'ri-file-alert-line' },
      { label: 'Dashboards', href: '/reports-analytics/dashboards', icon: 'ri-dashboard-3-line' },
      { label: 'Analytics', href: '/reports-analytics/analytics', icon: 'ri-bar-chart-box-line' }
    ]
  },
  {
    id: 'risk-management',
    name: 'Risk Management',
    url: '/risk-management/risk-listing',
    icon: 'ri-asterisk',
    description: 'Risk register, hazard identification, job risk analysis',
    pages: [
      { label: 'Risk Register', href: '/risk-management/risk-register', icon: 'ri-list-check' },
      { label: 'Risk Listing', href: '/risk-management/risk-listing', icon: 'ri-list-unordered' },
      { label: 'Hazard Identification', href: '/risk-management/hazard-identification', icon: 'ri-alert-line' },
      { label: 'Job Risk Analysis', href: '/risk-management/job-risk-analysis', icon: 'ri-search-eye-line' }
    ]
  },
  {
    id: 'first-aid',
    name: 'First Aid',
    url: '/first-aid/dashboard',
    icon: 'ri-first-aid-kit-line',
    description: 'First aid boxes, alerts, emergency response',
    pages: [
      { label: 'Dashboard', href: '/first-aid/dashboard', icon: 'ri-dashboard-line' },
      { label: 'First Aid Boxes', href: '/first-aid/boxes', icon: 'ri-inbox-line' },
      { label: 'Alerts', href: '/first-aid/alerts', icon: 'ri-notification-3-line' },
      { label: 'Emergency Response', href: '/first-aid/emergency-response', icon: 'ri-ambulance-line' }
    ]
  },
  {
    id: 'document-library',
    name: 'Document Library',
    url: '/document-library',
    icon: 'ri-book-open-line',
    description: 'Document management, categories, library dashboard',
    pages: [
      { label: 'Library Dashboard', href: '/document-library/dashboard', icon: 'ri-dashboard-line' },
      { label: 'Document Management', href: '/document-library/management', icon: 'ri-folder-settings-line' },
      { label: 'Categories', href: '/document-library/categories', icon: 'ri-folder-line' },
      { label: 'Search Documents', href: '/document-library/search', icon: 'ri-search-line' }
    ]
  },
  {
    id: 'admin-monitoring',
    name: 'Admin & Monitoring',
    url: '/admin-tasks',
    icon: 'ri-shield-keyhole-line',
    description: 'Cross-module task tracking, admin monitoring',
    pages: [
      { label: 'Task Tracking', href: '/admin-tasks', icon: 'ri-radar-line' }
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
    'analytics': { en: 'Analytics', ar: 'التحليلات' },
    'crm': { en: 'CRM', ar: 'إدارة علاقات العملاء' },
    'ecommerce': { en: 'eCommerce', ar: 'التجارة الإلكترونية' },
    'user-list': { en: 'User List', ar: 'قائمة المستخدمين' },
    'apps': { en: 'Apps', ar: 'التطبيقات' },
    'calendar': { en: 'Calendar', ar: 'التقويم' },
    'invoice-list': { en: 'Invoice List', ar: 'قائمة الفواتير' },
    'roles-permissions': { en: 'Roles & Permissions', ar: 'الأدوار والصلاحيات' },
    'pages': { en: 'Pages', ar: 'الصفحات' },
    'user-profile': { en: 'User Profile', ar: 'ملف المستخدم' },
    'account-settings': { en: 'Account Settings', ar: 'إعدادات الحساب' },
    'pricing': { en: 'Pricing', ar: 'الأسعار' },
    'faq': { en: 'FAQ', ar: 'الأسئلة الشائعة' },
    'forms-layouts': { en: 'Form Layouts', ar: 'تخطيطات النماذج' },
    'form-validation': { en: 'Form Validation', ar: 'التحقق من النماذج' },
    'form-wizard': { en: 'Form Wizard', ar: 'معالج النماذج' },
    'apex-charts': { en: 'Apex Charts', ar: 'مخططات Apex' }
  }
  
  return translations[id]?.[locale] || null
}

const getLocalizedModuleName = (id: string, locale: string): string | null => {
  const translations: Record<string, Record<string, string>> = {
    'master-data-compliance': { en: 'Master Data & Compliance', ar: 'البيانات الأساسية والامتثال' },
    'operations-safety': { en: 'Operations & Safety', ar: 'العمليات والسلامة' },
    'incidents-investigation': { en: 'Incidents & Investigation', ar: 'الحوادث والتحقيقات' },
    'training-capacity': { en: 'Training & Capacity', ar: 'التدريب والقدرات' },
    'reports-analytics': { en: 'Reports & Analytics', ar: 'التقارير والتحليلات' },
    'risk-management': { en: 'Risk Management', ar: 'إدارة المخاطر' },
    'first-aid': { en: 'First Aid', ar: 'الإسعافات الأولية' },
    'document-library': { en: 'Document Library', ar: 'مكتبة المستندات' },
    'admin-monitoring': { en: 'Admin & Monitoring', ar: 'الإدارة والمراقبة' }
  }
  
  return translations[id]?.[locale] || null
}

const getLocalizedModuleDescription = (id: string, locale: string): string | null => {
  const translations: Record<string, Record<string, string>> = {
    'master-data-compliance': { 
      en: 'Company info, safety policies, licenses, contracts', 
      ar: 'معلومات الشركة، سياسات السلامة، التراخيص، العقود' 
    },
    'operations-safety': { 
      en: 'Work permits, inspections, audits, EHS management', 
      ar: 'تصاريح العمل، الفحوص، التدقيق، إدارة البيئة والصحة والسلامة' 
    },
    'incidents-investigation': { 
      en: 'Incident reporting, investigation, corrective actions', 
      ar: 'الإبلاغ عن الحوادث، التحقيق، الإجراءات التصحيحية' 
    },
    'training-capacity': { 
      en: 'Training programs, attendance, certificates, evaluation', 
      ar: 'برامج التدريب، الحضور، الشهادات، التقييم' 
    },
    'reports-analytics': { 
      en: 'Operational reports, incident reports, dashboards', 
      ar: 'التقارير التشغيلية، تقارير الحوادث، لوحات المعلومات' 
    },
    'risk-management': { 
      en: 'Risk register, hazard identification, job risk analysis', 
      ar: 'سجل المخاطر، تحديد المخاطر، تحليل مخاطر الوظائف' 
    },
    'first-aid': { 
      en: 'First aid boxes, alerts, emergency response', 
      ar: 'صناديق الإسعافات الأولية، التنبيهات، الاستجابة الطارئة' 
    },
    'document-library': { 
      en: 'Document management, categories, library dashboard', 
      ar: 'إدارة المستندات، الفئات، لوحة مكتبة التحكم' 
    },
    'admin-monitoring': { 
      en: 'Cross-module task tracking, admin monitoring', 
      ar: 'تتبع المهام عبر الوحدات، المراقبة الإدارية' 
    }
  }
  
  return translations[id]?.[locale] || null
}
