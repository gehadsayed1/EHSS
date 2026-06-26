import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo, CompanyGovernanceStatistics } from '@/server/queries/companyQueries'

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

// ── Types ──────────────────────────────────────────────────────────────────────

export interface SimpleField {
  key: string | string[]
  label: string
  labelAr: string
}

export interface ModuleKpiField extends SimpleField {
  scopes: ('executive' | 'landing')[]
}

export interface ComputedField {
  label: string
  labelAr: string
  category?: string
  categoryAr?: string
  compute: (s: AllDashboardStatistics) => string | number
}

export interface HealthScoreField extends ComputedField {
  scopes: ('executive' | 'landing')[]
  dataSource: string
  dataSourceAr: string
}

export interface ModuleKpiGroup {
  moduleKey: string
  label: string
  labelAr: string
  color: string
  fields: ModuleKpiField[]
  computed?: ComputedField[]
}

// ── Company Info Fields ─────────────────────────────────────────────────────────

export const COMPANY_INFO_FIELDS: SimpleField[] = [
  { key: ['commercialRegister'], label: 'Commercial Register', labelAr: 'السجل التجاري' },
  { key: ['taxNumber'], label: 'Tax Number', labelAr: 'الرقم الضريبي' },
  { key: ['industrialLicense'], label: 'Industrial License', labelAr: 'الرخصة الصناعية' },
  { key: ['name'], label: 'Name (EN)', labelAr: 'الاسم (إنجليزي)' },
  { key: ['nameAr'], label: 'Name (AR)', labelAr: 'الاسم (عربي)' },
  { key: ['activityName', 'activityNameAr'], label: 'Activity', labelAr: 'النشاط' },
  { key: ['phoneNumber', 'phone'], label: 'Phone', labelAr: 'الهاتف' },
  { key: ['email'], label: 'Email', labelAr: 'البريد الإلكتروني' },
  { key: ['website'], label: 'Website', labelAr: 'الموقع الإلكتروني' },
  { key: ['cityName', 'cityNameAr'], label: 'City', labelAr: 'المدينة' },
  { key: ['regionName', 'regionNameAr'], label: 'Region', labelAr: 'المنطقة' },
  { key: ['address', 'addressAr'], label: 'Address', labelAr: 'العنوان' },
  { key: ['postalCode'], label: 'Postal Code', labelAr: 'الرمز البريدي' },
  { key: ['employeeCount', 'totalEmployees'], label: 'Employees', labelAr: 'الموظفين' }
]

// ── Module KPI Config: ALL 15 domains ──────────────────────────────────────────

