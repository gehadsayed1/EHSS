export enum AssignmentType {
  User = 0,
  Department = 1
}

export interface AssignmentTypeOption {
  value: AssignmentType
  label: string
  labelAr: string
}

export const ASSIGNMENT_TYPE_OPTIONS: AssignmentTypeOption[] = [
  {
    value: AssignmentType.User,
    label: 'User',
    labelAr: ' Person'
  },
  {
    value: AssignmentType.Department,
    label: 'Department',
    labelAr: 'Section'
  }
]

export const getAssignmentTypeName = (type: AssignmentType | string, locale: 'en' | 'ar' = 'en'): string => {
  // Handle string values from backend
  if (typeof type === 'string') {
    const option = ASSIGNMENT_TYPE_OPTIONS.find(opt => 
      opt.label.toLowerCase() === type.toLowerCase() || 
      opt.labelAr.toLowerCase() === type.toLowerCase()
    )
    return option ? (locale === 'ar' ? option.labelAr : option.label) : type
  }
  
  // Handle numeric enum values
  const option = ASSIGNMENT_TYPE_OPTIONS.find(opt => opt.value === type)
  return option ? (locale === 'ar' ? option.labelAr : option.label) : ''
}

export const getAssignmentTypeValue = (type: AssignmentType | string): AssignmentType => {
  // Handle string values from backend
  if (typeof type === 'string') {
    const option = ASSIGNMENT_TYPE_OPTIONS.find(opt => 
      opt.label.toLowerCase() === type.toLowerCase() || 
      opt.labelAr.toLowerCase() === type.toLowerCase()
    )
    return option ? option.value : AssignmentType.User
  }
  
  // Handle numeric enum values
  return type !== undefined ? type : AssignmentType.User
}

export const getAssignmentTypeString = (type: AssignmentType): string => {
  const option = ASSIGNMENT_TYPE_OPTIONS.find(opt => opt.value === type)
  return option ? option.label : 'User'
}

export const getAssignmentTypeOptions = (locale: 'en' | 'ar' = 'en'): AssignmentTypeOption[] => {
  return ASSIGNMENT_TYPE_OPTIONS.map(option => ({
    ...option,
    label: locale === 'ar' ? option.labelAr : option.label
  }))
}
