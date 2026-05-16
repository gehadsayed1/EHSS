import type { AuditType } from '@/services/operations-safety-services/audits/types'

export type AuditCategory = 'administrative' | 'technical'

export function inferAuditCategory(type?: {
  name?: string
  nameAr?: string
  auditTypeName?: string
  auditTypeNameAr?: string
}): AuditCategory | null {
  const text = [
    type?.name,
    type?.nameAr,
    type?.auditTypeName,
    type?.auditTypeNameAr
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  if (/admin|إدار|اداري|إدارية|ادارة/.test(text)) return 'administrative'
  if (/tech|فني|technical|فنية|تقني/.test(text)) return 'technical'

  return null
}

export function findAuditTypeByCategory(
  types: AuditType[],
  category: AuditCategory
): AuditType | undefined {
  return types.find(type => type.isActive !== false && inferAuditCategory(type) === category)
}

export function getCategoryMeta(
  category: AuditCategory,
  isAr: boolean
): { label: string; description: string; icon: 'administrative' | 'technical' } {
  if (category === 'administrative') {
    return {
      label: isAr ? 'تدقيق إداري' : 'Administrative audit',
      description: isAr
        ? 'يركز على الإجراءات والسياسات والامتثال الإداري'
        : 'Focuses on procedures, policies, and administrative compliance',
      icon: 'administrative'
    }
  }

  return {
    label: isAr ? 'تدقيق فني' : 'Technical audit',
    description: isAr
      ? 'يركز على المعدات والأنظمة والسلامة التشغيلية'
      : 'Focuses on equipment, systems, and operational safety',
    icon: 'technical'
  }
}
