import type { Control, FieldArrayWithId, UseFormGetValues, UseFormTrigger } from 'react-hook-form'

// Core inspection data types
export interface InspectionData {
  id: string
  templateId: string
  templateName?: string
  isInspectorSigned?: boolean
  results?: InspectionItemResult[]
}

export interface InspectionQuestion {
  id: string
  text: string
  textAr: string
  order?: number
}

export interface InspectionItemResult {
  inspectionItemId: string
  value: string
  isCompliant: boolean
  note?: string
  noteAr?: string
  imageUrl?: string | File
  isAcceptedLocally: boolean
  isSavedInDB: boolean
}

// Form types
export interface InspectionFormType {
  results: InspectionItemResult[]
  signature: File | Blob | string | null
}

// Validation schemas
export const ItemResultSchema = {
  inspectionItemId: 'string',
  value: 'string',
  isCompliant: 'boolean',
  note: 'string?',
  noteAr: 'string?',
  imageUrl: 'any?',
  isAcceptedLocally: 'boolean',
  isSavedInDB: 'boolean'
} as const

export const InspectionPerformFormSchema = {
  results: [ItemResultSchema],
  signature: 'any'
} as const

// Status and state types
export type InspectionStatus = 'idle' | 'loading' | 'success' | 'error'

export interface InspectionStep {
  message: string
  total: number
  current: number
}

// Hook parameter types
export interface UseInspectionPerformParams {
  inspectionId: string
  templateId: string
  existingResults?: InspectionItemResult[]
  onSuccess?: (data?: any) => void
  showToast?: (message: string, type: 'success' | 'error' | 'info') => void
}

export interface UseInspectionFormParams {
  initialResults: InspectionItemResult[]
  onLocalAnswersChange?: (answers: InspectionItemResult[]) => void
}

export interface UseInspectionDraftParams {
  inspectionId: string
  questions: InspectionQuestion[]
  dbResults?: InspectionItemResult[]
}

export interface UseInspectionItemActionsParams {
  index: number
  control: Control<InspectionFormType>
  getValues: UseFormGetValues<InspectionFormType>
  update: (index: number, value: InspectionItemResult) => void
  trigger: UseFormTrigger<InspectionFormType>
  showToast?: (message: string, type: 'success' | 'error' | 'info') => void
  onLocalAnswersChange?: (answers: InspectionItemResult[]) => void
}

// Component prop types
export interface InspectionPerformDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  inspectionData: InspectionData | null
  localAnswers: InspectionItemResult[]
  setLocalAnswers: (answers: InspectionItemResult[]) => void
  onSuccess?: (data?: any) => void
  userRole?: string
}

export interface InspectionQuestionsListProps {
  fields: FieldArrayWithId<InspectionFormType, 'results', 'id'>[]
  questions: InspectionQuestion[]
  control: Control<InspectionFormType>
  watch: (name: keyof InspectionFormType) => any
  getValues: UseFormGetValues<InspectionFormType>
  update: (index: number, value: InspectionItemResult) => void
  trigger: UseFormTrigger<InspectionFormType>
  onLocalAccept: (index: number) => void
  lang: string
  t: any
}

export interface InspectionQuestionCardProps {
  field: FieldArrayWithId<InspectionFormType, 'results', 'id'>
  question: InspectionQuestion
  index: number
  result: InspectionItemResult
  control: Control<InspectionFormType>
  onLocalAccept: (index: number) => void
  lang: string
  t: any
}

export interface InspectionSignatureSectionProps {
  control: Control<InspectionFormType>
  t: any
}

export interface InspectionProgressProps {
  currentStep: InspectionStep
  t: any
}

export interface InspectionErrorStateProps {
  title: string
  onRetry: () => void
  t: any
}

export interface InspectionLoadingStateProps {
  message?: string
  t: any
}

// Service response types
export interface InspectionTemplateResponse {
  id: string
  name: string
  nameAr: string
  checklistId: string
  description?: string
  descriptionAr?: string
}

export interface InspectionChecklistItemResponse {
  id: string
  text: string
  textAr: string
  category: string | null
  categoryAr: string | null
  responseType: string
  weight: string
  displayOrder: number
}

export interface InspectionUploadResponse {
  fileUrl: string
  fileName: string
  fileSize: number
}

// Error types
export interface InspectionError {
  message: string
  code?: string
  details?: any
}

// Local storage types
export interface InspectionDraftData {
  inspectionId: string
  answers: InspectionItemResult[]
  timestamp: number
}

// Utility types
export type QuestionWithResult = InspectionQuestion & {
  result?: InspectionItemResult
}

export type FormFieldName = `results.${number}.${keyof InspectionItemResult}`

// Context types (if needed for future expansion)
export interface InspectionPerformContext {
  inspectionData: InspectionData
  questions: InspectionQuestion[]
  status: InspectionStatus
  currentStep: InspectionStep
  userRole: string
  isAdmin: boolean
}

// Action types for state management
export interface InspectionPerformAction {
  type: 'SET_STATUS' | 'SET_QUESTIONS' | 'SET_STEP' | 'RESET'
  payload?: any
}

// Validation error types
export interface InspectionValidationError {
  field: string
  message: string
  code: string
}

// Progress tracking types
export interface InspectionProgress {
  total: number
  completed: number
  current: number
  percentage: number
}

// All types are already exported individually above
