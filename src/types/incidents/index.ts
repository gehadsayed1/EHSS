export interface Incident {
  id: string
  title: string
  description: string
  date: string
  status: 'Open' | 'In Progress' | 'Closed'
  severity: 'Low' | 'Medium' | 'High' | 'Critical'
  reportedBy: string
}
