import * as v from 'valibot'

export const createUserSchema = (t: any) =>
  v.object({
    id: v.string(),
    fullName: v.pipe(v.string(), v.minLength(1, t.required)),
    email: v.pipe(v.string(), v.minLength(1, t.required)),
    fullNameAr: v.pipe(v.string(), v.minLength(1, t.required)),
    departmentId: v.pipe(v.string(), v.minLength(1, t.required)),
    siteId: v.pipe(v.string(), v.minLength(1, t.required)),
    jobTitle: v.pipe(v.string(), v.minLength(1, t.required)),
    jobTitleAr: v.pipe(v.string(), v.minLength(1, t.required)),
    employeeId: v.pipe(v.string(), v.minLength(1, t.required)),
    gender: v.string(),
    phoneNumber: v.pipe(v.string(), v.minLength(1, t.required)),
    phoneNumber2: v.union([v.literal(''), v.pipe(v.string(), v.minLength(1, t.required))]),
    isActive: v.boolean(),
    roles: v.array(v.string()),
    preferredLanguage: v.nullish(v.string())
  })

/** 2. Inferred Type **/
export type UserFormData = v.InferOutput<ReturnType<typeof createUserSchema>>

export const createAdminUpdateUserSchema = (t: any) =>
  v.object({
    id: v.string(),

    departmentId: v.pipe(v.string(), v.minLength(1, t.required)),
    siteId: v.pipe(v.string(), v.minLength(1, t.required)),

    employeeId: v.pipe(v.string(), v.minLength(1, t.required)),

    roles: v.array(v.string())
  })

/** 2. Inferred Type **/
export type UserUpdateFormData = v.InferOutput<ReturnType<typeof createAdminUpdateUserSchema>>
