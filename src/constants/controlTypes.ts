export enum ControlType {
  ELIMINATION = 0,
  SUBSTITUTION = 1,
  ENGINEERING_CONTROLS = 2,
  ADMINISTRATIVE_CONTROLS = 3,
  PPE = 4
}

export interface ControlTypeInfo {
  index: ControlType
  arabicName: string
  englishName: string
  hierarchyOrder: number
}

export const CONTROL_TYPES: ControlTypeInfo[] = [
  {
    index: ControlType.ELIMINATION,
    arabicName: 'إزالة الخطر',
    englishName: 'Elimination',
    hierarchyOrder: 1
  },
  {
    index: ControlType.SUBSTITUTION,
    arabicName: 'الاستبدال',
    englishName: 'Substitution',
    hierarchyOrder: 2
  },
  {
    index: ControlType.ENGINEERING_CONTROLS,
    arabicName: 'الحل الهندسي',
    englishName: 'EngineeringControls',
    hierarchyOrder: 3
  },
  {
    index: ControlType.ADMINISTRATIVE_CONTROLS,
    arabicName: 'الحل الإداري',
    englishName: 'AdministrativeControls',
    hierarchyOrder: 4
  },
  {
    index: ControlType.PPE,
    arabicName: 'معدات الوقاية الشخصية',
    englishName: 'PPE',
    hierarchyOrder: 5
  }
]

export const getControlTypeInfo = (index: number): ControlTypeInfo => {
  return CONTROL_TYPES.find(type => type.index === index) || CONTROL_TYPES[0]
}

export const getControlTypeName = (index: number, locale: string = 'en'): string => {
  const typeInfo = getControlTypeInfo(index)
  return locale === 'ar' ? typeInfo.arabicName : typeInfo.englishName
}

export const getControlTypeOptions = (locale: string = 'en') => {
  return CONTROL_TYPES.map(type => ({
    value: type.index,
    label: locale === 'ar' ? type.arabicName : type.englishName,
    hierarchyOrder: type.hierarchyOrder
  })).sort((a, b) => a.hierarchyOrder - b.hierarchyOrder)
}
