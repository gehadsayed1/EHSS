/**
 * Utility functions for handling bilingual text rendering
 */

/**
 * Get the appropriate text based on locale from a bilingual object
 */
export const getBilingualText = (
  bilingualObj: { name: string; nameAr: string } | undefined,
  locale: string
): string => {
  if (!bilingualObj) return ''
  
  if (locale === 'ar') {
    return bilingualObj.nameAr || bilingualObj.name
  }
  
  return bilingualObj.name
}

/**
 * Get the appropriate text based on locale from a bilingual status object
 */
export const getBilingualStatus = (
  statusObj: { id: number; name: string; nameAr: string; color: string } | undefined,
  locale: string
): { id: number; name: string; color: string } => {
  if (!statusObj) return { id: 0, name: '', color: '' }
  
  return {
    id: statusObj.id,
    name: locale === 'ar' ? (statusObj.nameAr || statusObj.name) : statusObj.name,
    color: statusObj.color
  }
}

/**
 * Get the appropriate department info based on locale
 */
export const getBilingualDepartment = (
  deptObj: { id: string; name: string; nameAr: string } | undefined,
  locale: string
): { id: string; name: string } => {
  if (!deptObj) return { id: '', name: '' }
  
  return {
    id: deptObj.id,
    name: locale === 'ar' ? (deptObj.nameAr || deptObj.name) : deptObj.name
  }
}
