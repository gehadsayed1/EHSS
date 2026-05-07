/**
 * Report Type Mapper
 *
 * Maps report codes (from REPORT_TAXONOMY) to backend API enum values.
 *
 * The backend enum (0–26) is not fully documented. This file provides
 * a temporary mapping table that is easily replaceable once the backend
 * team confirms the full enum.
 *
 * Usage:
 *   const apiType = mapReportCodeToApiType('EMP_FULL') // → 1
 *   const apiType = mapReportCodeToApiType('UNKNOWN')  // → undefined
 *
 * To update the mapping:
 *   1. Get the confirmed enum values from the backend team
 *   2. Update REPORT_TAXONOMY in src/configs/reportTaxonomy.ts (apiType field)
 *   3. This file will automatically reflect the changes via getReportByCode()
 */

import { getReportByCode, getAllReports } from '@/configs/reportTaxonomy'

/**
 * Resolve the backend API type number for a given report code.
 * Returns undefined if the code is unknown or has no confirmed apiType.
 */
export function mapReportCodeToApiType(code: string): number | undefined {
  return getReportByCode(code)?.apiType
}

/**
 * Reverse lookup: find the report code for a given API type number.
 * Returns undefined if no report matches.
 */
export function mapApiTypeToReportCode(apiType: number): string | undefined {
  return getAllReports().find(r => r.apiType === apiType)?.code
}

/**
 * Build a flat map of code → apiType for all reports that have a confirmed mapping.
 * Useful for bulk operations or debugging.
 */
export function buildApiTypeMap(): Record<string, number> {
  const map: Record<string, number> = {}
  getAllReports().forEach(r => {
    if (r.apiType !== undefined) {
      map[r.code] = r.apiType
    }
  })
  return map
}
