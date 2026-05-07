/**
 * Report Validation Layer
 *
 * Enforces integrity between taxonomy definitions, templates, and schedules.
 * All validation functions throw descriptive errors on mismatch.
 *
 * Usage:
 *   validateTemplateAgainstTaxonomy(template, report)  // throws on mismatch
 *   validateScheduleReportCode(reportCode)              // throws if unknown
 *   safeValidateTemplate(template, report)              // returns error string | null
 */

import { getReportByCode } from '@/configs/reportTaxonomy'
import type { ReportDefinition } from '@/configs/reportTaxonomy'
import type { ReportTemplate } from '@/types/reports'

// ─── Template ↔ Taxonomy ──────────────────────────────────────────────────────

/**
 * Validate that a template is consistent with its taxonomy report definition.
 *
 * Checks:
 *   1. reportCode exists in REPORT_TAXONOMY
 *   2. If report has a confirmed apiType, template.type must match
 *
 * Throws on any violation.
 */
export function validateTemplateAgainstTaxonomy(
  template: Pick<ReportTemplate, 'type' | 'name'>,
  reportCode: string
): void {
  const report = getReportByCode(reportCode)

  if (!report) {
    throw new Error(
      `[ReportValidation] Unknown reportCode "${reportCode}". ` +
        `Add it to REPORT_TAXONOMY in src/configs/reportTaxonomy.ts before creating a template.`
    )
  }

  if (report.apiType !== undefined && template.type !== report.apiType) {
    throw new Error(
      `[ReportValidation] Template type mismatch: ` +
        `template.type=${template.type} but report "${reportCode}" expects apiType=${report.apiType}. ` +
        `Update the template type or the taxonomy apiType.`
    )
  }
}

/**
 * Non-throwing version — returns an error message string or null.
 * Use in UI validation before save.
 */
export function safeValidateTemplate(
  template: Pick<ReportTemplate, 'type' | 'name'>,
  reportCode: string
): string | null {
  try {
    validateTemplateAgainstTaxonomy(template, reportCode)
    return null
  } catch (e) {
    return (e as Error).message
  }
}

// ─── Schedule ↔ Taxonomy ──────────────────────────────────────────────────────

/**
 * Validate that a reportCode used in a schedule exists in the taxonomy.
 * Throws if the code is unknown.
 */
export function validateScheduleReportCode(reportCode: string): ReportDefinition {
  const report = getReportByCode(reportCode)
  if (!report) {
    throw new Error(
      `[ReportValidation] Schedule references unknown reportCode "${reportCode}". ` +
        `Ensure the report exists in REPORT_TAXONOMY.`
    )
  }
  return report
}

/**
 * Non-throwing version — returns an error message string or null.
 */
export function safeValidateScheduleReportCode(reportCode: string): string | null {
  try {
    validateScheduleReportCode(reportCode)
    return null
  } catch (e) {
    return (e as Error).message
  }
}

// ─── Generator ↔ Taxonomy ─────────────────────────────────────────────────────

/**
 * Validate that a template is compatible with the selected report in the generator.
 * Returns an error message or null.
 */
export function validateGeneratorSelection(
  template: Pick<ReportTemplate, 'type' | 'name'>,
  report: ReportDefinition
): string | null {
  if (report.apiType !== undefined && template.type !== report.apiType) {
    return (
      `Template "${template.name}" (type=${template.type}) does not match ` +
      `report "${report.name}" (apiType=${report.apiType}). ` +
      `Please select a compatible template.`
    )
  }
  return null
}
