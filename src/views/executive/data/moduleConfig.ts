export type ChartKind = 'donut' | 'bar' | 'gauge' | 'none'

export interface ModuleConfigEntry {
  key: string
  title: string
  subtitle: string
  icon: string
  color: string
  gradient: string
  href: string

  /** Up to 4 stat pill field keys — exact API field names */
  statKeys: string[]
  statLabels: string[]

  /** Single chart */
  chartKind: ChartKind
  chartTitle: string

  /** For donut/bar: the values to chart.  For gauge: [valueKey, totalKey] */
  chartSeriesKeys: string[]
  chartLabels: string[]
  linkLabel: string
}

// ─── Field names verified against landing page blueprint & type definitions ─
// LandingDashboardView.tsx is the canonical reference for field names.
// Every field below is used identically in LandingDashboardView.

export const MODULE_CONFIGS: ModuleConfigEntry[] = [
  // ── Risk — donut: status breakdown ──────────────────────────────────────
  {
    key: 'risk',
    title: 'Risk Management',
    subtitle: 'Risks, hazards, controls & JSAs',
    icon: 'ri-shield-line',
    color: '#FF4560',
    gradient: 'linear-gradient(135deg,#FF4560,#FF7B8A)',
    href: '/risk-management/statistics',
    statKeys: ['totalRisks', 'openRisks', 'inProgressRisks', 'closedRisks'],
    statLabels: ['Total', 'Open', 'In Progress', 'Closed'],
    chartKind: 'donut',
    chartTitle: 'Risk Status',
    chartSeriesKeys: ['openRisks', 'inProgressRisks', 'monitoredRisks', 'closedRisks'],
    chartLabels: ['Open', 'In Progress', 'Monitored', 'Closed'],
    linkLabel: 'Risk Register'
  },

  // ── Incident — donut: status ─────────────────────────────────────────────
  // Landing uses: openIncidents, underInvestigation, closedIncidents
  {
    key: 'incident',
    title: 'Incident Management',
    subtitle: 'Accidents, near misses & investigations',
    icon: 'ri-first-aid-kit-line',
    color: '#FEB019',
    gradient: 'linear-gradient(135deg,#FEB019,#FFD166)',
    href: '/incidents/dashboard',
    statKeys: ['totalIncidents', 'openIncidents', 'underInvestigation', 'closedIncidents'],
    statLabels: ['Total', 'Open', 'Under Investigation', 'Closed'],
    chartKind: 'donut',
    chartTitle: 'Incident Status',
    chartSeriesKeys: ['openIncidents', 'underInvestigation', 'pendingCompletion', 'closedIncidents'],
    chartLabels: ['Open', 'Under Investigation', 'Pending Completion', 'Closed'],
    linkLabel: 'Incidents'
  },

  // ── Task — donut: status breakdown ───────────────────────────────────────
  {
    key: 'task',
    title: 'Task Management',
    subtitle: 'Task backlog, completion & overdue tracking',
    icon: 'ri-task-line',
    color: '#008FFB',
    gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)',
    href: '/task/dashboard',
    statKeys: ['totalTasks', 'inProgressCount', 'approvedCount', 'overdueCount'],
    statLabels: ['Total', 'In Progress', 'Approved', 'Overdue'],
    chartKind: 'donut',
    chartTitle: 'Task Status',
    chartSeriesKeys: ['inProgressCount', 'completedCount', 'approvedCount', 'overdueCount'],
    chartLabels: ['In Progress', 'Completed', 'Approved', 'Overdue'],
    linkLabel: 'Tasks'
  },

  // ── Observation — donut: status breakdown ────────────────────────────────
  // Landing uses: newCount, inProgressCount, completedCount, closedCount
  {
    key: 'observation',
    title: 'Safety Observations',
    subtitle: 'Safe & unsafe observations',
    icon: 'ri-eye-line',
    color: '#775DD0',
    gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)',
    href: '/observation/dashboard',
    statKeys: ['totalObservations', 'newCount', 'inProgressCount', 'completedCount'],
    statLabels: ['Total', 'New', 'In Progress', 'Completed'],
    chartKind: 'donut',
    chartTitle: 'Observation Status',
    chartSeriesKeys: ['newCount', 'inProgressCount', 'completedCount', 'closedCount'],
    chartLabels: ['New', 'In Progress', 'Completed', 'Closed'],
    linkLabel: 'Observations'
  },

  // ── Training — donut: session status breakdown ──────────────────────────
  // Backend returns plannedSessions / inProgressSessions / completedSessions
  {
    key: 'training',
    title: 'Training Management',
    subtitle: 'Programs, sessions, attendance & certificates',
    icon: 'ri-book-open-line',
    color: '#00E396',
    gradient: 'linear-gradient(135deg,#00E396,#34D399)',
    href: '/training/dashboard',
    statKeys: ['totalPrograms', 'activePrograms', 'completedSessions', 'totalCertificates'],
    statLabels: ['Programs', 'Active', 'Sessions Done', 'Certificates'],
    chartKind: 'donut',
    chartTitle: 'Session Status',
    chartSeriesKeys: ['plannedSessions', 'inProgressSessions', 'completedSessions'],
    chartLabels: ['Planned', 'In Progress', 'Completed'],
    linkLabel: 'Training'
  },

  // ── Equipment — donut: status ────────────────────────────────────────────
  // Landing uses: readyCount, needsMaintenanceCount, damagedCount + expiredCount
  {
    key: 'equipment',
    title: 'Equipment Management',
    subtitle: 'Asset status & maintenance tracking',
    icon: 'ri-tools-line',
    color: '#00B8A9',
    gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
    href: '/operations-safety/equipment/dashboard',
    statKeys: ['totalEquipments', 'readyCount', 'needsMaintenanceCount', 'damagedCount'],
    statLabels: ['Total', 'Ready', 'Maintenance', 'Damaged'],
    chartKind: 'donut',
    chartTitle: 'Equipment Status',
    chartSeriesKeys: ['readyCount', 'needsMaintenanceCount', 'damagedCount', 'expiredCount'],
    chartLabels: ['Ready', 'Maintenance', 'Damaged', 'Expired'],
    linkLabel: 'Equipment'
  },

  // ── Confined Space — donut: permit status ────────────────────────────────
  {
    key: 'confinedSpace',
    title: 'Confined Space',
    subtitle: 'Permit tracking & entry management',
    icon: 'ri-file-shield-2-line',
    color: '#8C57FF',
    gradient: 'linear-gradient(135deg,#8C57FF,#B088FF)',
    href: '/confined-space/dashboard',
    statKeys: ['totalPermits', 'activePermits', 'approvedPermits', 'completedPermits'],
    statLabels: ['Total', 'Active', 'Approved', 'Completed'],
    chartKind: 'donut',
    chartTitle: 'Permit Status',
    chartSeriesKeys: ['activePermits', 'approvedPermits', 'inProgressPermits', 'closedPermits'],
    chartLabels: ['Active', 'Approved', 'In Progress', 'Closed'],
    linkLabel: 'Confined Space'
  },

  // ── Environmental — bar: case & requirement counts ──────────────────────
  {
    key: 'environmental',
    title: 'Environmental Monitoring',
    subtitle: 'Compliance readings & monitoring points',
    icon: 'ri-leaf-line',
    color: '#00E396',
    gradient: 'linear-gradient(135deg,#00E396,#34D399)',
    href: '/environmental/dashboard',
    statKeys: ['totalCases', 'openCases', 'completedCases', 'overdueRequirements'],
    statLabels: ['Total Cases', 'Open', 'Completed', 'Overdue Reqs'],
    chartKind: 'donut',
    chartTitle: 'Cases & Requirements',
    chartSeriesKeys: ['totalCases', 'completedCases', 'totalRequirements', 'approvedRequirements'],
    chartLabels: ['Total Cases', 'Completed', 'Total Reqs', 'Approved Reqs'],
    linkLabel: 'Environmental'
  },

  // ── First Aid — gauge: box active rate ──────────────────────────────────
  // Landing uses: activeBoxes / totalBoxes
  {
    key: 'firstAid',
    title: 'First Aid Management',
    subtitle: 'Boxes, inventory & alert tracking',
    icon: 'ri-medicine-bottle-line',
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg,#FF6B6B,#FF8E8E)',
    href: '/first-aid/dashboard',
    statKeys: ['totalBoxes', 'activeBoxes', 'expiredItems', 'activeAlerts'],
    statLabels: ['Total Boxes', 'Active', 'Expired Items', 'Alerts'],
    chartKind: 'gauge',
    chartTitle: 'Box Active Rate',

    // [value, total]
    chartSeriesKeys: ['activeBoxes', 'totalBoxes'],
    chartLabels: ['Active', 'Total'],
    linkLabel: 'First Aid'
  },

  // ── Evacuation — gauge: drill completion rate ────────────────────────────
  // Landing uses: completed / totalEvacuations
  {
    key: 'evacuation',
    title: 'Evacuation Drills',
    subtitle: 'Drill scheduling & participant tracking',
    icon: 'ri-run-line',
    color: '#FEB019',
    gradient: 'linear-gradient(135deg,#FEB019,#FFD166)',
    href: '/evacuation/dashboard',
    statKeys: ['totalEvacuations', 'completed', 'planned', 'drills'],
    statLabels: ['Total', 'Completed', 'Planned', 'Drills'],
    chartKind: 'gauge',
    chartTitle: 'Drill Completion Rate',

    // [value, total]
    chartSeriesKeys: ['completed', 'totalEvacuations'],
    chartLabels: ['Completed', 'Total'],
    linkLabel: 'Evacuations'
  },

  // ── Inspection — donut: finding status ──────────────────────────────────
  // Landing uses: openFindings, inProgressFindings, completedFindings, approvedFindings
  {
    key: 'inspection',
    title: 'Operations Safety',
    subtitle: 'Inspections, checklists & findings',
    icon: 'ri-search-eye-line',
    color: '#00B8A9',
    gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
    href: '/operations-safety/inspections-statistics',
    statKeys: ['totalInspections', 'totalFindings', 'openFindings', 'approvedFindings'],
    statLabels: ['Inspections', 'Findings', 'Open', 'Approved'],
    chartKind: 'donut',
    chartTitle: 'Finding Status',
    chartSeriesKeys: ['openFindings', 'inProgressFindings', 'completedFindings', 'approvedFindings'],
    chartLabels: ['Open', 'In Progress', 'Completed', 'Approved'],
    linkLabel: 'Inspections'
  },

  // ── Audit — donut: status breakdown ────────────────────────────────────────
  {
    key: 'audit',
    title: 'Audit Management',
    subtitle: 'Audits, findings & closure tracking',
    icon: 'ri-folder-check-line',
    color: '#1E88E5',
    gradient: 'linear-gradient(135deg,#1E88E5,#64B5F6)',
    href: '/operations-safety/audits/statistics',
    statKeys: ['totalAudits', 'openAudits', 'inProgressAudits', 'closedAudits'],
    statLabels: ['Total', 'Open', 'In Progress', 'Closed'],
    chartKind: 'donut',
    chartTitle: 'Audit Status',
    chartSeriesKeys: ['openAudits', 'inProgressAudits', 'closedAudits'],
    chartLabels: ['Open', 'In Progress', 'Closed'],
    linkLabel: 'Audits'
  },

  // ── Audit Logs — donut: success vs failed ────────────────────────────────
  {
    key: 'auditLogs',
    title: 'Activity Logs',
    subtitle: 'System audit trail & user activity',
    icon: 'ri-history-line',
    color: '#78909C',
    gradient: 'linear-gradient(135deg,#78909C,#B0BEC5)',
    href: '/audit-logs/dashboard',
    statKeys: ['totalLogs', 'totalSuccess', 'totalFailed'],
    statLabels: ['Total Logs', 'Successful', 'Failed'],
    chartKind: 'donut',
    chartTitle: 'Action Success Rate',
    chartSeriesKeys: ['totalSuccess', 'totalFailed'],
    chartLabels: ['Successful', 'Failed'],
    linkLabel: 'Activity Logs'
  },

  // ── Reports — bar: summary counts ────────────────────────────────────────
  // Landing uses: totalReports, totalSchedules, activeSchedules
  {
    key: 'reports',
    title: 'Reports Management',
    subtitle: 'Generated reports & scheduled reporting',
    icon: 'ri-file-chart-line',
    color: '#775DD0',
    gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)',
    href: '/reports/dashboard',
    statKeys: ['totalReports', 'totalSchedules', 'activeSchedules', 'totalKpis'],
    statLabels: ['Reports', 'Schedules', 'Active', 'KPIs'],
    chartKind: 'donut',
    chartTitle: 'Reports Statistics',
    chartSeriesKeys: ['totalReports', 'activeSchedules', 'totalKpis'],
    chartLabels: ['Total Reports', 'Active Schedules', 'KPIs'],
    linkLabel: 'Reports'
  },

  // ── Document Library — bar: file type breakdown ──────────────────────────
  // Landing uses: pdfCount, wordCount, excelCount (LibraryStatistics exact fields)
  {
    key: 'documentLibrary',
    title: 'Document Library',
    subtitle: 'Documents, categories & file management',
    icon: 'ri-file-text-line',
    color: '#1E88E5',
    gradient: 'linear-gradient(135deg,#1E88E5,#64B5F6)',
    href: '/document-library/dashboard',

    // totalStorageSizeFormatted is a string — handled specially in the component
    statKeys: ['totalDocuments', 'totalCategories', 'totalUsages', 'totalStorageSizeFormatted'],
    statLabels: ['Documents', 'Categories', 'Usages', 'Storage'],
    chartKind: 'donut',
    chartTitle: 'File Type Distribution',

    // Exact field names from LibraryStatistics (documentLibraryTypes.ts)
    chartSeriesKeys: ['pdfCount', 'wordCount', 'excelCount', 'imagesCount', 'videosCount', 'otherCount'],
    chartLabels: ['PDF', 'Word', 'Excel', 'Images', 'Videos', 'Other'],
    linkLabel: 'Document Library'
  },

  // ── Governance modules — no chart (counts only) ──────────────────────────

  {
    key: 'licenses',
    title: 'Licenses Management',
    subtitle: 'Licenses, renewals & compliance',
    icon: 'ri-file-shield-2-line',
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg,#FF6B6B,#FF8E8E)',
    href: '/master-data-compliance-management/licenses',
    statKeys: ['total', 'active', 'expiringSoon', 'expired'],
    statLabels: ['Total', 'Active', 'Expiring Soon', 'Expired'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/contracts',
    statKeys: ['total', 'active', 'expiringSoon', 'expired'],
    statLabels: ['Total', 'Active', 'Expiring Soon', 'Expired'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/employees',
    statKeys: ['totalRegistered', 'totalDeclared'],
    statLabels: ['Registered', 'Declared'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/safety-structure',
    statKeys: ['totalRoles', 'activeRoles', 'assignedEmployees'],
    statLabels: ['Total Roles', 'Active', 'Assigned'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/external-entities',
    statKeys: ['total'],
    statLabels: ['External Entities'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/safety-policy',
    statKeys: ['totalPolicies'],
    statLabels: ['Safety Policies'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/departments-sites',
    statKeys: ['total'],
    statLabels: ['Departments'],
    chartKind: 'none',
    chartTitle: '',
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
    href: '/master-data-compliance-management/departments-sites',
    statKeys: ['total'],
    statLabels: ['Sites & Facilities'],
    chartKind: 'none',
    chartTitle: '',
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
  if (/^open|new(?![a-z])/i.test(statKey)) return 'ri-unlock-line'
  if (/progress/i.test(statKey)) return 'ri-loader-4-line'
  if (/close|complete|done/i.test(statKey)) return 'ri-check-double-line'
  if (/active|ready/i.test(statKey)) return 'ri-checkbox-circle-line'
  if (/inactive|expired/i.test(statKey)) return 'ri-close-circle-line'
  if (/pending|expiring|soon/i.test(statKey)) return 'ri-time-line'
  if (/approved/i.test(statKey)) return 'ri-check-line'
  if (/damage|overdue|alarm/i.test(statKey)) return 'ri-alert-warning-line'
  if (/finding/i.test(statKey)) return 'ri-find-replace-line'
  if (/storage|size|formatted/i.test(statKey)) return 'ri-hard-drive-line'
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
  if (/drill/i.test(statKey)) return 'ri-run-line'
  if (/worker|acknowledged/i.test(statKey)) return 'ri-user-follow-line'
  if (/role/i.test(statKey)) return 'ri-shield-user-line'
  if (/employee|registered|declared/i.test(statKey)) return 'ri-team-line'
  if (/assigned/i.test(statKey)) return 'ri-user-star-line'
  if (/department/i.test(statKey)) return 'ri-organization-chart'
  if (/site|facility/i.test(statKey)) return 'ri-map-pin-line'
  if (/license/i.test(statKey)) return 'ri-file-shield-2-line'
  if (/contract/i.test(statKey)) return 'ri-file-text-line'
  if (/polic/i.test(statKey)) return 'ri-file-list-3-line'
  if (/entity|partner|supplier/i.test(statKey)) return 'ri-building-line'
  if (/log/i.test(statKey)) return 'ri-history-line'
  if (/success/i.test(statKey)) return 'ri-checkbox-circle-line'
  if (/fail/i.test(statKey)) return 'ri-close-circle-line'
  if (/hazard/i.test(statKey)) return 'ri-alert-line'
  if (/accident/i.test(statKey)) return 'ri-error-warning-line'
  if (/nearMiss|near/i.test(statKey)) return 'ri-error-warning-line'
  if (/complaint|suggestion/i.test(statKey)) return 'ri-chat-3-line'
  if (/present|attend/i.test(statKey)) return 'ri-user-received-line'
  if (/absent/i.test(statKey)) return 'ri-user-unfollow-line'
  if (/compliant/i.test(statKey)) return 'ri-shield-check-line'
  if (/plan/i.test(statKey)) return 'ri-calendar-event-line'
  
return 'ri-bar-chart-line'
}
