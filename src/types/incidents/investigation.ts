export type TeamMemberObject = {
  name: string
  nameAr: string
  jobTitle: string
  jobTitleAr: string
  companyName: string
  idNumber: string
  isEmployee: boolean
  employeeId: string
  employeeName: string
}

export type InvestigationDetails = {
  id: string
  taskNumber: string
  incidentId: string
  title: string
  titleAr: string | null
  location: string | null
  locationAr: string | null
  investigatorId: string | null
  investigatorName: string | null
  stageName: string
  startDate: string
  dueDate: string
  statusName: string
  statusColor: string
  teamMembers: TeamMemberObject[]
}

export type InvestigationPayload = {
  incidentId: string
  title: string
  titleAr: string
  location: string
  locationAr: string
  startDate: string
  dueDate: string
  investigatorId: string
  teamMembers: TeamMemberObject[]
}
