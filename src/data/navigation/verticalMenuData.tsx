// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'
import type { getDictionary } from '@/utils/getDictionary'

const verticalMenuData = (dictionary: Awaited<ReturnType<typeof getDictionary>>): VerticalMenuDataType[] => {
  return [
    {
      label: (dictionary['navigation'] as any)?.modules || 'EHSS Modules',
      isSection: true,
      children: [
        // Module 1: Master Data & Compliance Management
        {
          label: (dictionary['navigation'] as any)?.module1_title || 'Master Data & Compliance Management',
          icon: 'ri-database-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
              href: '/master-data-compliance-management/company-info',
              icon: 'ri-dashboard-3-line'

              /* label: (dictionary['navigation'] as any)?.module1_services.company_info || 'Company Info',
              icon: 'ri-building-line',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
                  href: '/master-data-compliance-management/company-info',
                  icon: 'ri-dashboard-3-line'
                }
              ] */
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.safety_policy || 'Safety Policy',
              href: '/master-data-compliance-management/safety-policy',
              icon: 'ri-shield-check-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.safety_structure || 'Safety Structure',
              href: '/master-data-compliance-management/safety-structure',
              icon: 'ri-organization-chart'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.licenses_management || 'Licenses Management',
              href: '/master-data-compliance-management/licenses',
              icon: 'ri-file-shield-2-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.contracts_management || 'Contracts Management',
              href: '/master-data-compliance-management/contracts',
              icon: 'ri-file-text-line'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module1_services.external_entities_management ||
                'External Entities Management',
              href: '/master-data-compliance-management/external-entities',
              icon: 'ri-community-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.employees_management || 'Employees Management',
              href: '/master-data-compliance-management/employees',
              icon: 'ri-team-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.departments_sites || 'Departments & Sites',
              href: '/master-data-compliance-management/departments-sites',
              icon: 'ri-building-4-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.users_permissions || 'Users Permissions',
              href: '/master-data-compliance-management/users-permissions',
              icon: 'ri-user-3-line'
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
              label: (dictionary['navigation'] as any)?.module2_services['work-permits'] || 'Work Permits',
              icon: 'ri-file-check-line',
              children: [
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['work-permits-list'] || 'Work Permits List',
                  href: '/operations-safety/work-permits',
                  icon: 'ri-check-line'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['work-permits-settings'] ||
                    'Work Permits Settings',
                  href: '/operations-safety/work-permits-settings',
                  icon: 'ri-settings-4-line',
                  exactMatch: false,
                  activeUrl: '/operations-safety/work-permits-settings'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.inspection || 'Inspection',
              icon: 'ri-file-search-line',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['inspections-list'] || 'Inspection List',
                  href: '/operations-safety/inspections',
                  icon: 'ri-search-line',

                  // Active on list page AND on inspection detail pages (/operations-safety/inspections/[id])
                  exactMatch: false,
                  activeUrls: ['/operations-safety/inspections']
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['corrective-lists'] || 'Corrective Lists',
                  href: '/operations-safety/corrective-lists',
                  icon: 'ri-list-check-2'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services.settings || 'Settings',
                  href: '/operations-safety/settings',
                  icon: 'ri-settings-4-line',
                  exactMatch: false,
                  activeUrl: '/operations-safety/settings'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['inspections-statistics'] ||
                    'Inspections Statistics',
                  href: '/operations-safety/inspections-statistics',
                  icon: 'ri-bar-chart-grouped-line'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.audit_review || 'Audit & Review',
              icon: 'ri-file-search-line',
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
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.ehs_management || 'EHS Management',
              icon: 'ri-plant-line',
              children: [
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['environmental-cases-list'] ||
                    'Environmental Cases',
                  href: '/operations-safety/environmental-cases',
                  icon: 'ri-leaf-line',
                  exactMatch: false,
                  activeUrls: [
                    '/operations-safety/environmental-cases',
                    '/environmental/templates',
                    '/environmental/case-types',
                    '/environmental/dashboard'
                  ]
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['environmental-dashboard'] || 'EHS Dashboard',
                  href: '/environmental/dashboard',
                  icon: 'ri-dashboard-line'
                }
              ]
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['equipment-management'] || 'Equipment Management',
              icon: 'ri-tools-fill',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.module2_services['equipment-list'] || 'Equipment',
                  href: '/operations-safety/equipment',
                  icon: 'ri-tools-line',
                  exactMatch: false,
                  activeUrls: ['/operations-safety/equipment']
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['equipment-inspections'] || 'Inspections',
                  href: '/operations-safety/equipment/inspections',
                  icon: 'ri-file-search-line'
                },
                {
                  label: (dictionary['navigation'] as any)?.module2_services['equipment-ppms'] || 'PPMs',
                  href: '/operations-safety/equipment/ppms',
                  icon: 'ri-settings-3-line'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['equipment-calibrations'] || 'Calibrations',
                  href: '/operations-safety/equipment/calibrations',
                  icon: 'ri-scales-line'
                },
                {
                  label:
                    (dictionary['navigation'] as any)?.module2_services['equipment-dashboard'] || 'Equipment Dashboard',
                  href: '/operations-safety/equipment/dashboard',
                  icon: 'ri-dashboard-line'
                }
              ]
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.confined_spaces || 'Confined Spaces',
              href: '/operations-safety/confined-spaces',
              icon: 'ri-door-closed-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services.emergency_evacuation || 'Emergency Evacuation',
              href: '/operations-safety/emergency-evacuation',
              icon: 'ri-run-line'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services.employee_observations || 'Employee Observations',
              href: '/operations-safety/employee-observations',
              icon: 'ri-eye-line'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services.safety_tasks_evaluation ||
                'Safety Tasks Evaluation',
              href: '/operations-safety/safety-tasks-evaluation',
              icon: 'ri-task-line'
            }
          ]
        },

        // Module 3: Incidents & Investigation
        {
          label: (dictionary['navigation'] as any)?.incidentsAndInvestigation || 'Incidents & Investigation',
          icon: 'ri-error-warning-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
              href: '/incidents/dashboard',
              icon: 'ri-dashboard-line'
            },
            {
              label: (dictionary['navigation'] as any)?.incidentList || 'Incident List',
              href: '/incidents',
              icon: 'ri-list-check'
            },
            {
              label: (dictionary['navigation'] as any)?.correctiveActions || 'Corrective Actions',
              href: '/incidents/actions',
              icon: 'ri-tools-line'
            }
          ]
        },

        // Module 4: Training & Capacity Building
        {
          label: (dictionary['navigation'] as any)?.module4_title || 'Training & Capacity Building',
          icon: 'ri-building-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
              href: '/training/dashboard',
              icon: 'ri-dashboard-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_programs || 'Training Programs',
              href: '/training/programs',
              icon: 'ri-book-read-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_planning || 'Training Planning',
              href: '/training/plans',
              icon: 'ri-calendar-event-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_sessions || 'Training Sessions',
              href: '/training/sessions',
              icon: 'ri-presentation-line',
              exactMatch: false,
              activeUrl: '/training/sessions'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module4_services.training_certificates || 'Training Certificates',
              href: '/training/certificates',
              icon: 'ri-medal-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module4_services.training_record || 'My Training Record',
              href: '/training/employees/me/record',
              icon: 'ri-user-star-line',
              exactMatch: false,
              activeUrl: '/training/employees'
            }
          ]
        },

        // Module 5: Reports & Analytics
        {
          label: (dictionary['navigation'] as any)?.module5_title || 'Reports & Analytics',
          icon: 'ri-file-chart-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module5_services?.dashboard || 'Dashboard',
              href: '/reports/dashboard',
              icon: 'ri-dashboard-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.generate_report || 'Generate Report',
              href: '/reports/generate',
              icon: 'ri-add-circle-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.reports_list || 'Reports List',
              href: '/reports/reports-list',
              icon: 'ri-file-list-3-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.templates || 'Templates',
              href: '/reports/templates',
              icon: 'ri-file-settings-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.schedules || 'Schedules',
              href: '/reports/schedules',
              icon: 'ri-calendar-schedule-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.kpis || 'KPIs',
              href: '/reports/kpis',
              icon: 'ri-bar-chart-line'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.prebuilt_reports || 'Prebuilt Reports',
              href: '/reports/prebuilt',
              icon: 'ri-download-cloud-line'
            }
          ]
        },

        // Module 6: Risk Management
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
              icon: 'ri-file-list-3-line',

              // Active on list page AND on risk detail tabs (/apps/risk/[id]/*)
              exactMatch: false,
              activeUrls: ['/risk-management/risk-listing', '/apps/risk/']
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.job_risk_analysis || 'Job Risk Analysis',
              href: '/risk-management/job-risk-analysis',
              icon: 'ri-search-eye-line',

              // Active on list, create, and detail pages
              exactMatch: false,
              activeUrl: '/risk-management/job-risk-analysis'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module6_services.hazard_identification || 'Hazard Identification',
              href: '/risk-management/hazard-identification',
              icon: 'ri-alert-line',

              // Active on list page AND on hazard detail pages (/risk-management/hazard-identification/[id])
              exactMatch: false,
              activeUrl: '/risk-management/hazard-identification'
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.controls_management || 'Controls Management',
              href: '/risk-management/controls-management',
              icon: 'ri-settings-3-line',
              exactMatch: false,
              activeUrl: '/risk-management/controls-management'
            },
            {
              label: (dictionary['navigation'] as any)?.module6_services.risk_statistics || 'Risk Statistics',
              href: '/risk-management/statistics',
              icon: 'ri-pie-chart-line',
              exactMatch: false,
              activeUrl: '/risk-management/statistics'
            }
          ]
        },

        // First Aid MODULE 7
        {
          label: (dictionary['navigation'] as any)?.first_aid || 'First Aid',
          icon: 'ri-first-aid-kit-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.firstAidDashboard || 'First Aid Dashboard',
              href: '/first-aid/dashboard',
              icon: 'ri-dashboard-line',
              permissionKey: 'FirstAid.Manage'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidBoxes || 'First Aid Boxes',
              href: '/first-aid/boxes',
              icon: 'ri-inbox-line',
              exactMatch: false,
              activeUrl: '/first-aid/boxes'
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidAlerts || 'First Aid Alerts',
              href: '/first-aid/alerts',
              icon: 'ri-notification-3-line',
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
              icon: 'ri-file-list-line'
            },
            {
              label: (dictionary['navigation'] as any)?.documentLibrary_services.categories || 'Categories',
              href: '/document-library/categories',
              icon: 'ri-folder-line',
              permissionKey: 'DocumentLibrary.ManageCategories'
            },
            {
              label: (dictionary['navigation'] as any)?.documentLibrary_services.dashboard || 'Dashboard',
              href: '/document-library/dashboard',
              icon: 'ri-dashboard-line',
              permissionKey: 'DocumentLibrary.Upload'
            }
          ]
        },

        // Lookups
        {
          label: (dictionary['navigation'] as any)?.lookups_title || 'Lookup Management',
          icon: 'ri-database-2-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.lookups_list || 'Lookups',
              href: '/lookups',
              icon: 'ri-list-settings-line'
            },
            {
              label: (dictionary['navigation'] as any)?.lookups_statistics || 'Lookup Statistics',
              href: '/lookups/statistics',
              icon: 'ri-bar-chart-2-line'
            }
          ]
        },

        // Audit Logs
        {
          label: (dictionary['navigation'] as any)?.auditLogs_title || 'Audit Logs',
          icon: 'ri-file-list-3-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.auditLogs_services?.dashboard || 'Dashboard',
              href: '/audit-logs/dashboard',
              icon: 'ri-dashboard-line'
            },
            {
              label: (dictionary['navigation'] as any)?.auditLogs_services?.list || 'Activity Logs',
              href: '/audit-logs/list',
              icon: 'ri-list-check'
            }
          ]
        },

        // NIOSH Lifting Analysis
        {
          label: (dictionary['navigation'] as any)?.niosh_title || 'NIOSH Lifting Analysis',
          icon: 'ri-bar-chart-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.niosh_list || 'Lifting Analyses',
              href: '/niosh',
              icon: 'ri-list-check-2'
            }
          ]
        }
      ]
    }

    /* {
      label: (dictionary['navigation'] as any)?.settings || 'Settings',
      isSection: true,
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

export default verticalMenuData
