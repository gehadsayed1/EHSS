/**
 * Environmental Template Engine
 *
 * Pure domain logic for template management.
 * No UI, no React, no API calls — only business rules.
 *
 * Key business rule:
 *   Templates are case generation blueprints.
 *   Editing a template does NOT affect existing cases — only future cases.
 */

export interface TemplateRequirementInput {
  requirement: string
  requirementAr: string
  correctiveAction: string
  correctiveActionAr: string
}

export interface TemplateFormInput {
  name: string
  nameAr: string
  description: string
  descriptionAr: string
  caseTypeId: string
  requirements: TemplateRequirementInput[]
  isActive?: boolean
}

/**
 * Validate a template form before calling the server action.
 * Returns a map of field → error key, or empty object if valid.
 */
export function validateTemplateForm(form: TemplateFormInput): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!form.name.trim()) errors.name = 'name_required'
  if (!form.nameAr.trim()) errors.nameAr = 'name_ar_required'
  if (!form.caseTypeId) errors.caseTypeId = 'case_type_required'

  form.requirements.forEach((req, i) => {
    if (!req.requirement.trim()) errors[`req_${i}_requirement`] = 'required'
    if (!req.requirementAr.trim()) errors[`req_${i}_requirementAr`] = 'required'
  })

  return errors
}

/**
 * Returns true if the template has at least one valid requirement.
 */
export function hasValidRequirements(requirements: TemplateRequirementInput[]): boolean {
  return requirements.some(r => r.requirement.trim() && r.requirementAr.trim())
}

/**
 * Filter out empty requirement rows before submitting.
 */
export function sanitizeRequirements(requirements: TemplateRequirementInput[]): TemplateRequirementInput[] {
  return requirements.filter(r => r.requirement.trim() || r.requirementAr.trim())
}
