import type { Witness } from './witness'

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
  incidentNumber: string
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
  interviewAnswers: APIInterviewAnswer[]
  rootCauseAnalysis: any[]
  fieldInvestigation?: FieldInvestigationDetails
  attachments?: any[]
}

export type NewWitness = {
  name: string
  statement: string
}

export type FieldInvestigationDetails = {
  fieldVisitDate: string
  fieldNotes: string
  fieldNotesAr: string
  siteSketch: string
  witnessesToReinterview: Witness[]
  newWitnesses: NewWitness[]
}

export type FieldInvestigationPayload = {
  taskId: string
  fieldVisitDate: string
  fieldNotes: string
  fieldNotesAr: string
  siteSketch: string
  witnessIdsToReinterview: string[]
  newWitnesses: string[]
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

export type W5HType = 'WHO' | 'WHAT' | 'WHEN' | 'WHERE' | 'WHY' | 'HOW'

export type InterviewItem = {
  id?: string
  type: W5HType
  question: string
  answer: string
  notes?: string
}

export type APIInterviewQuestion = {
  question: string
  questionAr: string
  answer: string
  answerAr: string
  notes: string
}

export type APIInterviewAnswer = {
  category: string
  categoryAr: string
  questions: APIInterviewQuestion[]
}

export type InterviewPayload = {
  taskId: string
  answers: APIInterviewAnswer[]
}

export type QuestionFormItem = {
  isCustom: boolean
  selectedKey: string
  question: string
  questionAr: string
  answer: string
  answerAr: string
  notes: string
}

export type CategoryFormItem = {
  internalKey: string // for React mapping
  category: string
  categoryAr: string
  questions: QuestionFormItem[]
}

export type InterviewFormValues = {
  answers: CategoryFormItem[]
}