export const MODULE_KPI_GROUPS: ModuleKpiGroup[] = [
  {
    moduleKey: 'risk', label: 'Risk', labelAr: 'المخاطر', color: '#FF4560',
    fields: [
      { key: 'totalRisks', label: 'Total Risks', labelAr: 'إجمالي المخاطر', scopes: ['executive', 'landing'] },
      { key: 'openRisks', label: 'Open', labelAr: 'مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressRisks', label: 'In Progress', labelAr: 'قيد التقدم', scopes: ['landing'] },
      { key: 'monitoredRisks', label: 'Monitored', labelAr: 'مراقبة', scopes: ['landing'] },
      { key: 'closedRisks', label: 'Closed', labelAr: 'مغلقة', scopes: ['landing'] },
      { key: 'lowRisks', label: 'Low', labelAr: 'منخفضة', scopes: ['landing'] },
      { key: 'mediumRisks', label: 'Medium', labelAr: 'متوسطة', scopes: ['landing'] },
      { key: 'highRisks', label: 'High', labelAr: 'عالية', scopes: ['executive', 'landing'] },
      { key: 'veryHighRisks', label: 'Very High', labelAr: 'عالية جداً', scopes: ['executive', 'landing'] },
      { key: 'totalHazards', label: 'Total Hazards', labelAr: 'إجمالي المخاطر', scopes: ['executive', 'landing'] },
      { key: 'totalControls', label: 'Total Controls', labelAr: 'إجمالي الضوابط', scopes: ['executive', 'landing'] },
      { key: 'verifiedControls', label: 'Verified Controls', labelAr: 'ضوابط موثقة', scopes: ['executive', 'landing'] }
    ],
    computed: [
      { label: 'Total JSAs', labelAr: 'إجمالي تحليل السلامة', compute: s => n(s.risk?.totalJSAs) },
      { label: 'Approved JSAs', labelAr: 'تحليل سلامة معتمد', compute: s => n(s.risk?.approvedJSAs) }
    ]
  },
  {
    moduleKey: 'incident', label: 'Incident', labelAr: 'الحوادث', color: '#FEB019',
    fields: [
      { key: 'totalIncidents', label: 'Total Incidents', labelAr: 'إجمالي الحوادث', scopes: ['executive', 'landing'] },
      { key: 'openIncidents', label: 'Open', labelAr: 'مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'closedIncidents', label: 'Closed', labelAr: 'مغلقة', scopes: ['executive', 'landing'] },
      { key: 'underInvestigation', label: 'Under Investigation', labelAr: 'قيد التحقيق', scopes: ['landing'] },
      { key: 'pendingCompletion', label: 'Pending Completion', labelAr: 'بانتظار الإكمال', scopes: ['landing'] },
      { key: 'accidents', label: 'Accidents', labelAr: 'حوادث', scopes: ['executive', 'landing'] },
      { key: 'incidents', label: 'Incidents (non-accident)', labelAr: 'حوادث (غير إصابة)', scopes: ['landing'] },
      { key: 'nearMisses', label: 'Near Misses', labelAr: 'حوادث وشيكة', scopes: ['executive', 'landing'] },
      { key: 'totalInjuries', label: 'Total Injuries', labelAr: 'إجمالي الإصابات', scopes: ['executive', 'landing'] },
      { key: 'seriousInjuries', label: 'Serious Injuries', labelAr: 'إصابات خطيرة', scopes: ['landing'] },
      { key: 'minorInjuries', label: 'Minor Injuries', labelAr: 'إصابات بسيطة', scopes: ['landing'] },
      { key: 'firstAidCases', label: 'First Aid Cases', labelAr: 'حالات إسعاف أولي', scopes: ['landing'] },
      { key: 'fatalities', label: 'Fatalities', labelAr: 'وفيات', scopes: ['executive', 'landing'] },
      { key: 'investigationsOpen', label: 'Open Investigations', labelAr: 'تحقيقات مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'correctiveActionsOpen', label: 'Open Corrective Actions', labelAr: 'إجراءات تصحيحية مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'averageClosureDays', label: 'Avg Closure Days', labelAr: 'متوسط أيام الإغلاق', scopes: ['executive', 'landing'] }
    ],
    computed: [
      { label: 'Investigation Rate %', labelAr: 'نسبة التحقيق', compute: s => n(s.incident?.investigationRate) },
      { label: 'Employee Injuries', labelAr: 'إصابات الموظفين', compute: s => n(s.incident?.employeeInjuries) },
      { label: 'Non-Employee Injuries', labelAr: 'إصابات غير الموظفين', compute: s => n(s.incident?.nonEmployeeInjuries) }
    ]
  },
  {
    moduleKey: 'task', label: 'Task', labelAr: 'المهام', color: '#008FFB',
    fields: [
      { key: 'totalTasks', label: 'Total Tasks', labelAr: 'إجمالي المهام', scopes: ['executive', 'landing'] },
      { key: 'inProgressCount', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['executive', 'landing'] },
      { key: 'completedCount', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'approvedCount', label: 'Approved', labelAr: 'معتمدة', scopes: ['executive', 'landing'] },
      { key: 'overdueCount', label: 'Overdue', labelAr: 'متأخرة', scopes: ['executive', 'landing'] },
      { key: 'averageCompletionDays', label: 'Avg Completion Days', labelAr: 'متوسط أيام الإكمال', scopes: ['executive', 'landing'] },
      { key: 'approvalRate', label: 'Approval Rate %', labelAr: 'نسبة الاعتماد', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'training', label: 'Training', labelAr: 'التدريب', color: '#00E396',
    fields: [
      { key: 'totalPrograms', label: 'Total Programs', labelAr: 'إجمالي البرامج', scopes: ['executive', 'landing'] },
      { key: 'activePrograms', label: 'Active', labelAr: 'نشطة', scopes: ['executive', 'landing'] },
      { key: 'totalSessions', label: 'Sessions', labelAr: 'الجلسات', scopes: ['executive', 'landing'] },
      { key: 'plannedSessions', label: 'Planned Sessions', labelAr: 'جلسات مخططة', scopes: ['landing'] },
      { key: 'completedSessions', label: 'Completed Sessions', labelAr: 'جلسات مكتملة', scopes: ['executive', 'landing'] },
      { key: 'totalAttendees', label: 'Total Attendees', labelAr: 'إجمالي الحضور', scopes: ['executive', 'landing'] },
      { key: 'presentCount', label: 'Present', labelAr: 'حاضر', scopes: ['landing'] },
      { key: 'absentCount', label: 'Absent', labelAr: 'غائب', scopes: ['landing'] },
      { key: 'attendanceRate', label: 'Attendance Rate %', labelAr: 'نسبة الحضور', scopes: ['executive', 'landing'] },
      { key: 'averageSatisfaction', label: 'Avg Satisfaction', labelAr: 'متوسط الرضا', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'equipment', label: 'Equipment', labelAr: 'المعدات', color: '#775DD0',
    fields: [
      { key: 'totalEquipments', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'readyCount', label: 'Ready', labelAr: 'جاهزة', scopes: ['executive', 'landing'] },
      { key: 'needsMaintenanceCount', label: 'Needs Maintenance', labelAr: 'تحتاج صيانة', scopes: ['executive', 'landing'] },
      { key: 'damagedCount', label: 'Damaged', labelAr: 'تالفة', scopes: ['executive', 'landing'] },
      { key: 'expiredCount', label: 'Expired', labelAr: 'منتهية الصلاحية', scopes: ['executive', 'landing'] },
      { key: 'totalInspections', label: 'Total Inspections', labelAr: 'إجمالي الفحوصات', scopes: ['executive', 'landing'] },
      { key: 'totalPpms', label: 'Total PPMs', labelAr: 'إجمالي الصيانة الوقائية', scopes: ['executive', 'landing'] },
      { key: 'totalCalibrations', label: 'Total Calibrations', labelAr: 'إجمالي المعايرة', scopes: ['executive', 'landing'] },
      { key: 'overdueCalibrations', label: 'Overdue Calibrations', labelAr: 'معايرة متأخرة', scopes: ['landing'] },
      { key: 'upcomingPpms', label: 'Upcoming PPMs', labelAr: 'صيانة وقائية قادمة', scopes: ['landing'] }
    ]
  },
  {
    moduleKey: 'confinedSpace', label: 'Confined Space', labelAr: 'الأماكن المغلقة', color: '#00B8A9',
    fields: [
      { key: 'totalPermits', label: 'Total Permits', labelAr: 'إجمالي التصاريح', scopes: ['executive', 'landing'] },
      { key: 'activePermits', label: 'Active', labelAr: 'نشطة', scopes: ['executive', 'landing'] },
      { key: 'approvedPermits', label: 'Approved', labelAr: 'معتمدة', scopes: ['executive', 'landing'] },
      { key: 'inProgressPermits', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['landing'] },
      { key: 'completedPermits', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'closedPermits', label: 'Closed', labelAr: 'مغلقة', scopes: ['landing'] },
      { key: 'totalWorkers', label: 'Total Workers', labelAr: 'إجمالي العمال', scopes: ['executive', 'landing'] },
      { key: 'workersAcknowledged', label: 'Workers Acknowledged', labelAr: 'عمال مؤكدون', scopes: ['landing'] },
      { key: 'workersCompleted', label: 'Workers Completed', labelAr: 'عمال أكملوا', scopes: ['landing'] },
      { key: 'totalTemplates', label: 'Total Templates', labelAr: 'إجمالي القوالب', scopes: ['landing'] },
      { key: 'completionRate', label: 'Completion Rate %', labelAr: 'نسبة الإكمال', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'environmental', label: 'Environmental', labelAr: 'البيئية', color: '#1E88E5',
    fields: [
      { key: 'totalCases', label: 'Total Cases', labelAr: 'إجمالي الحالات', scopes: ['executive', 'landing'] },
      { key: 'openCases', label: 'Open', labelAr: 'مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressCases', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['executive', 'landing'] },
      { key: 'completedCases', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'closedCases', label: 'Closed', labelAr: 'مغلقة', scopes: ['landing'] },
      { key: 'totalRequirements', label: 'Total Requirements', labelAr: 'إجمالي المتطلبات', scopes: ['landing'] },
      { key: 'openRequirements', label: 'Open Requirements', labelAr: 'متطلبات مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressRequirements', label: 'In Progress Requirements', labelAr: 'متطلبات قيد التنفيذ', scopes: ['landing'] },
      { key: 'completedRequirements', label: 'Completed Requirements', labelAr: 'متطلبات مكتملة', scopes: ['landing'] },
      { key: 'overdueRequirements', label: 'Overdue Requirements', labelAr: 'متطلبات متأخرة', scopes: ['executive', 'landing'] },
      { key: 'completionPercentage', label: 'Completion %', labelAr: 'نسبة الإكمال', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'evacuation', label: 'Evacuation', labelAr: 'الإخلاء', color: '#FF8C00',
    fields: [
      { key: 'totalEvacuations', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'drills', label: 'Drills', labelAr: 'تدريبات', scopes: ['executive', 'landing'] },
      { key: 'actualEmergencies', label: 'Actual Emergencies', labelAr: 'حالات طوارئ فعلية', scopes: ['executive', 'landing'] },
      { key: 'completed', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'inProgress', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['landing'] },
      { key: 'planned', label: 'Planned', labelAr: 'مخططة', scopes: ['landing'] },
      { key: 'averageEvacuationTimeMinutes', label: 'Avg Time (min)', labelAr: 'متوسط الوقت (دقيقة)', scopes: ['executive', 'landing'] },
      { key: 'totalInjuries', label: 'Total Injuries', labelAr: 'إجمالي الإصابات', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'firstAid', label: 'First Aid', labelAr: 'الإسعافات الأولية', color: '#00BFA6',
    fields: [
      { key: 'totalBoxes', label: 'Total Boxes', labelAr: 'إجمالي الصناديق', scopes: ['executive', 'landing'] },
      { key: 'activeBoxes', label: 'Active Boxes', labelAr: 'صناديق نشطة', scopes: ['executive', 'landing'] },
      { key: 'totalItems', label: 'Total Items', labelAr: 'إجمالي المواد', scopes: ['executive', 'landing'] },
      { key: 'lowStockItems', label: 'Low Stock Items', labelAr: 'مواد منخفضة', scopes: ['executive', 'landing'] },
      { key: 'expiredItems', label: 'Expired Items', labelAr: 'مواد منتهية', scopes: ['executive', 'landing'] },
      { key: 'expiringSoonItems', label: 'Expiring Soon', labelAr: 'تنتهي قريباً', scopes: ['landing'] },
      { key: 'totalUsages', label: 'Total Usages', labelAr: 'إجمالي الاستخدامات', scopes: ['executive', 'landing'] },
      { key: 'employeeUsages', label: 'Employee Usages', labelAr: 'استخدامات الموظفين', scopes: ['landing'] },
      { key: 'activeAlerts', label: 'Active Alerts', labelAr: 'تنبيهات نشطة', scopes: ['executive', 'landing'] },
      { key: 'lowStockAlerts', label: 'Low Stock Alerts', labelAr: 'تنبيهات المخزون المنخفض', scopes: ['landing'] },
      { key: 'expiredAlerts', label: 'Expired Alerts', labelAr: 'تنبيهات المنتهية', scopes: ['landing'] }
    ]
  },
  {
    moduleKey: 'inspection', label: 'Inspection', labelAr: 'التفتيش', color: '#8C57FF',
    fields: [
      { key: 'totalInspections', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'openInspections', label: 'Open', labelAr: 'مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressInspections', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['executive', 'landing'] },
      { key: 'closedInspections', label: 'Closed', labelAr: 'مغلقة', scopes: ['executive', 'landing'] },
      { key: 'completionRate', label: 'Completion Rate %', labelAr: 'نسبة الإكمال', scopes: ['executive', 'landing'] },
      { key: 'totalFindings', label: 'Total Findings', labelAr: 'إجمالي النتائج', scopes: ['executive', 'landing'] },
      { key: 'openFindings', label: 'Open Findings', labelAr: 'نتائج مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressFindings', label: 'In Progress Findings', labelAr: 'نتائج قيد التنفيذ', scopes: ['landing'] },
      { key: 'completedFindings', label: 'Completed Findings', labelAr: 'نتائج مكتملة', scopes: ['landing'] },
      { key: 'approvedFindings', label: 'Approved Findings', labelAr: 'نتائج معتمدة', scopes: ['landing'] },
      { key: 'findingsCompletionRate', label: 'Findings Completion Rate %', labelAr: 'نسبة إكمال النتائج', scopes: ['landing'] },
      { key: 'findingsApprovalRate', label: 'Findings Approval Rate %', labelAr: 'نسبة اعتماد النتائج', scopes: ['landing'] },
      { key: 'complianceRate', label: 'Compliance Rate %', labelAr: 'نسبة الامتثال', scopes: ['executive', 'landing'] },
      { key: 'todayInspections', label: 'Today', labelAr: 'اليوم', scopes: ['executive', 'landing'] },
      { key: 'thisWeekInspections', label: 'This Week', labelAr: 'هذا الأسبوع', scopes: ['executive', 'landing'] },
      { key: 'thisMonthInspections', label: 'This Month', labelAr: 'هذا الشهر', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'audit', label: 'Audit', labelAr: 'التدقيق', color: '#FF4560',
    fields: [
      { key: 'totalAudits', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'openAudits', label: 'Open', labelAr: 'مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressAudits', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['landing'] },
      { key: 'completedAudits', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'closedAudits', label: 'Closed', labelAr: 'مغلقة', scopes: ['landing'] },
      { key: 'totalFindings', label: 'Total Findings', labelAr: 'إجمالي النتائج', scopes: ['executive', 'landing'] },
      { key: 'openFindings', label: 'Open Findings', labelAr: 'نتائج مفتوحة', scopes: ['executive', 'landing'] },
      { key: 'inProgressFindings', label: 'In Progress Findings', labelAr: 'نتائج قيد التنفيذ', scopes: ['landing'] },
      { key: 'completedFindings', label: 'Completed Findings', labelAr: 'نتائج مكتملة', scopes: ['landing'] },
      { key: 'approvedFindings', label: 'Approved Findings', labelAr: 'نتائج معتمدة', scopes: ['landing'] },
      { key: 'overdueFindings', label: 'Overdue Findings', labelAr: 'نتائج متأخرة', scopes: ['executive', 'landing'] },
      { key: 'complianceRate', label: 'Compliance Rate %', labelAr: 'نسبة الامتثال', scopes: ['executive', 'landing'] },
      { key: 'completionRate', label: 'Completion Rate %', labelAr: 'نسبة الإكمال', scopes: ['landing'] },
      { key: 'closureRate', label: 'Closure Rate %', labelAr: 'نسبة الإغلاق', scopes: ['executive', 'landing'] },
      { key: 'averageClosureDays', label: 'Avg Closure Days', labelAr: 'متوسط أيام الإغلاق', scopes: ['landing'] },
      { key: 'highPriorityOverdue', label: 'High Priority Overdue', labelAr: 'عالية الأولوية متأخرة', scopes: ['landing'] }
    ]
  },
  {
    moduleKey: 'observation', label: 'Observation', labelAr: 'الملاحظات', color: '#FEB019',
    fields: [
      { key: 'totalObservations', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'newCount', label: 'New', labelAr: 'جديدة', scopes: ['landing'] },
      { key: 'inProgressCount', label: 'In Progress', labelAr: 'قيد التنفيذ', scopes: ['executive', 'landing'] },
      { key: 'completedCount', label: 'Completed', labelAr: 'مكتملة', scopes: ['executive', 'landing'] },
      { key: 'closedCount', label: 'Closed', labelAr: 'مغلقة', scopes: ['landing'] },
      { key: 'hazardCount', label: 'Hazards', labelAr: 'مخاطر', scopes: ['executive', 'landing'] },
      { key: 'incidentCount', label: 'Incidents', labelAr: 'حوادث', scopes: ['executive', 'landing'] },
      { key: 'complaintCount', label: 'Complaints', labelAr: 'شكاوى', scopes: ['landing'] },
      { key: 'suggestionCount', label: 'Suggestions', labelAr: 'اقتراحات', scopes: ['landing'] },
      { key: 'overdueCount', label: 'Overdue', labelAr: 'متأخرة', scopes: ['executive', 'landing'] },
      { key: 'averageResolutionDays', label: 'Avg Resolution Days', labelAr: 'متوسط أيام الحل', scopes: ['landing'] }
    ]
  },
  {
    moduleKey: 'documentLibrary', label: 'Document Library', labelAr: 'مكتبة المستندات', color: '#775DD0',
    fields: [
      { key: 'activeCategories', label: 'Categories', labelAr: 'التصنيفات', scopes: ['executive', 'landing'] },
      { key: 'totalDocuments', label: 'Documents', labelAr: 'المستندات', scopes: ['executive', 'landing'] },
      { key: 'imagesCount', label: 'Images', labelAr: 'الصور', scopes: ['landing'] },
      { key: 'videosCount', label: 'Videos', labelAr: 'الفيديو', scopes: ['landing'] },
      { key: 'pdfCount', label: 'PDFs', labelAr: 'ملفات PDF', scopes: ['landing'] },
      { key: 'wordCount', label: 'Word', labelAr: 'Word', scopes: ['landing'] },
      { key: 'excelCount', label: 'Excel', labelAr: 'Excel', scopes: ['landing'] },
      { key: 'otherCount', label: 'Other', labelAr: 'أخرى', scopes: ['landing'] },
      { key: 'totalUsages', label: 'Total Usages', labelAr: 'إجمالي الاستخدامات', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'reports', label: 'Reports', labelAr: 'التقارير', color: '#1E88E5',
    fields: [
      { key: 'totalReports', label: 'Total', labelAr: 'الإجمالي', scopes: ['executive', 'landing'] },
      { key: 'activeSchedules', label: 'Active Schedules', labelAr: 'جداول نشطة', scopes: ['executive', 'landing'] },
      { key: 'totalSchedules', label: 'Total Schedules', labelAr: 'إجمالي الجداول', scopes: ['executive', 'landing'] },
      { key: 'activeKpis', label: 'Active KPIs', labelAr: 'مؤشرات نشطة', scopes: ['executive', 'landing'] },
      { key: 'totalKpis', label: 'Total KPIs', labelAr: 'إجمالي المؤشرات', scopes: ['executive', 'landing'] }
    ]
  },
  {
    moduleKey: 'auditLogs', label: 'Audit Logs', labelAr: 'سجلات التدقيق', color: '#9C27B0',
    fields: [
      { key: 'totalLogs', label: 'Total Log Entries', labelAr: 'إجمالي السجلات', scopes: ['landing'] }
    ],
    computed: [
      { label: 'Success Count', labelAr: 'عدد الناجح', compute: s => s.auditLogs?.statistics?.reduce((a, b) => a + b.successCount, 0) ?? 0 },
      { label: 'Failed Count', labelAr: 'عدد الفاشل', compute: s => s.auditLogs?.statistics?.reduce((a, b) => a + b.failedCount, 0) ?? 0 }
    ]
  }
]

// ── Health Scores ──────────────────────────────────────────────────────────────

export const HEALTH_SCORE_FIELDS: HealthScoreField[] = [
  {
    label: 'Compliance Rate', labelAr: 'معدل الامتثال',
    scopes: ['executive', 'landing'],
    dataSource: 'Inspections', dataSourceAr: 'التفتيش',
    compute: s => n(s.inspection?.complianceRate).toFixed(1)
  },
  {
    label: 'Task Approval Rate', labelAr: 'معدل اعتماد المهام',
    scopes: ['executive', 'landing'],
    dataSource: 'Tasks', dataSourceAr: 'المهام',
    compute: s => n(s.task?.approvalRate).toFixed(1)
  },
  {
    label: 'Investigation Rate', labelAr: 'معدل التحقيق',
    scopes: ['executive', 'landing'],
    dataSource: 'Incidents', dataSourceAr: 'الحوادث',
    compute: s => n(s.incident?.investigationRate).toFixed(1)
  },
  {
    label: 'Training Attendance', labelAr: 'حضور التدريب',
    scopes: ['executive', 'landing'],
    dataSource: 'Training', dataSourceAr: 'التدريب',
    compute: s => n(s.training?.attendanceRate).toFixed(1)
  },
  {
    label: 'Findings Completion Rate', labelAr: 'معدل إكمال النتائج',
    scopes: ['executive', 'landing'],
    dataSource: 'Inspections', dataSourceAr: 'التفتيش',
    compute: s => n(s.inspection?.findingsCompletionRate).toFixed(1)
  },
  {
    label: 'Audit Closure Rate', labelAr: 'معدل إغلاق التدقيق',
    scopes: ['executive', 'landing'],
    dataSource: 'Audits', dataSourceAr: 'التدقيق',
    compute: s => n(s.audit?.closureRate).toFixed(1)
  },
  {
    label: 'Observation Closure %', labelAr: 'نسبة إغلاق الملاحظات',
    scopes: ['executive', 'landing'],
    dataSource: 'Observations', dataSourceAr: 'الملاحظات',
    compute: s => s.observation?.totalObservations
      ? ((n(s.observation?.completedCount) + n(s.observation?.closedCount)) / n(s.observation.totalObservations * 100)).toFixed(1)
      : '0'
  }
]

// ── Alerts ─────────────────────────────────────────────────────────────────────

export const ALERT_FIELDS: ComputedField[] = [
  { label: 'Open Incidents', labelAr: 'الحوادث المفتوحة', category: 'Incidents', categoryAr: 'الحوادث', compute: s => n(s.incident?.openIncidents) },
  { label: 'Overdue Tasks', labelAr: 'المهام المتأخرة', category: 'Tasks', categoryAr: 'المهام', compute: s => n(s.task?.overdueCount) },
  { label: 'Open Corrective Actions', labelAr: 'الإجراءات التصحيحية المفتوحة', category: 'Incidents', categoryAr: 'الحوادث', compute: s => n(s.incident?.correctiveActionsOpen) },
  { label: 'Open Inspection Findings', labelAr: 'نتائج التفتيش المفتوحة', category: 'Inspections', categoryAr: 'التفتيش', compute: s => n(s.inspection?.openFindings) },
  { label: 'Active First Aid Alerts', labelAr: 'تنبيهات الإسعافات النشطة', category: 'First Aid', categoryAr: 'الإسعافات الأولية', compute: s => n(s.firstAid?.activeAlerts) },
  { label: 'Open Audit Findings', labelAr: 'نتائج التدقيق المفتوحة', category: 'Audits', categoryAr: 'التدقيق', compute: s => n(s.audit?.openFindings) },
  { label: 'Overdue Audit Findings', labelAr: 'نتائج التدقيق المتأخرة', category: 'Audits', categoryAr: 'التدقيق', compute: s => n(s.audit?.overdueFindings) },
  {
    label: 'Unsafe Observations', labelAr: 'الملاحظات غير الآمنة',
    category: 'Observations', categoryAr: 'الملاحظات',
    compute: s => n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount)
  },
  { label: 'Under Investigation', labelAr: 'قيد التحقيق', category: 'Incidents', categoryAr: 'الحوادث',
    compute: s => n(s.incident?.underInvestigation)
  }
]

// ── Global KPIs ────────────────────────────────────────────────────────────────

export const GLOBAL_KPI_FIELDS: ComputedField[] = [
  { label: 'Total Risks', labelAr: 'إجمالي المخاطر', compute: s => n(s.risk?.totalRisks) },
  { label: 'Total Incidents', labelAr: 'إجمالي الحوادث', compute: s => n(s.incident?.totalIncidents) },
  { label: 'Total Tasks', labelAr: 'إجمالي المهام', compute: s => n(s.task?.totalTasks) },
  { label: 'Overdue Tasks', labelAr: 'المهام المتأخرة', compute: s => n(s.task?.overdueCount) },
  { label: 'Total Audits', labelAr: 'إجمالي التدقيقات', compute: s => n(s.audit?.totalAudits) }
]

// ── Governance Sections ────────────────────────────────────────────────────────

export const GOVERNANCE_SECTIONS: Record<string, { label: string; labelAr: string; fields: SimpleField[] }> = {
  licenses: {
    label: 'Licenses', labelAr: 'التراخيص',
    fields: [
      { key: ['total'], label: 'Total', labelAr: 'الإجمالي' },
      { key: ['active'], label: 'Active', labelAr: 'نشطة' },
      { key: ['expiringSoon'], label: 'Expiring Soon', labelAr: 'تنتهي قريباً' }
    ]
  },
  contracts: {
    label: 'Contracts', labelAr: 'العقود',
    fields: [
      { key: ['total'], label: 'Total', labelAr: 'الإجمالي' },
      { key: ['active'], label: 'Active', labelAr: 'نشطة' },
      { key: ['expiringSoon'], label: 'Expiring Soon', labelAr: 'تنتهي قريباً' }
    ]
  },
  employees: {
    label: 'Employees', labelAr: 'الموظفين',
    fields: [
      { key: ['totalRegistered'], label: 'Registered', labelAr: 'مسجل' },
      { key: ['totalDeclared'], label: 'Declared', labelAr: 'معلن' }
    ]
  },
  safetyRoles: {
    label: 'Safety Roles', labelAr: 'الأدوار السلامة',
    fields: [
      { key: ['totalRoles'], label: 'Total', labelAr: 'الإجمالي' },
      { key: ['activeRoles'], label: 'Active', labelAr: 'نشطة' },
      { key: ['assignedEmployees'], label: 'Assigned Employees', labelAr: 'الموظفين المعينين' }
    ]
  },
  externalEntities: {
    label: 'External Entities', labelAr: 'الجهات الخارجية',
    fields: [
      { key: ['total'], label: 'Total', labelAr: 'الإجمالي' }
    ]
  },
  safetyPolicies: {
    label: 'Safety Policies', labelAr: 'سياسات السلامة',
    fields: [
      { key: ['totalPolicies'], label: 'Total', labelAr: 'الإجمالي' }
    ]
  },
  departments: {
    label: 'Departments', labelAr: 'الأقسام',
    fields: [
      { key: ['total'], label: 'Total', labelAr: 'الإجمالي' }
    ]
  },
  sites: {
    label: 'Sites', labelAr: 'المواقع',
    fields: [
      { key: ['total'], label: 'Total', labelAr: 'الإجمالي' }
    ]
  }
}

// ── Summary & Alerts (Landing) ─────────────────────────────────────────────────

export const SUMMARY_ALERT_FIELDS: ComputedField[] = [
  {
    label: 'Total Overdue Items', labelAr: 'إجمالي العناصر المتأخرة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.task?.overdueCount) + n(s.incident?.overdueTasks)
  },
  {
    label: 'High Risks', labelAr: 'المخاطر العالية',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.risk?.highRisks) + n(s.risk?.veryHighRisks)
  },
  {
    label: 'Open Audit Findings', labelAr: 'نتائج التدقيق المفتوحة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.audit?.openFindings)
  },
  {
    label: 'Overdue Audit Findings', labelAr: 'نتائج التدقيق المتأخرة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.audit?.overdueFindings)
  },
  {
    label: 'Unsafe Observations', labelAr: 'الملاحظات غير الآمنة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount)
  },
  {
    label: 'Overdue Environmental Requirements', labelAr: 'المتطلبات البيئية المتأخرة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.environmental?.overdueRequirements)
  },
  {
    label: 'Under Investigation', labelAr: 'قيد التحقيق',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.incident?.underInvestigation)
  },
  {
    label: 'Damaged + Expired Equipment', labelAr: 'المعدات التالفة والمنتهية',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount)
  },
  {
    label: 'Open Inspection Findings', labelAr: 'نتائج التفتيش المفتوحة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => n(s.inspection?.openFindings)
  },
  {
    label: 'Has Active Alerts', labelAr: 'يوجد تنبيهات نشطة',
    category: 'Alerts', categoryAr: 'التنبيهات',
    compute: s => {
      const overdueTotal = n(s.task?.overdueCount) + n(s.incident?.overdueTasks)
      const highRisks = n(s.risk?.highRisks) + n(s.risk?.veryHighRisks)

      return overdueTotal > 0 || n(s.firstAid?.expiredItems) > 0 || highRisks > 0 ||
        n(s.incident?.openIncidents) > 0 || n(s.audit?.openFindings) > 0 ||
        n(s.audit?.overdueFindings) > 0 ||
        n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount) > 0 ||
        n(s.environmental?.overdueRequirements) > 0 ||
        n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount) > 0 ||
        n(s.inspection?.openFindings) > 0 ? 'Yes' : 'No'
    }
  }
]

// ── Task Summary Fields (shared) ───────────────────────────────────────────────

export const TASK_SUMMARY_FIELDS: SimpleField[] = [
  { key: 'total', label: 'Total', labelAr: 'المجموع' },
  { key: 'open', label: 'Open', labelAr: 'مفتوحة' },
  { key: 'inProgress', label: 'In Progress', labelAr: 'قيد التنفيذ' },
  { key: 'pending', label: 'Pending', labelAr: 'معلقة' },
  { key: 'completed', label: 'Completed', labelAr: 'مكتملة' },
  { key: 'approved', label: 'Approved', labelAr: 'معتمدة' },
  { key: 'closed', label: 'Closed', labelAr: 'مغلقة' },
  { key: 'overdue', label: 'Overdue', labelAr: 'متأخرة' },
  { key: 'rejected', label: 'Rejected', labelAr: 'مرفوضة' },
  { key: 'draft', label: 'Draft', labelAr: 'مسودة' }
]

// ── Helper Functions ──────────────────────────────────────────────────────────

export function resolveField(obj: Record<string, unknown> | null | undefined, key: string | string[]): unknown {
  if (!obj) return null

  const keys = Array.isArray(key) ? key : [key]

  for (const k of keys) {
    const val = (obj as Record<string, unknown>)[k]

    if (val != null) return val
  }

  return null
}

export function pickSimple(obj: Record<string, unknown> | null | undefined, field: SimpleField): unknown {
  const raw = resolveField(obj, field.key)

  if (typeof raw === 'number') return raw

  return raw ?? '-'
}

export function buildModuleKpiRows2D(
  stats: AllDashboardStatistics,
  locale: string,
  scope: 'executive' | 'landing'
): (string | number | null)[][] {
  const rows: (string | number | null)[][] = []

  for (const group of MODULE_KPI_GROUPS) {
    const moduleStats = (stats as unknown as Record<string, unknown>)[group.moduleKey] as Record<string, unknown> | null

    if (!moduleStats) continue

    const activeFields = group.fields.filter(f => f.scopes.includes(scope))
    const label = locale === 'ar' ? group.labelAr : group.label

    for (const field of activeFields) {
      rows.push([label, locale === 'ar' ? field.labelAr : field.label, (pickSimple(moduleStats, field) ?? 0) as string | number])
    }

    if (group.computed) {
      for (const cf of group.computed) {
        rows.push([label, locale === 'ar' ? cf.labelAr : cf.label, cf.compute(stats)])
      }
    }
  }

  return rows
}

export function buildModuleKpiRows(
  stats: AllDashboardStatistics,
  locale: string,
  scope: 'executive' | 'landing'
): (string | number | null)[] {
  const rows: (string | number | null)[] = []

  for (const group of MODULE_KPI_GROUPS) {
    const moduleStats = (stats as unknown as Record<string, unknown>)[group.moduleKey] as Record<string, unknown> | null

    if (!moduleStats) continue

    const activeFields = group.fields.filter(f => f.scopes.includes(scope))
    const label = locale === 'ar' ? group.labelAr : group.label

    for (const field of activeFields) {
      const val = pickSimple(moduleStats, field) ?? 0

      rows.push(label)
      rows.push(locale === 'ar' ? field.labelAr : field.label)
      rows.push(val as string | number)
    }

    if (group.computed) {
      for (const cf of group.computed) {
        rows.push(label)
        rows.push(locale === 'ar' ? cf.labelAr : cf.label)
        rows.push(cf.compute(stats))
      }
    }
  }

  return rows
}

/**
 * Build rows as a flat array of [module, metric, value] triples.
 * Returns 1D array for the consumer to chunk into 3-column rows.
 */
export function buildModuleKpiRows1D(
  stats: AllDashboardStatistics,
  locale: string,
  scope: 'executive' | 'landing'
): (string | number | null)[] {
  const rows: (string | number | null)[] = []

  for (const group of MODULE_KPI_GROUPS) {
    const moduleStats = (stats as unknown as Record<string, unknown>)[group.moduleKey] as Record<string, unknown> | null

    if (!moduleStats) continue

    const activeFields = group.fields.filter(f => f.scopes.includes(scope))
    const label = locale === 'ar' ? group.labelAr : group.label

    for (const field of activeFields) {
      rows.push(label, locale === 'ar' ? field.labelAr : field.label, (pickSimple(moduleStats, field) ?? 0) as string | number)
    }

    if (group.computed) {
      for (const cf of group.computed) {
        rows.push(label, locale === 'ar' ? cf.labelAr : cf.label, cf.compute(stats))
      }
    }
  }

  return rows
}

export function buildCompanyInfoRows(
  company: CompanyInfo | null,
  locale: string,
  userInfo?: { userName?: string; employeeId?: string; department?: string }
): (string | number | null | undefined)[][] {
  if (!company) return []

  const fieldLabels = (f: SimpleField) => (locale === 'ar' ? f.labelAr : f.label)

  const rows: (string | number | null | undefined)[][] = COMPANY_INFO_FIELDS.map(f => [
    fieldLabels(f) as string | number | null | undefined,
    fieldLabels(f) as string | number | null | undefined,
    pickSimple(company as unknown as Record<string, unknown>, f) as string | number | null | undefined
  ])

  if (userInfo) {
    const gen = locale === 'ar' ? 'تم التصدير بواسطة' : 'Generated By'
    const nameLabel = locale === 'ar' ? 'الاسم' : 'Name'

    rows.push([])

    if (userInfo.userName) rows.push([gen, nameLabel, userInfo.userName])
    if (userInfo.employeeId) rows.push([gen, locale === 'ar' ? 'الرقم' : 'ID', userInfo.employeeId])
    if (userInfo.department) rows.push([gen, locale === 'ar' ? 'القسم' : 'Department', userInfo.department])
  }

  return rows
}

export function buildHealthScoreRows(
  stats: AllDashboardStatistics,
  locale: string,
  scope: 'executive' | 'landing'
): (string | number | null)[][] {
  return HEALTH_SCORE_FIELDS
    .filter(f => f.scopes.includes(scope))
    .map(f => [
      locale === 'ar' ? f.labelAr : f.label,
      f.compute(stats),
      locale === 'ar' ? f.dataSourceAr : f.dataSource
    ])
}

export function buildComputedFieldRows(
  fields: ComputedField[],
  stats: AllDashboardStatistics,
  locale: string
): (string | number | null)[][] {
  return fields.map(f => [
    locale === 'ar' ? f.categoryAr ?? f.labelAr : f.category ?? f.label,
    locale === 'ar' ? f.labelAr : f.label,
    f.compute(stats)
  ])
}

export function buildGovernanceRows(
  governance: CompanyGovernanceStatistics | null,
  locale: string
): { rows: (string | number | null | undefined)[][]; groups: { title: string; startRow: number; endRow: number }[] } {
  const allRows: (string | number | null | undefined)[][] = []

  for (const [, section] of Object.entries(GOVERNANCE_SECTIONS)) {
    const sectionData = governance ? (governance as unknown as Record<string, unknown>)[section.label.toLowerCase()] as Record<string, unknown> : null

    if (!sectionData) continue

    for (const field of section.fields) {
      allRows.push([
        locale === 'ar' ? section.labelAr : section.label,
        locale === 'ar' ? field.labelAr : field.label,
        pickSimple(sectionData, field) as string | number | null | undefined
      ])
    }

    // Build groups from the rows after the function returns
    // This is handled by buildGroupsFromFirstCol in the caller
  }

  return { rows: allRows, groups: [] }
}

export function buildTaskSummaryRows(
  taskSummary: { total?: number; open?: number; inProgress?: number; pending?: number; completed?: number; approved?: number; closed?: number; overdue?: number; rejected?: number; draft?: number } | null,
  locale: string
): (string | number | null | undefined)[][] {
  if (!taskSummary) return []

  return TASK_SUMMARY_FIELDS.map(f => [
    locale === 'ar' ? f.labelAr : f.label,
    pickSimple(taskSummary as unknown as Record<string, unknown>, f) as string | number | null | undefined
  ])
}
