import type { Incident, IncidentListItem } from '@/types/incidents'

/**
 * Maps a full Incident object from the API to a lightweight IncidentListItem for the table.
 * Excludes heavy nested data like injuries, witnesses, and investigations.
 */
export const mapIncidentToListItem = (item: Incident): IncidentListItem => {
  return {
    id: item.id,
    incidentNumber: item.incidentNumber,
    type: item.type,
    typeName: item.typeName,
    typeColor: item.typeColor,
    status: item.status,
    statusName: item.statusName,
    statusColor: item.statusColor,
    incidentDateTime: item.incidentDateTime,
    location: item.location,
    locationAr: item.locationAr,
    description: item.description,
    descriptionAr: item.descriptionAr,
    reportedByName: item.reportedByName,
    reportedAt: item.reportedAt,
    directOfficerName: item.directOfficerName,
    priority: item.priority,
    priorityName: item.priorityName,
    priorityColor: item.priorityColor
  }
}
