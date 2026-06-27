// Type Imports
import type { HorizontalMenuDataType } from '@/types/menuTypes'
import type { getDictionary } from '@/utils/getDictionary'

const horizontalMenuData = (dictionary: Awaited<ReturnType<typeof getDictionary>>): HorizontalMenuDataType[] => {
  return [
    // ── Dashboards ──────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.dashboards || 'Dashboards',
      icon: 'ri-home-smile-line',
      permissionKey: 'Dashboard.View',
      children: [
        {
          label: (dictionary['navigation'] as any)?.businessDashboard || 'Business Dashboard',
          href: '/dashboards/business',
          icon: 'ri-bar-chart-grouped-line'
        },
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
        }
      ]
    },

    // ── Admin ───────────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.admin_title || 'Admin',
      icon: 'ri-shield-keyhole-line',
      children: [
        {
          label: (dictionary['navigation'] as any)?.admin_tasks_title || 'Task Tracking',
          href: '/admin-tasks',
          icon: 'ri-radar-line'
        },
        {
          label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
          icon: 'ri-dashboard-3-line',
          children: [
            {
              label: (dictionary['navigation'] as any)?.companyProfile || 'Company Profile',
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
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.departments_sites || 'Departments & Sites',
              href: '/master-data-compliance-management/departments-sites',
              permissionKey: 'Departments.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module1_services.users_permissions || 'Users Permissions',
              href: '/master-data-compliance-management/users-permissions',
              permissionKey: 'Users.View'
            },
            {
              label: (dictionary['navigation'] as any)?.lookups_title || 'Lookup Management',
              icon: 'ri-database-2-line',
              permissionKey: 'Users.ManagePermissions',
              children: [
                {
                  label: (dictionary['navigation'] as any)?.lookups_list || 'Lookups',
                  href: '/lookups',
                  permissionKey: 'Users.ManagePermissions'
                },
                {
                  label: (dictionary['navigation'] as any)?.lookups_statistics || 'Lookup Statistics',
                  href: '/lookups/statistics',
                  permissionKey: 'Users.ManagePermissions'
                }
              ]
            }
          ]
        }
      ]
    },

    // ── Operations & Safety ─────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.operationsSafety || 'Operations & Safety',
      icon: 'ri-safe-2-line',
      children: [
        // Work Permits
        {
          label:
            (dictionary['navigation'] as any)?.module2_services['work-permit'] ||
            (dictionary['navigation'] as any)?.module2_services['work-permits'] ||
            'Work Permit',
          icon: 'ri-file-check-line',
          permissionKey: 'Permits.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['work-permits-list'] || 'Work Permits',
              href: '/operations-safety/work-permits'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['work-permits-templates'] ||
                (dictionary['module_2'] as any)?.workPermits?.settings?.['work-permits-templates-list'] ||
                'Work Permit Templates',
              href: '/work-permits/templates'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['work-permits-types'] ||
                (dictionary['module_2'] as any)?.workPermits?.settings?.['work-permits-types-list'] ||
                'Work Permit Types',
              href: '/work-permits/types'
            }
          ]
        },

        // Inspection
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

        // Audits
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

        // Incidents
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
        },

        // Environmental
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
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['environmental-dashboard'] || 'EHS Dashboard',
              href: '/environmental/dashboard'
            }
          ]
        },

        // Confined Spaces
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

        // Emergency Evacuation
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
                (dictionary['navigation'] as any)?.module2_services['evacuation-templates'] ||
                'Evacuation Templates',
              href: '/evacuation/templates'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['evacuation-dashboard'] ||
                'Evacuation Dashboard',
              href: '/evacuation/dashboard'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['evacuation-team-assignments'] ||
                'Team Assignments',
              href: '/evacuation/team-assignments'
            }
          ]
        },

        // Equipment
        {
          label:
            (dictionary['navigation'] as any)?.module2_services['equipment-management'] || 'Equipment Management',
          icon: 'ri-tools-fill',
          permissionKey: 'Equipment.View',
          children: [
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-list'] || 'Equipment',
              href: '/operations-safety/equipment'
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-inspections'] || 'Inspections',
              href: '/operations-safety/equipment/inspections'
            },
            {
              label: (dictionary['navigation'] as any)?.module2_services['equipment-ppms'] || 'PPMs',
              href: '/operations-safety/equipment/ppms'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['equipment-calibrations'] || 'Calibrations',
              href: '/operations-safety/equipment/calibrations'
            },
            {
              label:
                (dictionary['navigation'] as any)?.module2_services['equipment-dashboard'] || 'Equipment Dashboard',
              href: '/operations-safety/equipment/dashboard'
            }
          ]
        },

        // Reports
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
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.dashboard || 'Dashboard',
              href: '/reports/dashboard',
              permissionKey: 'Reports.View'
            },
            {
              label: (dictionary['navigation'] as any)?.module5_services?.schedules || 'Schedules',
              href: '/reports/schedules',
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
            },
            {
              label: (dictionary['navigation'] as any)?.firstAidItems || 'Items',
              href: '/first-aid/items',
              permissionKey: 'FirstAid.Edit'
            }
          ]
        },

        // NIOSH
        {
          label: (dictionary['navigation'] as any)?.niosh_title || 'NIOSH Lifting Analysis',
          icon: 'ri-bar-chart-line',
          requiredRoles: ['Admin', 'CEO', 'SafetyManager'],
          children: [
            {
              label: (dictionary['navigation'] as any)?.niosh_list || 'Lifting Analyses',
              href: '/niosh',
              icon: 'ri-list-check-2'
            }
          ]
        },

        // Training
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
            },
            {
              label: (dictionary['navigation'] as any)?.dashboard || 'Dashboard',
              href: '/training/dashboard',
              permissionKey: 'TrainingPrograms.View'
            }
          ]
        },

        // Observation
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
        }
      ]
    },

    // ── SPI ─────────────────────────────────────────────────────────────────────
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
          label: (dictionary['navigation'] as any)?.spi_ltifr || 'LTIFR',
          href: '/spi/ltifr',
          icon: 'ri-line-chart-line'
        },
        {
          label: (dictionary['navigation'] as any)?.spi_accidentCostRate || 'Accident Cost Rate',
          href: '/spi/accident-cost-rate',
          icon: 'ri-money-dollar-circle-line'
        }
      ]
    },

    // ── Documents & Library ─────────────────────────────────────────────────────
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

    // ── Notifications ───────────────────────────────────────────────────────────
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
    },

    // ── Audit Logs ──────────────────────────────────────────────────────────────
    {
      label: (dictionary['navigation'] as any)?.auditLogs_title || 'Activity Log',
      icon: 'ri-file-list-3-line',
      children: [
        {
          label: (dictionary['navigation'] as any)?.auditLogs_services?.list || 'Activity Log',
          href: '/audit-logs/list',
          icon: 'ri-list-check',
          permissionKey: 'AuditLog.View'
        },
        {
          label: (dictionary['navigation'] as any)?.auditLogs_services?.dashboard || 'Dashboard',
          href: '/audit-logs/dashboard',
          icon: 'ri-dashboard-line',
          permissionKey: 'AuditLog.View'
        }
      ]
    }
  ]
}

export default horizontalMenuData
