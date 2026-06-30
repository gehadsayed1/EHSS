// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'
import type { getDictionary } from '@/utils/getDictionary'

// Menu Imports
import { menuClasses } from '@menu/utils/menuClasses'

export const MENU_COLORS = {
  red: '#FF4C51',
  orange: '#FF8C00',
  amber: '#FFB400',
  yellow: '#FFD600',
  green: '#56CA00',
  teal: '#00BFA6',
  cyan: '#16B1FF',
  sky: '#0EA5E9',
  blue: '#1E88E5',
  indigo: '#5C6BC0',
  purple: '#8C57FF',
  violet: '#7C3AED',
  pink: '#E91E63',
  fuchsia: '#D946EF',
  rose: '#FF6B81',
  grey: '#8A8D93'
} as const

const verticalMenuData = (dictionary: Awaited<ReturnType<typeof getDictionary>>): VerticalMenuDataType[] => {
  return [
    // ── Business Dashboard ──────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.businessDashboard || 'Business Dashboard',
      href: '/dashboards/business',
      icon: 'ri-bar-chart-grouped-line',
      color: MENU_COLORS.teal,
      exactMatch: false,
      activeUrls: ['/dashboards/business']
    },

    // ── Executive Dashboard ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.executiveDashboard || 'Executive Dashboard',
      href: '/dashboards/executive',
      icon: 'ri-bar-chart-box-line',
      color: MENU_COLORS.purple,
      exactMatch: false,
      activeUrls: ['/dashboards/executive'],
      permissionKey: 'Dashboard.View',
      requiredRoles: ['Admin', 'CEO', 'SafetyManager']
    },

    // ── Administrative Dashboard ────────────────────────────────────────────────
    {
      label: (dictionary['landing'] as any)?.hero.title || 'Administrative Dashboard',
      href: '/dashboards/landing',
      icon: 'ri-shield-flash-line',
      color: MENU_COLORS.cyan,
      exactMatch: false,
      activeUrls: ['/dashboards/landing'],
      permissionKey: 'Dashboard.View',
      requiredRoles: ['Admin', 'CEO', 'SafetyManager']
    },

    // ── Admin Tasks ─────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.admin_tasks_title || 'Task Tracking',
      icon: 'ri-radar-line',
      href: '/admin-tasks',
      color: MENU_COLORS.blue,
      rootStyles: {
        [`& .${menuClasses.label}`]: { fontWeight: 800, fontSize: '15px' }
      }
    },

    // ── Company Information ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
      icon: 'ri-dashboard-3-line',
      color: MENU_COLORS.indigo,
      children: [
        {
          label: (dictionary['navigation'] as any)?.companyInfoTitle || 'Company Profile',
          href: '/master-data-compliance-management/company-info',
          icon: 'ri-dashboard-3-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Company.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.safety_policy || 'Safety Policy',
          href: '/master-data-compliance-management/safety-policy',
          icon: 'ri-shield-check-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'SafetyPolicy.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.safety_structure || 'Safety Structure',
          href: '/master-data-compliance-management/safety-structure',
          icon: 'ri-organization-chart',
          color: MENU_COLORS.indigo,
          permissionKey: 'SafetyRoles.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.licenses_management || 'Licenses Management',
          href: '/master-data-compliance-management/licenses',
          icon: 'ri-file-shield-2-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Licenses.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.contracts_management || 'Contracts Management',
          href: '/master-data-compliance-management/contracts',
          icon: 'ri-file-text-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Contracts.View'
        },
        {
          label:
            (dictionary['navigation'] as any)?.module1_services.external_entities_management ||
            'External Entities Management',
          href: '/master-data-compliance-management/external-entities',
          icon: 'ri-community-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'External.ViewOnly'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.employees_management || 'Employees Management',
          href: '/master-data-compliance-management/employees',
          icon: 'ri-team-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Employees.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.departments_sites || 'Departments & Sites',
          href: '/master-data-compliance-management/departments-sites',
          icon: 'ri-building-4-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Departments.View'
        },
        {
          label: (dictionary['navigation'] as any)?.module1_services.users_permissions || 'Users Permissions',
          href: '/master-data-compliance-management/users-permissions',
          icon: 'ri-user-3-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Users.View'
        }
      ]
    },

    // ── Operations & Safety ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.operationsSafety || 'Operations & Safety',
      isSection: true,
      children: [
        // Work Permits
        {
          label:
            (dictionary['navigation'] as any)?.module2_services['work-permit'] ||
            (dictionary['navigation'] as any)?.module2_services['work-permits'] ||
            'Work Permits',
          icon: 'ri-file-check-line',
          color: MENU_COLORS.teal,
          permissionKey: 'Permits.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['work-permits-list'] || 'Work Permits',
              href: '/operations-safety/work-permits',
              icon: 'ri-list-check',
              color: MENU_COLORS.teal,
              exactMatch: false,
              activeUrls: ['/operations-safety/work-permits']
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['work-permits-templates'] ||
                (dictionary['module_2'] as any)?.workPermits?.settings?.['work-permits-templates-list'] ||
                'Work Permit Templates',
              href: '/work-permits/templates',
              icon: 'ri-file-list-3-line',
              color: MENU_COLORS.teal,
              exactMatch: false,
              activeUrls: ['/work-permits/templates']
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['work-permits-types'] ||
                (dictionary['module_2'] as any)?.workPermits?.settings?.['work-permits-types-list'] ||
                'Work Permit Types',
              href: '/work-permits/types',
              icon: 'ri-price-tag-3-line',
              color: MENU_COLORS.teal,
              exactMatch: false,
              activeUrls: ['/work-permits/types']
            }
          ]
        },

        // Inspection
        {
          label: (dictionary['navigation'] as any)?.module2_services.inspection || 'Inspection',
          icon: 'ri-file-search-line',
          color: MENU_COLORS.orange,
          permissionKey: 'Inspections.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['inspections-list'] || 'Inspection List',
              href: '/operations-safety/inspections',
              icon: 'ri-search-line',
              color: MENU_COLORS.orange,
              exactMatch: false,
              activeUrls: [
                '/operations-safety/inspections',
                '/inspection-templates',
                '/inspection-types',
                '/inspection-checklists'
              ],
              notActiveUrls: ['/operations-safety/inspections-statistics']
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['corrective-lists'] || 'Corrective Lists',
              href: '/operations-safety/corrective-lists',
              icon: 'ri-list-check-2',
              color: MENU_COLORS.orange
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['inspections-statistics'] ||
                'Inspections Statistics',
              href: '/operations-safety/inspections-statistics',
              icon: 'ri-bar-chart-grouped-line',
              color: MENU_COLORS.orange,
              exactMatch: false,
              activeUrls: ['/operations-safety/inspections-statistics']
            },
          ]
        },

        // Audits
        {
          label: (dictionary['navigation'] as any)?.module2_services.audit_review || 'Audit & Review',
          icon: 'ri-file-search-line',
          color: MENU_COLORS.blue,
          permissionKey: 'Audits.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['audits-list'] || 'Audits',
              href: '/operations-safety/audits',
              icon: 'ri-clipboard-line',
              exactMatch: false,
              activeUrls: ['/operations-safety/audits'],
              notActiveUrls: [
                '/operations-safety/audits/settings',
                '/operations-safety/audits/templates',
                '/operations-safety/audits/findings',
                '/operations-safety/audits/my-findings',
                '/operations-safety/audits/statistics'
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['audit-settings'] || 'Audit Types',
              href: '/operations-safety/audits/settings',
              icon: 'ri-price-tag-3-line',
              color: MENU_COLORS.blue
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['audit-templates'] || 'Audit Templates',
              href: '/operations-safety/audits/templates',
              icon: 'ri-file-list-3-line',
              color: MENU_COLORS.blue
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['audit-findings'] || 'Audit Findings',
              href: '/operations-safety/audits/findings',
              icon: 'ri-list-check'
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['my-audit-findings'] || 'My Findings',
              href: '/operations-safety/audits/my-findings',
              icon: 'ri-task-line',
              color: MENU_COLORS.blue
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['audit-statistics'] ||
                'Audit Statistics',
              href: '/operations-safety/audits/statistics',
              icon: 'ri-bar-chart-grouped-line',
              color: MENU_COLORS.blue
            }
          ]
        },

        // Incidents & Investigation
        {
          label: (dictionary['navigation'] as any)?.incidentsAndInvestigation || 'Incidents & Investigation',
          icon: 'ri-error-warning-line',
          color: MENU_COLORS.red,
          children: [
            {
              label: (dictionary['navigation'] as any)?.incidentList || 'Incident List',
              href: '/incidents',
              exactMatch: false,
              activeUrls: ['/incidents'],
              notActiveUrls: ['/incidents/dashboard', '/incidents/actions', '/incidents/report'],
              icon: 'ri-list-check',
              color: MENU_COLORS.red,
              permissionKey: 'Incidents.View'
            },
            {
              label: (dictionary['navigation'] as any)?.correctiveActions || 'Corrective Actions',
              href: '/incidents/actions',
              icon: 'ri-tools-line',
              color: MENU_COLORS.red,
              permissionKey: 'CorrectiveActions.View'
            },
            {
              label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
              href: '/incidents/dashboard',
              exactMatch: true,
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.red,
              permissionKey: 'Incidents.View'
            }
          ]
        },

        // Risk Management
        {
          label: (dictionary['navigation'] as any)?.module6_title || 'Risks',
          icon: 'ri-asterisk',
          color: MENU_COLORS.amber,
          children: [
            {
              label:
                (dictionary['navigation'] as any)?.risk ||
                (dictionary['navigation'] as any)?.module6_services.risk_register ||
                'Risk Register',
              href: '/risk-management/risk-listing',
              icon: 'ri-file-list-3-line',
              color: MENU_COLORS.amber,
              exactMatch: false,
              activeUrls: ['/risk-management/risk-listing', '/apps/risk/'],
              permissionKey: 'Risks.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.job_risk_analysis || 'Job Risk Analysis',
              href: '/risk-management/job-risk-analysis',
              icon: 'ri-search-eye-line',
              color: MENU_COLORS.amber,
              exactMatch: false,
              activeUrl: '/risk-management/job-risk-analysis',
              permissionKey: 'JSA.View'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module6_services.hazard_identification || 'Hazard Identification',
              href: '/risk-management/hazard-identification',
              icon: 'ri-alert-line',
              color: MENU_COLORS.amber,
              exactMatch: false,
              activeUrl: '/risk-management/hazard-identification',
              permissionKey: 'Hazards.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.controls_management || 'Controls Management',
              href: '/risk-management/controls-management',
              icon: 'ri-settings-3-line',
              color: MENU_COLORS.amber,
              exactMatch: false,
              activeUrl: '/risk-management/controls-management',
              permissionKey: 'Controls.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.risk_statistics || 'Risk Statistics',
              href: '/risk-management/statistics',
              icon: 'ri-pie-chart-line',
              color: MENU_COLORS.amber,
              exactMatch: false,
              activeUrl: '/risk-management/statistics',
              permissionKey: 'Risks.View'
            }
          ]
        },

        // Environmental
        {
          label: (dictionary['navigation'] as any)?.module2_services.ehs_management || 'EHS Management',
          icon: 'ri-plant-line',
          color: MENU_COLORS.green,
          permissionKey: 'Environmental.View',
          children: [
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['environmental-cases-list'] ||
                'Environmental Cases',
              href: '/operations-safety/environmental-cases',
              icon: 'ri-leaf-line',
              color: MENU_COLORS.green,
              exactMatch: false,
              activeUrls: [
                '/operations-safety/environmental-cases',
                '/environmental/templates',
                '/environmental/case-types'
              ]
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['environmental-dashboard'] || 'EHS Dashboard',
              href: '/environmental/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.green
            }
          ]
        },

        // Confined Spaces
        {
          label: (dictionary['navigation'] as any)?.module2_services.confined_spaces || 'Confined Spaces',
          icon: 'ri-door-closed-line',
          color: MENU_COLORS.cyan,
          permissionKey: 'ConfinedSpaces.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services.confined_spaces || 'Confined Spaces',
              href: '/operations-safety/confined-spaces',
              icon: 'ri-list-check',
              color: MENU_COLORS.cyan,
              exactMatch: false,
              activeUrls: ['/operations-safety/confined-spaces']
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['confined-spaces-statistics'] ||
                'Confined Spaces Statistics',
              href: '/confined-space/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.cyan
            }
          ]
        },

        // Emergency Evacuation
        {
          label: (dictionary['navigation'] as any)?.module2_services.emergency_evacuation || 'Evacuation and Emergency',
          icon: 'ri-run-line',
          color: MENU_COLORS.yellow,
          permissionKey: 'Evacuation.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['evacuations-list'] || 'Evacuations',
              href: '/operations-safety/evacuations',
              icon: 'ri-list-check',
              color: MENU_COLORS.yellow,
              exactMatch: false,
              activeUrls: ['/operations-safety/evacuations']
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['evacuation-templates'] ||
                'Evacuation Templates',
              href: '/evacuation/templates',
              icon: 'ri-file-list-3-line',
              color: MENU_COLORS.yellow
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['evacuation-dashboard'] ||
                'Evacuation Dashboard',
              href: '/evacuation/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.yellow
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['evacuation-team-assignments'] ||
                'Team Assignments',
              href: '/evacuation/team-assignments',
              icon: 'ri-team-line',
              color: MENU_COLORS.yellow
            }
          ]
        },

        // Equipment Management
        {
          label:
            (dictionary['navigation'] as any)?.module2_services['equipment-management'] || 'Equipment Management',
          icon: 'ri-tools-fill',
          color: MENU_COLORS.pink,
          permissionKey: 'Equipment.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-list'] || 'Equipment',
              href: '/operations-safety/equipment',
              icon: 'ri-tools-line',
              color: MENU_COLORS.pink,
              exactMatch: false,
              activeUrls: ['/operations-safety/equipment']
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-inspections'] || 'Inspections',
              href: '/operations-safety/equipment/inspections',
              icon: 'ri-file-search-line',
              color: MENU_COLORS.pink
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-ppms'] || 'PPMs',
              href: '/operations-safety/equipment/ppms',
              icon: 'ri-settings-3-line',
              color: MENU_COLORS.pink
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['equipment-calibrations'] || 'Calibrations',
              href: '/operations-safety/equipment/calibrations',
              icon: 'ri-scales-line',
              color: MENU_COLORS.pink
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['equipment-dashboard'] || 'Equipment Dashboard',
              href: '/operations-safety/equipment/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.pink
            }
          ]
        },

        // Reports
        {
          label: (dictionary['navigation'] as any)?.module5_title || 'Reports & Analytics',
          icon: 'ri-file-chart-line',
          color: MENU_COLORS.purple,
          children: [
            {
              label: (dictionary['navigation'] as any)?.module5_services?.reports_list || 'Reports List',
              href: '/reports/reports-list',
              icon: 'ri-file-list-3-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.generate_report || 'Generate Report',
              href: '/reports/generate',
              icon: 'ri-add-circle-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.templates || 'Templates',
              href: '/reports/templates',
              icon: 'ri-file-settings-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.schedules || 'Schedules',
              href: '/reports/schedules',
              icon: 'ri-calendar-schedule-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.kpis || 'KPIs',
              href: '/reports/kpis',
              icon: 'ri-bar-chart-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.prebuilt_reports || 'Prebuilt Reports',
              href: '/reports/prebuilt',
              icon: 'ri-download-cloud-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.dashboard || 'Dashboard',
              href: '/reports/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.purple,
              permissionKey: 'Reports.View'
            }
          ]
        },

        // Task
        {
          label:
            (dictionary['navigation'] as any)?.module2_services.safety_tasks_evaluation ||
            'Safety Tasks Evaluation',
          icon: 'ri-task-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Tasks.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services.tasks || 'Tasks',
              href: '/task',
              icon: 'ri-list-check',
              color: MENU_COLORS.indigo,
              exactMatch: false,
              activeUrls: ['/task'],
              notActiveUrls: ['/task/dashboard', '/task/ratings']
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['task-ratings'] || 'My Ratings',
              href: '/task/ratings',
              icon: 'ri-star-line',
              color: MENU_COLORS.indigo
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['task-dashboard'] || 'Task Dashboard',
              href: '/task/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.indigo
            }
          ]
        },

        // First Aid
        {
          label: (dictionary['navigation'] as any)?.first_aid || 'First Aid',
          icon: 'ri-first-aid-kit-line',
          color: MENU_COLORS.rose,
          children: [
        {
          label: (dictionary['navigation'] as any)?.firstAidBoxes || 'First Aid Boxes',
          href: '/first-aid/boxes',
          icon: 'ri-inbox-line',
          color: MENU_COLORS.rose,
          exactMatch: false,
          activeUrl: '/first-aid/boxes',
          permissionKey: 'FirstAid.View'
        },
            {
              label: (dictionary['navigation'] as any)?.firstAidItems || 'Items',
              href: '/first-aid/items',
              icon: 'ri-medicine-bottle-line',
              color: MENU_COLORS.rose,
              permissionKey: 'FirstAid.Edit'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidAlerts || 'First Aid Alerts',
              href: '/first-aid/alerts',
              icon: 'ri-notification-3-line',
              color: MENU_COLORS.rose,
              permissionKey: 'FirstAid.View'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidDashboard || 'First Aid Dashboard',
              href: '/first-aid/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.rose,
              permissionKey: 'FirstAid.Manage'
            }
          ]
        },

        // NIOSH
        {
          label: (dictionary['navigation'] as any)?.niosh_title || 'NIOSH Lifting Analysis',
          icon: 'ri-bar-chart-line',
          color: MENU_COLORS.fuchsia,
          requiredRoles: ['Admin', 'CEO', 'SafetyManager'],
          children: [
            {
              label: (dictionary['navigation'] as any)?.niosh_list || 'Lifting Analyses',
              href: '/niosh',
              icon: 'ri-list-check-2',
              color: MENU_COLORS.fuchsia
            }
          ]
        },

        // Training
        {
          label: (dictionary['navigation'] as any)?.module4_title || 'Training & Capacity Building',
          icon: 'ri-building-2-line',
          color: MENU_COLORS.sky,
          children: [
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_programs || 'Training Programs',
              href: '/training/programs',
              icon: 'ri-book-read-line',
              color: MENU_COLORS.sky,
              permissionKey: 'TrainingPrograms.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_planning || 'Training Planning',
              href: '/training/plans',
              icon: 'ri-calendar-event-line',
              color: MENU_COLORS.sky,
              permissionKey: 'TrainingPlans.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_sessions || 'Training Sessions',
              href: '/training/sessions',
              icon: 'ri-presentation-line',
              color: MENU_COLORS.sky,
              exactMatch: false,
              activeUrl: '/training/sessions',
              permissionKey: 'TrainingSessions.View'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module4_services.training_certificates || 'Training Certificates',
              href: '/training/certificates',
              icon: 'ri-medal-line',
              color: MENU_COLORS.sky,
              permissionKey: 'TrainingCertificates.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_record || 'My Training Record',
              href: '/training/employees/me/record',
              icon: 'ri-user-star-line',
              color: MENU_COLORS.sky,
              exactMatch: false,
              activeUrl: '/training/employees',
              permissionKey: 'TrainingAttendance.View'
            },
            {
              label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
              href: '/training/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.sky,
              permissionKey: 'TrainingPrograms.View'
            }
          ]
        },

        // Observation
        {
          label: (dictionary['navigation'] as any)?.observation || 'Observation',
          icon: 'ri-eye-line',
          color: MENU_COLORS.grey,
          permissionKey: 'Observations.View',
          children: [
            {
              label:
                (dictionary['navigation'] as any)?.module2_services.employee_observations ||
                'Employee Observations',
              href: '/observation',
              icon: 'ri-list-check',
              color: MENU_COLORS.grey,
              exactMatch: false,
              activeUrls: ['/observation'],
              notActiveUrls: ['/observation/dashboard']
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['observation-dashboard'] ||
                'Observation Dashboard',
              href: '/observation/dashboard',
              icon: 'ri-dashboard-line',
              color: MENU_COLORS.grey
            }
          ]
        }
      ]
    },

    // ── SPI ─────────────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.spi_title || 'Service Performance Indicators',
      icon: 'ri-donut-chart-line',
      color: MENU_COLORS.violet,
      requiredRoles: ['Admin', 'CEO', 'SafetyManager'],
      children: [
        {
          label: (dictionary['navigation'] as any)?.spi_dashboard || 'SPI Dashboard',
          href: '/spi',
          icon: 'ri-dashboard-line',
          color: MENU_COLORS.violet,
          exactMatch: true
        },
        {
          label: (dictionary['navigation'] as any)?.spi_accidentRate || 'Accident Rate',
          href: '/spi/accident-rate',
          icon: 'ri-bar-chart-line',
          color: MENU_COLORS.violet
        },
        {
          label: (dictionary['navigation'] as any)?.spi_ltir || 'LTIR',
          href: '/spi/ltir',
          icon: 'ri-health-book-line',
          color: MENU_COLORS.violet
        },
        {
          label: (dictionary['navigation'] as any)?.spi_ltifr || 'LTIFR',
          href: '/spi/ltifr',
          icon: 'ri-line-chart-line',
          color: MENU_COLORS.violet
        },
        {
          label: (dictionary['navigation'] as any)?.spi_accidentCostRate || 'Accident Cost Rate',
          href: '/spi/accident-cost-rate',
          icon: 'ri-money-dollar-circle-line',
          color: MENU_COLORS.violet
        }
      ]
    },

    // ── Documents & Library ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.documentLibrary_title || 'Document Library',
      icon: 'ri-book-open-line',
      color: MENU_COLORS.blue,
      permissionKey: 'DocumentLibrary.View',
      children: [
        {
          label: (dictionary['navigation'] as any)?.documentLibrary_services.documents || 'Documents',
          href: '/document-library',
          icon: 'ri-file-list-line',
          color: MENU_COLORS.blue,
          permissionKey: 'DocumentLibrary.View'
        },
        {
          label: (dictionary['navigation'] as any)?.documentLibrary_services.categories || 'Categories',
          href: '/document-library/categories',
          icon: 'ri-folder-line',
          color: MENU_COLORS.blue,
          permissionKey: 'DocumentLibrary.View'
        },
        {
          label: (dictionary['navigation'] as any)?.documentLibrary_services.dashboard || 'Dashboard',
          href: '/document-library/dashboard',
          icon: 'ri-dashboard-line',
          color: MENU_COLORS.blue,
          permissionKey: 'DocumentLibrary.View'
        }
      ]
    },

    // ── Notifications ───────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.notifications_title || 'Notifications',
      icon: 'ri-notification-3-line',
      color: MENU_COLORS.cyan,
      children: [
        {
          label: (dictionary['navigation'] as any)?.notifications_all || 'All Notifications',
          href: '/notifications',
          exactMatch: false,
          activeUrls: ['/notifications'],
          notActiveUrls: ['/notifications/compose'],
          icon: 'ri-list-check'
        },
        {
          label: (dictionary['navigation'] as any)?.notifications_send || 'Send Notification',
          href: '/notifications/compose',
          icon: 'ri-send-plane-line',
          requiredRoles: ['Admin']
        }
      ]
    },

    // ── Lookup Management ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.lookups_title || 'Lookup Management',
      icon: 'ri-database-2-line',
      color: MENU_COLORS.indigo,
      permissionKey: 'Users.ManagePermissions',
      children: [
        {
          label: (dictionary['navigation'] as any)?.lookups_list || 'Lookups',
          href: '/lookups',
          icon: 'ri-list-settings-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Users.ManagePermissions'
        },
        {
          label: (dictionary['navigation'] as any)?.lookups_statistics || 'Lookup Statistics',
          href: '/lookups/statistics',
          icon: 'ri-bar-chart-2-line',
          color: MENU_COLORS.indigo,
          permissionKey: 'Users.ManagePermissions'
        }
      ]
    },

    // ── Audit Logs ──────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.auditLogs_title || 'Activity Log',
      icon: 'ri-file-list-3-line',
      color: MENU_COLORS.orange,
      children: [
        {
          label: (dictionary['navigation'] as any)?.auditLogs_services?.list || 'Activity Log',
          href: '/audit-logs/list',
          icon: 'ri-list-check',
          color: MENU_COLORS.orange,
          permissionKey: 'AuditLog.View'
        },
        {
          label: (dictionary['navigation'] as any)?.auditLogs_services?.dashboard || 'Dashboard',
          href: '/audit-logs/dashboard',
          icon: 'ri-dashboard-line',
          color: MENU_COLORS.orange,
          permissionKey: 'AuditLog.View'
        }
      ]
    }
  ]
}

export default verticalMenuData
