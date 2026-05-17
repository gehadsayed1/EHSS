import * as v from 'valibot'

export const AuditTypeSchema = v.object({
  id: v.optional(v.string()),
  name: v.pipe(v.string(), v.minLength(1, 'Name is required')),
  nameAr: v.pipe(v.string(), v.minLength(1, 'Arabic name is required')),
  description: v.optional(v.string()),
  descriptionAr: v.optional(v.string()),
  auditTypeId: v.pipe(v.number(), v.minValue(1, 'Audit type is required')),
  departmentId: v.pipe(v.string(), v.minLength(1, 'Department is required')),
  auditorIds: v.pipe(v.array(v.string()), v.minLength(1, 'At least one internal auditor is required')),
  externalAuditorIds: v.array(v.string()), 
  auditDate: v.date(),
  status: v.optional(v.string())
})

export type AuditTypeSchemaType = v.InferOutput<typeof AuditTypeSchema>
