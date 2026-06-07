export type ChartKind = 'donut' | 'bar' | 'gauge' | 'none'

export interface ModuleConfigEntry {
  key: string
  title: string
  subtitle: string
  icon: string
  color: string
  gradient: string
  href: string
  chartKind: ChartKind
  chartTitle: string
  statKeys: string[]
  statLabels: string[]
  chartSeriesKeys: string[]
  chartLabels: string[]
  linkLabel: string
}

export const MODULE_CONFIGS: ModuleConfigEntry[] = [
  {
    key: 'risk',
    title: 'Risk Management',
    subtitle: 'Risks, hazards, controls & JSAs',
    icon: 'ri-shield-line',
    color: '#FF4560',
    gradient: 'linear-gradient(135deg,#FF4560,#FF7B8A)',
    href: '/risk-management/statistics',
    chartKind: 'donut',
    chartTitle: 'Risk Level Distribution',
    statKeys: ['totalRisks', 'openRisks', 'inProgressRisks', 'closedRisks'],
    statLabels: ['Total Risks', 'Open Risks', 'In Progress', 'Closed Risks'],
    chartSeriesKeys: ['veryHighRisks', 'highRisks', 'mediumRisks', 'lowRisks'],
    chartLabels: ['Very High', 'High', 'Medium', 'Low'],
    linkLabel: 'Risk Register'
  },
  {
    key: 'incident',
    title: 'Incident Management',
    subtitle: 'Accidents, near misses & investigations',
    icon: 'ri-first-aid-kit-line',
    color: '#FEB019',
    gradient: 'linear-gradient(135deg,#FEB019,#FFD166)',
    href: '/incidents/dashboard',
    chartKind: 'donut',
    chartTitle: 'Incident Status',
    statKeys: ['totalIncidents', 'openIncidents', 'underInvestigation', 'closedIncidents'],
    statLabels: ['Total Incidents', 'Open Incidents', 'Under Investigation', 'Closed Incidents'],
    chartSeriesKeys: ['openIncidents', 'underInvestigation', 'closedIncidents'],
    chartLabels: ['Open', 'Under Investigation', 'Closed'],
    linkLabel: 'Incidents'
  },
  {
    key: 'task',
    title: 'Task Management',
    subtitle: 'Task tracking, approval & ratings',
    icon: 'ri-task-line',
    color: '#008FFB',
    gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)',
    href: '/task/dashboard',
    chartKind: 'bar',
    chartTitle: 'Tasks by Source',
    statKeys: ['totalTasks', 'inProgressCount', 'completedCount', 'overdueCount'],
    statLabels: ['Total Tasks', 'In Progress', 'Completed', 'Overdue Tasks'],
    chartSeriesKeys: ['manualCount', 'inspectionCount', 'auditCount', 'observationCount'],
    chartLabels: ['Manual', 'Inspection', 'Audit', 'Observation'],
    linkLabel: 'Tasks'
  },
  {
    key: 'observation',
    title: 'Safety Observations',
    subtitle: 'Safe & unsafe observations',
    icon: 'ri-eye-line',
    color: '#775DD0',
    gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)',
    href: '/observation/dashboard',
    chartKind: 'donut',
    chartTitle: 'Observation Status',
    statKeys: ['totalObservations', 'newCount', 'inProgressCount', 'completedCount'],
    statLabels: ['Total Observations', 'New Observations', 'In Progress', 'Completed'],
    chartSeriesKeys: ['newCount', 'inProgressCount', 'completedCount', 'closedCount'],
    chartLabels: ['New', 'In Progress', 'Completed', 'Closed'],
    linkLabel: 'Observations'
  },
  {
    key: 'training',
    title: 'Training Management',
    subtitle: 'Programs, sessions & certificates',
    icon: 'ri-book-open-line',
    color: '#00E396',
    gradient: 'linear-gradient(135deg,#00E396,#34D399)',
    href: '/training/dashboard',
    chartKind: 'donut',
    chartTitle: 'Certificate Status',
    statKeys: ['totalPrograms', 'activePrograms', 'totalSessions', 'completedSessions'],
    statLabels: ['Total Programs', 'Active Programs', 'Total Sessions', 'Completed Sessions'],
    chartSeriesKeys: ['validCertificates', 'expiringCertificates', 'expiredCertificates'],
    chartLabels: ['Valid', 'Expiring', 'Expired'],
    linkLabel: 'Training'
  },
  {
    key: 'equipment',
    title: 'Equipment Management',
    subtitle: 'Assets, inspections & maintenance',
    icon: 'ri-tools-line',
    color: '#00B8A9',
    gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
    href: '/operations-safety/equipment/dashboard',
    chartKind: 'donut',
    chartTitle: 'Equipment Status',
    statKeys: ['totalEquipments', 'readyCount', 'needsMaintenanceCount', 'damagedCount'],
    statLabels: ['Total Equipment', 'Ready Equipment', 'Needs Maintenance', 'Damaged Equipment'],
    chartSeriesKeys: ['readyCount', 'needsMaintenanceCount', 'damagedCount', 'expiredCount'],
    chartLabels: ['Ready', 'Needs Maintenance', 'Damaged', 'Expired'],
    linkLabel: 'Equipment'
  },
  {
    key: 'confinedSpace',
    title: 'Confined Space',
    subtitle: 'Permit tracking & entry management',
    icon: 'ri-file-shield-2-line',
    color: '#008FFB',
    gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)',
    href: '/confined-space/dashboard',
    chartKind: 'donut',
    chartTitle: 'Permit Status',
    statKeys: ['totalPermits', 'activePermits', 'approvedPermits', 'completedPermits'],
    statLabels: ['Total Permits', 'Active Permits', 'Approved Permits', 'Completed Permits'],
    chartSeriesKeys: ['activePermits', 'approvedPermits', 'inProgressPermits', 'completedPermits'],
    chartLabels: ['Active', 'Approved', 'In Progress', 'Completed'],
    linkLabel: 'Confined Space'
  },
  {
    key: 'environmental',
    title: 'Environmental Monitoring',
    subtitle: 'Environmental cases & requirements',
    icon: 'ri-leaf-line',
    color: '#00E396',
    gradient: 'linear-gradient(135deg,#00E396,#34D399)',
    href: '/environmental/dashboard',
    chartKind: 'bar',
    chartTitle: 'Requirements Progress',
    statKeys: ['totalCases', 'openCases', 'inProgressCases', 'completedCases'],
    statLabels: ['Total Cases', 'Open Cases', 'In Progress', 'Completed Cases'],
    chartSeriesKeys: ['openRequirements', 'inProgressRequirements', 'completedRequirements', 'approvedRequirements'],
    chartLabels: ['Open', 'In Progress', 'Completed', 'Approved'],
    linkLabel: 'Environmental Cases'
  },
  {
    key: 'firstAid',
    title: 'First Aid',
    subtitle: 'Boxes, items, usages & alerts',
    icon: 'ri-medicine-bottle-line',
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg,#FF6B6B,#FF8E8E)',
    href: '/first-aid/dashboard',
    chartKind: 'donut',
    chartTitle: 'Box Status',
    statKeys: ['totalBoxes', 'activeBoxes', 'inactiveBoxes', 'totalItems'],
    statLabels: ['Total Boxes', 'Active Boxes', 'Inactive Boxes', 'Total Items'],
    chartSeriesKeys: ['activeBoxes', 'inactiveBoxes'],
    chartLabels: ['Active', 'Inactive'],
    linkLabel: 'First Aid'
  },
  {
    key: 'evacuation',
    title: 'Evacuation Drills',
    subtitle: 'Drill scheduling & participant tracking',
    icon: 'ri-run-line',
    color: '#FEB019',
    gradient: 'linear-gradient(135deg,#FEB019,#FFD166)',
    href: '/evacuation/dashboard',
    chartKind: 'gauge',
    chartTitle: 'Drill Completion',
    statKeys: ['totalEvacuations', 'completed', 'planned', 'inProgress'],
    statLabels: ['Total Evacuations', 'Completed Drills', 'Planned Drills', 'In Progress'],
    chartSeriesKeys: ['completed', 'totalEvacuations'],
    chartLabels: ['Completed', 'Total'],
    linkLabel: 'Evacuations'
  },
  {
    key: 'workPermits',
    title: 'Work Permits',
    subtitle: 'Permit lifecycle & approvals',
    icon: 'ri-file-list-3-line',
    color: '#8C57FF',
    gradient: 'linear-gradient(135deg,#8C57FF,#B088FF)',
    href: '/operations-safety/work-permits',
    chartKind: 'donut',
    chartTitle: 'Permit Status',
    statKeys: ['totalPermits', 'activePermits', 'pendingPermits', 'completedPermits'],
    statLabels: ['Total Permits', 'Active Permits', 'Pending Permits', 'Completed Permits'],
    chartSeriesKeys: ['activePermits', 'pendingPermits', 'completedPermits'],
    chartLabels: ['Active', 'Pending', 'Completed'],
    linkLabel: 'Work Permits'
  },
  {
    key: 'inspection',
    title: 'Inspections',
    subtitle: 'Checklists, findings & compliance',
    icon: 'ri-search-eye-line',
    color: '#00B8A9',
    gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
    href: '/operations-safety/inspections-statistics',
    chartKind: 'donut',
    chartTitle: 'Finding Status',
    statKeys: ['totalInspections', 'totalFindings', 'openFindings', 'approvedFindings'],
    statLabels: ['Total Inspections', 'Total Findings', 'Open Findings', 'Approved Findings'],
    chartSeriesKeys: ['openFindings', 'inProgressFindings', 'completedFindings', 'approvedFindings'],
    chartLabels: ['Open', 'In Progress', 'Completed', 'Approved'],
    linkLabel: 'Inspections'
  },
  {
    key: 'reports',
    title: 'Reports Management',
    subtitle: 'Generated reports, schedules & KPIs',
    icon: 'ri-file-chart-line',
    color: '#775DD0',
    gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)',
    href: '/reports/dashboard',
    chartKind: 'bar',
    chartTitle: 'Reports by Type',
    statKeys: ['totalReports', 'totalSchedules', 'activeSchedules', 'totalKpis'],
    statLabels: ['Total Reports', 'Total Schedules', 'Active Schedules', 'Total KPIs'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Reports'
  },
  {
    key: 'documentLibrary',
    title: 'Document Library',
    subtitle: 'Documents, categories & storage',
    icon: 'ri-file-text-line',
    color: '#1E88E5',
    gradient: 'linear-gradient(135deg,#1E88E5,#64B5F6)',
    href: '/document-library/dashboard',
    chartKind: 'bar',
    chartTitle: 'File Type Distribution',
    statKeys: ['totalDocuments', 'totalCategories', 'totalUsages', 'totalStorageSizeFormatted'],
    statLabels: ['Total Documents', 'Categories', 'Total Usages', 'Storage Size'],
    chartSeriesKeys: ['pdfCount', 'wordCount', 'excelCount', 'imageCount', 'videoCount'],
    chartLabels: ['PDF', 'Word', 'Excel', 'Images', 'Videos'],
    linkLabel: 'Document Library'
  },

  // ── Company Governance Modules (no chart) ──────────────────────────────
  {
    key: 'licenses',
    title: 'Licenses Management',
    subtitle: 'Licenses, renewals & compliance',
    icon: 'ri-file-shield-2-line',
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg,#FF6B6B,#FF8E8E)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['total', 'expiringSoon', 'expired'],
    statLabels: ['Total Licenses', 'Expiring Soon', 'Expired Licenses'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Licenses'
  },
  {
    key: 'contracts',
    title: 'Contracts Management',
    subtitle: 'Contracts, renewals & obligations',
    icon: 'ri-file-text-line',
    color: '#FEB019',
    gradient: 'linear-gradient(135deg,#FEB019,#FFD166)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['total', 'expiringSoon', 'expired'],
    statLabels: ['Total Contracts', 'Expiring Soon', 'Expired Contracts'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Contracts'
  },
  {
    key: 'employees',
    title: 'Workforce',
    subtitle: 'Employees & organizational structure',
    icon: 'ri-team-line',
    color: '#008FFB',
    gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['totalRegistered'],
    statLabels: ['Registered Employees'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Employees'
  },
  {
    key: 'safetyRoles',
    title: 'Safety Roles',
    subtitle: 'Safety organization & assignments',
    icon: 'ri-shield-user-line',
    color: '#775DD0',
    gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['totalRoles', 'activeRoles', 'assignedEmployees'],
    statLabels: ['Total Roles', 'Active Roles', 'Assigned Employees'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Safety Roles'
  },
  {
    key: 'externalEntities',
    title: 'External Entities',
    subtitle: 'Suppliers, partners & stakeholders',
    icon: 'ri-building-line',
    color: '#00B8A9',
    gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['total'],
    statLabels: ['External Entities'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'External Entities'
  },
  {
    key: 'safetyPolicies',
    title: 'Safety Policies',
    subtitle: 'Policies, procedures & compliance',
    icon: 'ri-file-list-3-line',
    color: '#1E88E5',
    gradient: 'linear-gradient(135deg,#1E88E5,#64B5F6)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['totalPolicies'],
    statLabels: ['Safety Policies'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Safety Policies'
  },
  {
    key: 'departments',
    title: 'Departments',
    subtitle: 'Organizational units & structure',
    icon: 'ri-organization-chart',
    color: '#00E396',
    gradient: 'linear-gradient(135deg,#00E396,#34D399)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['total'],
    statLabels: ['Departments'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Departments'
  },
  {
    key: 'sites',
    title: 'Sites & Facilities',
    subtitle: 'Branches, factories & facilities',
    icon: 'ri-map-pin-line',
    color: '#8C57FF',
    gradient: 'linear-gradient(135deg,#8C57FF,#B088FF)',
    href: '/',
    chartKind: 'none',
    chartTitle: '',
    statKeys: ['total'],
    statLabels: ['Sites & Facilities'],
    chartSeriesKeys: [],
    chartLabels: [],
    linkLabel: 'Sites'
  }
]

export function findModuleConfig(key: string): ModuleConfigEntry | undefined {
  return MODULE_CONFIGS.find(m => m.key === key)
}

export function getStatIcon(statKey: string): string {
  if (/total/i.test(statKey)) return 'ri-database-2-line'
  if (/open|new(?![a-z])/i.test(statKey)) return 'ri-unlock-line'
  if (/progress/i.test(statKey)) return 'ri-loader-4-line'
  if (/close|complete|done/i.test(statKey)) return 'ri-check-double-line'
  if (/active|ready/i.test(statKey)) return 'ri-checkbox-circle-line'
  if (/inactive|expired/i.test(statKey)) return 'ri-close-circle-line'
  if (/pending|expiring|soon/i.test(statKey)) return 'ri-time-line'
  if (/approved?/i.test(statKey)) return 'ri-check-line'
  if (/damage|overdue|alarm/i.test(statKey)) return 'ri-alert-warning-line'
  if (/finding/i.test(statKey)) return 'ri-find-replace-line'
  if (/storage|size/i.test(statKey)) return 'ri-hard-drive-line'
  if (/categor/i.test(statKey)) return 'ri-folder-line'
  if (/usage|download/i.test(statKey)) return 'ri-download-line'
  if (/document/i.test(statKey)) return 'ri-file-text-line'
  if (/kpi/i.test(statKey)) return 'ri-bar-chart-2-line'
  if (/schedule/i.test(statKey)) return 'ri-calendar-line'
  if (/report/i.test(statKey)) return 'ri-file-chart-line'
  if (/permit/i.test(statKey)) return 'ri-file-shield-2-line'
  if (/case/i.test(statKey)) return 'ri-question-answer-line'
  if (/box/i.test(statKey)) return 'ri-medicine-bottle-line'
  if (/item/i.test(statKey)) return 'ri-capsule-line'
  if (/session/i.test(statKey)) return 'ri-calendar-line'
  if (/program/i.test(statKey)) return 'ri-book-open-line'
  if (/certificate/i.test(statKey)) return 'ri-award-line'
  if (/train/i.test(statKey)) return 'ri-graduation-cap-line'
  if (/risk/i.test(statKey)) return 'ri-shield-line'
  if (/incident/i.test(statKey)) return 'ri-first-aid-kit-line'
  if (/task/i.test(statKey)) return 'ri-task-line'
  if (/inspect/i.test(statKey)) return 'ri-search-eye-line'
  if (/observ/i.test(statKey)) return 'ri-eye-line'
  if (/equip/i.test(statKey)) return 'ri-tools-line'
  if (/evacu|drill/i.test(statKey)) return 'ri-run-line'
  if (/role/i.test(statKey)) return 'ri-shield-user-line'
  if (/employee|worker|registered/i.test(statKey)) return 'ri-team-line'
  if (/assigned/i.test(statKey)) return 'ri-user-star-line'
  if (/department/i.test(statKey)) return 'ri-organization-chart'
  if (/site|facility/i.test(statKey)) return 'ri-map-pin-line'
  if (/license/i.test(statKey)) return 'ri-file-shield-2-line'
  if (/contract/i.test(statKey)) return 'ri-file-text-line'
  if (/polic/i.test(statKey)) return 'ri-file-list-3-line'
  if (/entity|partner|supplier/i.test(statKey)) return 'ri-building-line'
  if (/plan/i.test(statKey)) return 'ri-calendar-event-line'

  return 'ri-bar-chart-line'
}
