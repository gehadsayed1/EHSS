// Type Imports
import type { HorizontalMenuDataType } from '@/types/menuTypes'
import type { getDictionary } from '@/utils/getDictionary'

const horizontalMenuData = (dictionary: Awaited<ReturnType<typeof getDictionary>>): HorizontalMenuDataType[] => {
  return [
    {
      label: (dictionary['navigation'] as any)?.dashboards || 'Dashboards',
      icon: 'ri-home-smile-line',
      permissionKey: 'Dashboard.View',
      children: [
        /* PHASE 2: restore dashboard menu entry
        {
          label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
          href: '/dashboards/dashboard',
          icon: 'ri-dashboard-3-line',
          permissionKey: 'Dashboard.View',
          requiredRoles: ['Admin', 'CEO', 'SafetyManager']
        },
        */
        {
          label: (dictionary['navigation'] as any)?.executiveDashboard || 'Executive Dashboard',
          href: '/dashboards/executive',
          icon: 'ri-bar-chart-box-line',
          permissionKey: 'Dashboard.View',
          requiredRoles: ['Admin', 'CEO', 'SafetyManager']
        },
        {
          label: (dictionary['navigation'] as any)?.systemStatsDashboard || 'Administrative Dashboard',
          href: '/dashboards/landing',
          icon: 'ri-line-chart-line',
          permissionKey: 'Dashboard.View',
          requiredRoles: ['Admin', 'CEO', 'SafetyManager']
        },
        {
          label: (dictionary['navigation'] as any)?.businessDashboard || 'Business Dashboard',
          href: '/dashboards/business',
          icon: 'ri-bar-chart-grouped-line'
        }
      ]
    },

    // ── Admin & Monitoring ────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.admin_title || 'Admin & Monitoring',
      icon: 'ri-shield-keyhole-line',
      children: [
        {
          label: (dictionary['navigation'] as any)?.admin_tasks_title || 'Task Tracking',
          href: '/admin-tasks',
          icon: 'ri-radar-line'
        },
        {
          label: (dictionary['navigation'] as any)?.notifications_title || 'Notifications',
          icon: 'ri-notification-3-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.notifications_all || 'All Notifications',
              href: '/notifications',
              exactMatch: false,
              activeUrls: ['/notifications'],
              icon: 'ri-list-check'
            },
            {
              label: (dictionary['navigation'] as any)?.notifications_send || 'Send Notification',
              href: '/notifications/compose',
              exactMatch: false,
              activeUrls: ['/notifications'],
              icon: 'ri-send-plane-line',
              requiredRoles: ['Admin']
            }
          ]
        }
      ]
    },
    {
      label: (dictionary['navigation'] as any)?.modules || 'EHSS Modules',
      children: [
        // Module 1: Master Data & Compliance Management
        {
          label: (dictionary['navigation'] as any)?.module1_title || 'Master Data & Compliance Management',
          icon: 'ri-database-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module1_services.company_info || 'Company Info',
              href: '/master-data-compliance-management/company-info',
              permissionKey: 'Company.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.safety_policy || 'Safety Policy',
              href: '/master-data-compliance-management/safety-policy',
              permissionKey: 'SafetyPolicy.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.safety_structure || 'Safety Structure',
              href: '/master-data-compliance-management/safety-structure',
              permissionKey: 'SafetyRoles.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.licenses_management || 'Licenses Management',
              href: '/master-data-compliance-management/licenses',
              permissionKey: 'Licenses.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.contracts_management || 'Contracts Management',
              href: '/master-data-compliance-management/contracts',
              permissionKey: 'Contracts.View'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module1_services.external_entities_management ||
                'External Entities Management',
              href: '/master-data-compliance-management/external-entities',
              permissionKey: 'External.ViewOnly'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.employees_management || 'Employees Management',
              href: '/master-data-compliance-management/employees',
              permissionKey: 'Employees.View'
            }

            // {
            //   label: (dictionary['navigation'] as any)?.module1_services.roles_permissions || 'Roles & Permissions',
            //   href: '/master-data-compliance-management/roles-permissions'
            // },
            // {
            //   label: (dictionary['navigation'] as any)?.module1_services.alerts_reminders_system || 'Alerts & Reminders System',
            //   href: '/master-data-compliance-management/alerts-reminders'
            // }
          ]
        },

        // Module 2: Operations & Safety
        {
          label: (dictionary['navigation'] as any)?.operationsSafety || 'Operations & Safety',
          icon: 'ri-safe-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services.work_permits || 'Work Permits',
              href: '/operations-safety/work-permits',
              permissionKey: 'Permits.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.inspection || 'Inspection',
              icon: 'ri-file-search-line',
              permissionKey: 'Inspections.View',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['inspections-list'] || 'Inspection List',
                  href: '/operations-safety/inspections'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['corrective-lists'] || 'Corrective Lists',
                  href: '/operations-safety/corrective-lists'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['inspections-statistics'] ||
                    'Inspections Statistics',
                  href: '/operations-safety/inspections-statistics'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.audit_review || 'Audit & Review',
              icon: 'ri-file-search-line',
              permissionKey: 'Audits.View',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['audit-settings'] || 'Audit Types',
                  href: '/operations-safety/audits/settings',
                  icon: 'ri-price-tag-3-line'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['audit-templates'] || 'Audit Templates',
                  href: '/operations-safety/audits/templates',
                  icon: 'ri-file-list-3-line'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['audits-list'] || 'Audits',
                  href: '/operations-safety/audits',
                  icon: 'ri-clipboard-line'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['my-audit-findings'] || 'My Findings',
                  href: '/operations-safety/audits/my-findings',
                  icon: 'ri-task-line'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['audit-statistics'] ||
                    'Audit Statistics',
                  href: '/operations-safety/audits/statistics',
                  icon: 'ri-bar-chart-grouped-line'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.ehs_management || 'EHS Management',
              icon: 'ri-plant-line',
              permissionKey: 'Environmental.View',
              children: [
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['environmental-cases-list'] ||
                    'Environmental Cases',
                  href: '/operations-safety/environmental-cases'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.confined_spaces || 'Confined Spaces',
              icon: 'ri-door-closed-line',
              permissionKey: 'ConfinedSpaces.View',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services.confined_spaces || 'Confined Spaces',
                  href: '/operations-safety/confined-spaces'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['confined-spaces-statistics'] ||
                    'Confined Spaces Statistics',
                  href: '/confined-space/dashboard'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.emergency_evacuation || 'Emergency Evacuation',
              icon: 'ri-run-line',
              permissionKey: 'Evacuation.View',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['evacuations-list'] || 'Evacuations',
                  href: '/operations-safety/evacuations'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['evacuation-team-assignments'] ||
                    'Team Assignments',
                  href: '/evacuation/team-assignments'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.equipment_safety || 'Equipment Safety',
              href: '/operations-safety/equipment',
              permissionKey: 'Equipment.View'
            },
              {
                label: (dictionary['navigation'] as any)?.observation || 'Observation',
                icon: 'ri-eye-line',
                permissionKey: 'Observations.View',
                children: [
                  {
                    label:
                      (dictionary['navigation'] as any)?.module2_services.employee_observations ||
                      'Employee Observations',
                    href: '/observation',
                    icon: 'ri-list-check'
                  },
                  {
                    label:
                      (dictionary['navigation'] as any)?.module2_services['observation-dashboard'] ||
                      'Observation Dashboard',
                    href: '/observation/dashboard',
                    icon: 'ri-dashboard-line'
                  }
                ]
              },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services.safety_tasks_evaluation ||
                'Safety Tasks Evaluation',
              icon: 'ri-task-line',
              permissionKey: 'Tasks.View',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['task-dashboard'] || 'Task Dashboard',
                  href: '/task/dashboard',
                  icon: 'ri-dashboard-line'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services.tasks || 'Tasks',
                  href: '/task',
                  icon: 'ri-list-check',
                  exactMatch: false,
                  activeUrls: ['/task'],
                  notActiveUrls: ['/task/dashboard', '/task/ratings']
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['task-ratings'] || 'My Ratings',
                  href: '/task/ratings',
                  icon: 'ri-star-line'
                }
              ]
            },
            // Incidents & Investigation
            {
              label: (dictionary['navigation'] as any)?.incidentsAndInvestigation || 'Incidents & Investigation',
              icon: 'ri-error-warning-line',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
                  href: '/incidents/dashboard',
                  permissionKey: 'Incidents.View'
                },
                {
                  label: (dictionary['navigation'] as any)?.incidentList || 'Incident List',
                  href: '/incidents',
                  exactMatch: false,
                  activeUrl: '/incidents',
                  notActiveUrls: ['/incidents/dashboard', '/incidents/actions', '/incidents/report'],
                  permissionKey: 'Incidents.View'
                },
                {
                  label: (dictionary['navigation'] as any)?.correctiveActions || 'Corrective Actions',
                  href: '/incidents/actions',
                  permissionKey: 'CorrectiveActions.View'
                }
              ]
            },
            // Risk Management
            {
              label: (dictionary['navigation'] as any)?.module6_title || 'Risk Management',
              icon: 'ri-asterisk',
              children: [
                {
                  label:
                    (dictionary['navigation'] as any)?.risk ||
                    (dictionary['navigation'] as any)?.module6_services.risk_register ||
                    'Risk Register',
                  href: '/risk-management/risk-listing',
                  permissionKey: 'Risks.View'
                },
                {
                  label: (dictionary['navigation'] as any)?.module6_services.job_risk_analysis || 'Job Risk Analysis',
                  href: '/risk-management/job-risk-analysis',
                  permissionKey: 'JSA.View'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module6_services.hazard_identification || 'Hazard Identification',
                  href: '/risk-management/hazard-identification',
                  permissionKey: 'Hazards.View'
                },
                {
                  label: (dictionary['navigation'] as any)?.module6_services.controls_management || 'Controls Management',
                  href: '/risk-management/controls-management',
                  permissionKey: 'Controls.View'
                },
                {
                  label: (dictionary['navigation'] as any)?.module6_services.risk_statistics || 'Risk Statistics',
                  href: '/risk-management/statistics',
                  permissionKey: 'Risks.View'
                }
              ]
            }
          ]
        },

        // Module 4: Training & Capacity Building
        {
          label: (dictionary['navigation'] as any)?.module4_title || 'Training & Capacity Building',
          icon: 'ri-building-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.trainingStatistics || 'Training Statistics',
              href: '/apps/training/dashboard',
              permissionKey: 'TrainingPrograms.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_programs || 'Training Programs',
              href: '/training/programs',
              permissionKey: 'TrainingPrograms.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_planning || 'Training Planning',
              href: '/training/plans',
              permissionKey: 'TrainingPlans.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_sessions || 'Training Sessions',
              href: '/training/sessions',
              exactMatch: false,
              activeUrl: '/training/sessions',
              permissionKey: 'TrainingSessions.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_record || 'My Training Record',
              href: '/training/employees/me/record',
              exactMatch: false,
              activeUrl: '/training/employees',
              permissionKey: 'TrainingAttendance.View'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module4_services.training_certificates || 'Training Certificates',
              href: '/training/certificates',
              permissionKey: 'TrainingCertificates.View'
            }
          ]
        },

        // Module 5: Reports & Analytics
        {
          label: (dictionary['navigation'] as any)?.module5_title || 'Reports & Analytics',
          icon: 'ri-file-ai-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module5_services.operational_reports || 'Reports List',
              href: '/reports/reports-list',
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services.incident_reports || 'Generate Report',
              href: '/reports/generate',
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services.training_reports || 'Prebuilt Reports',
              href: '/reports/prebuilt',
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services.executive_summaries || 'Report Templates',
              href: '/reports/templates',
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services.dashboards_kpi || 'Dashboards & KPI',
              href: '/reports/kpis',
              permissionKey: 'Reports.View'
            }
          ]
        },

        // First Aid
        {
          label: (dictionary['navigation'] as any)?.first_aid || 'First Aid',
          icon: 'ri-first-aid-kit-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.firstAidDashboard || 'First Aid Dashboard',
              href: '/first-aid/dashboard',
              permissionKey: 'FirstAid.View'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidBoxes || 'First Aid Boxes',
              href: '/first-aid/boxes',
              permissionKey: 'FirstAid.View'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidAlerts || 'First Aid Alerts',
              href: '/first-aid/alerts',
              permissionKey: 'FirstAid.View'
            }
          ]
        },

        // Document Library
        {
          label: (dictionary['navigation'] as any)?.documentLibrary_title || 'Document Library',
          icon: 'ri-book-open-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.documentLibrary_services.documents || 'Documents',
              href: '/document-library',
              permissionKey: 'DocumentLibrary.View'
            },
            {
              label: (dictionary['navigation'] as any)?.documentLibrary_services.categories || 'Categories',
              href: '/document-library/categories',
              permissionKey: 'DocumentLibrary.View'
            },
            {
              label: (dictionary['navigation'] as any)?.documentLibrary_services.dashboard || 'Dashboard',
              href: '/document-library/dashboard',
              permissionKey: 'DocumentLibrary.View'
            }
          ]
        },

        // SPI — Service Performance Indicators
        {
          label: (dictionary['navigation'] as any)?.spi_title || 'Service Performance Indicators',
          icon: 'ri-donut-chart-line',
          requiredRoles: ['Admin', 'CEO', 'SafetyManager'],
          children: [
            {
              label: (dictionary['navigation'] as any)?.spi_dashboard || 'SPI Dashboard',
              href: '/spi',
              icon: 'ri-dashboard-line'
            },
            {
              label: (dictionary['navigation'] as any)?.spi_accidentRate || 'Accident Rate',
              href: '/spi/accident-rate',
              icon: 'ri-bar-chart-line'
            },
            {
              label: (dictionary['navigation'] as any)?.spi_ltir || 'LTIR',
              href: '/spi/ltir',
              icon: 'ri-health-book-line'
            },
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

      ]
    },

    /* {
      label: (dictionary['navigation'] as any)?.settings || 'Settings',
      children: [
        {
          label: (dictionary['navigation'] as any)?.userProfile || 'User Profile',
          icon: 'ri-user-settings-line',
          href: '/pages/user-profile'
        },
        {
          label: (dictionary['navigation'] as any)?.rolesPermissions || 'Roles & Permissions',
          icon: 'ri-lock-2-line',
          href: '/apps/roles'
        }
      ]
    } */
  ]
}

export default horizontalMenuData
