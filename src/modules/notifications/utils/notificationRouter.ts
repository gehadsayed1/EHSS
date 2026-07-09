import type { AppPermission } from '@/types/smss/permissionsTypes'

import type { NotificationItem, NotificationData } from '../types/notification.types'

const NOTIFICATION_TYPE_TO_SOURCE_TYPE: Record<string, number | null> = {
  inspection: 1,
  audit: 2,
  incident: 3,
  correctiveaction: 4,
  risk: 5,
  task: 6,
  environmental: 7,
  confinedspace: 8,
  permit: 9,
  jsa: 12,
  evacuation: 13,
  equipment: 14,
  hazard: 17,
  observation: null,
  training: null,
  firstaid: null,
  document: null,
  license: null,
  contract: null,
  policy: null,
  employee: null,
  company: null,
  safetyrole: null,
  external: null,
  user: null,
}

const NOTIFICATION_TYPE_TO_VIEW_PERM: Record<string, string> = {
  inspection: 'Inspections.View',
  audit: 'Audits.View',
  incident: 'Incidents.View',
  correctiveaction: 'CorrectiveActions.View',
  risk: 'Risks.View',
  task: 'Tasks.View',
  environmental: 'Environmental.View',
  confinedspace: 'ConfinedSpaces.View',
  permit: 'Permits.View',
  jsa: 'JSA.View',
  evacuation: 'Evacuation.View',
  equipment: 'Equipment.View',
  hazard: 'Hazards.View',
  observation: 'Observations.View',
  training: 'TrainingSessions.View',
  firstaid: 'FirstAid.View',
  document: 'DocumentLibrary.View',
  license: 'Licenses.View',
  contract: 'Contracts.View',
  policy: 'SafetyPolicy.View',
  employee: 'Employees.View',
  company: 'Company.View',
  safetyrole: 'SafetyRoles.View',
  external: 'External.ViewOnly',
  user: 'Users.View',
}

export function getNotificationRedirect(
  notificationType: string,
  sourceId: string | undefined,
  clickUrl: string | undefined,
  hasViewPermission: boolean
): string | null {
  if (hasViewPermission || !sourceId) return clickUrl ?? null

  const sourceType = NOTIFICATION_TYPE_TO_SOURCE_TYPE[notificationType.toLowerCase()]

  if (sourceType !== null && sourceType !== undefined) {
    return `/admin-tasks?sourceType=${sourceType}&sourceId=${sourceId}`
  }

  return clickUrl ?? null
}

export function getViewPermissionForType(notificationType: string): AppPermission | null {
  const perm = NOTIFICATION_TYPE_TO_VIEW_PERM[notificationType.toLowerCase()]

  return (perm as AppPermission) ?? null
}

export function parseNotificationData(dataStr: string): NotificationData {
  try {
    return JSON.parse(dataStr)
  } catch {
    return {}
  }
}
