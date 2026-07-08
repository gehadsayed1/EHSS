'use server'

import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'

// Map module names (matching Permissions.cs) to their action permission strings
const MODULE_ACTION_PERMS: Record<string, string[]> = {
  Permits: [
    'Permits.Create', 'Permits.Edit', 'Permits.Approve', 'Permits.Close', 'Permits.Delete',
  ],
  Inspections: [
    'Inspections.Create', 'Inspections.Edit', 'Inspections.Approve', 'Inspections.Delete',
  ],
  ConfinedSpaces: [
    'ConfinedSpaces.Create', 'ConfinedSpaces.Edit', 'ConfinedSpaces.Approve', 'ConfinedSpaces.Close',
  ],
  Environmental: [
    'Environmental.Create', 'Environmental.Edit', 'Environmental.Close',
  ],
  Evacuation: [
    'Evacuation.Create', 'Evacuation.Edit', 'Evacuation.Start', 'Evacuation.End',
    'Evacuation.Cancel', 'Evacuation.Team.Assign',
  ],
  Equipment: [
    'Equipment.Create', 'Equipment.Edit', 'Equipment.Delete', 'Equipment.Inspect',
    'Equipment.Ppm.Manage', 'Equipment.Calibration.Manage',
  ],
  Audits: [
    'Audits.Create', 'Audits.Edit', 'Audits.Approve', 'Audits.Close', 'Audits.Delete',
  ],
  Tasks: [
    'Tasks.Create', 'Tasks.Edit', 'Tasks.Complete', 'Tasks.Approve', 'Tasks.Reassign', 'Tasks.Delete',
  ],
  Hazards: [
    'Hazards.Create', 'Hazards.Edit', 'Hazards.Delete', 'Hazards.Link',
  ],
  Risks: [
    'Risks.Create', 'Risks.Edit', 'Risks.Delete', 'Risks.Close', 'Risks.Assess',
  ],
  Controls: [
    'Controls.Create', 'Controls.Edit', 'Controls.Delete', 'Controls.Verify',
  ],
  JSA: [
    'JSA.Create', 'JSA.Edit', 'JSA.Delete', 'JSA.Approve',
  ],
  RiskReviews: [
    'RiskReviews.Create', 'RiskReviews.Delete',
  ],
  Incidents: [
    'Incidents.Create', 'Incidents.Edit', 'Incidents.Delete',
    'Incidents.Approve', 'Incidents.Close', 'Incidents.Assign',
  ],
  CorrectiveActions: [
    'CorrectiveActions.Create', 'CorrectiveActions.Edit',
    'CorrectiveActions.Complete', 'CorrectiveActions.Approve', 'CorrectiveActions.Delete',
  ],
}

export async function redirectActionOnlyUser(
  moduleKey: string,
  sourceTypeIds: number[],
  lang: string = 'ar',
) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    redirect('/unauthorized')
  }

  const userRoles = (session.user.roles ?? []) as string[]

  // Admin bypass
  if (userRoles.includes('Admin')) return

  const userPerms = (session.user.permissions ?? []) as string[]
  const viewPerm = `${moduleKey}.View`

  // Has .View → load page normally
  if (userPerms.includes(viewPerm)) return

  // Check action perms
  const actionPerms = MODULE_ACTION_PERMS[moduleKey] ?? []

  if (actionPerms.some(p => userPerms.includes(p))) {
    redirect(`/${lang}/admin-tasks?sourceTypes=${sourceTypeIds.join(',')}`)
  }

  // No access at all
  redirect('/unauthorized')
}
