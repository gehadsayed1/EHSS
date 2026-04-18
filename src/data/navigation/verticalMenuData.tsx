// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'
import type { getDictionary } from '@/utils/getDictionary'

const verticalMenuData = (dictionary: Awaited<ReturnType<typeof getDictionary>>): VerticalMenuDataType[] => [
  {
    label: (dictionary['navigation'] as any)?.dashboards || 'Dashboards',
    icon: 'ri-home-smile-line',
    children: [
      {
        label: (dictionary['navigation'] as any)?.analytics || 'Analytics',
        href: '/dashboards/analytics'
      }
    ]
  },

  {
    label: (dictionary['navigation'] as any)?.modules || 'EHSS Modules',
    isSection: true,
    children: [
      {
        label: (dictionary['navigation'] as any)?.incidentsAndInvestigation || 'Incidents & Investigation',
        icon: 'ri-alarm-warning-line',
        children: [
          {
            label: (dictionary['navigation'] as any)?.reportIncident || 'Report Incident',
            href: '/incidents/report'
          },
          {
            label: (dictionary['navigation'] as any)?.incidentList || 'Incident List',
            href: '/incidents'
          },
          {
            label: (dictionary['navigation'] as any)?.investigations || 'Investigations',
            href: '/incidents/investigations'
          },
          {
            label: (dictionary['navigation'] as any)?.correctiveActions || 'Corrective Actions',
            href: '/incidents/actions'
          }
        ]
      },
      {
        label: dictionary['navigation'].riskManagement || 'Risk Management',
        icon: 'ri-shield-check-line',
        children: [
          {
            label: (dictionary['navigation'] as any)?.risk || 'Risk Register',
            href: '/risk-management/register'
          }
        ]
      },
      {
        label: (dictionary['navigation'] as any)?.operationsSafety || 'Operations & Safety',
        icon: 'ri-tools-line',
        children: [
          {
            label: 'Permits',
            href: '/operations-safety/permits'
          }
        ]
      },
      {
        label: (dictionary['navigation'] as any)?.documentLibrary_title || 'Document Library',
        icon: 'ri-folder-open-line',
        href: '/document-library'
      }
    ]
  },

  {
    label: dictionary['navigation'].settings || 'Settings',
    isSection: true,
    children: [
      {
        label: dictionary['navigation'].userProfile || 'User Profile',
        icon: 'ri-user-settings-line',
        href: '/pages/user-profile'
      },
      {
        label: dictionary['navigation'].rolesPermissions || 'Roles & Permissions',
        icon: 'ri-lock-2-line',
        href: '/apps/roles'
      }
    ]
  }
]

export default verticalMenuData
