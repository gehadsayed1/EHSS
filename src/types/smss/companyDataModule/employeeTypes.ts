import * as v from 'valibot'

/* =======================
   ENUMS
======================= */

export enum Gender {
  MALE = 'male',
  FEMALE = 'female'
}

export enum BloodType {
  A_POS = 'A+',
  A_NEG = 'A-',
  B_POS = 'B+',
  B_NEG = 'B-',
  O_POS = 'O+',
  O_NEG = 'O-',
  AB_POS = 'AB+',
  AB_NEG = 'AB-'
}

export enum EmploymentStatus {
  ACTIVE = 'active',
  LEAVE = 'leave',
  TERMINATED = 'terminated'
}

export enum DrugTestResult {
  POSITIVE = 'positive',
  NEGATIVE = 'negative'
}

/* =======================
   HELPERS
======================= */

const yesNoText = v.object({
  has: v.boolean(),
  notes: v.optional(v.string())
})

/* =======================
   MAIN SCHEMA
======================= */

export const employeeFormSchema = (t: any) =>
  v.object({
    /* ========= BASIC INFO ========= */
    fullName: v.pipe(v.string(), v.trim(), v.nonEmpty(t.validation.required)),
    fullNameAr: v.pipe(v.string(), v.trim(), v.nonEmpty(t.validation.required)),

    departmentId: v.pipe(v.string(), v.nonEmpty(t.validation.required)),
    siteId: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    email: v.pipe(v.string(), v.nonEmpty(t.validation.required), v.email(t.validation.invalid_email)),

    // 2. رقم الهاتف
    phoneNumber: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    // 3. المسمى الوظيفي (إنجليزي وعربي)
    jobTitle: v.pipe(v.string(), v.nonEmpty(t.validation.required)),
    jobTitleAr: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    // 4. التواريخ
    hireDate: v.pipe(v.string(), v.nonEmpty(t.validation.required)),
    birthDate: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    gender: v.optional(v.string()),
    nationality: v.optional(v.string()),
    nationalId: v.optional(v.string()),
    passportNumber: v.optional(v.string()),

    bloodType: v.optional(v.string()),
    maritalStatus: v.optional(v.string()),

    isSafetyEmployee: v.boolean(),

    /* ========= HEALTH RECORD ========= */
    healthRecord: v.object({
      hasChronicDiseases: v.boolean(),
      chronicDiseases: v.optional(v.string()),

      takesRegularMedication: v.boolean(),
      medications: v.optional(v.string()),

      hasPreviousSurgeries: v.boolean(),
      surgeries: v.optional(v.string()),

      hasAllergies: v.boolean(),
      allergies: v.optional(v.string()),

      hasDisabilities: v.boolean(),
      disabilities: v.optional(v.string()),

      hasPreviousWorkInjuries: v.boolean(),
      workInjuries: v.optional(v.string()),

      drugTestResult: v.optional(v.string()),
      drugTestDate: v.optional(v.string()),

      additionalNotes: v.optional(v.string())
    })
  })

export type employeeFormSchemaType = v.InferOutput<ReturnType<typeof employeeFormSchema>>

// Interface
export interface Employee extends employeeFormSchemaType {
  id?: string
  userId?: string
  employeeId?: string
  profileImage?: File | any
  profilePictureUrl?: string
  departmentName?: string
  departmentNameAr?: string
  siteName?: string
  siteNameAr?: string
  employeeNumber?: string
  employmentStatus?: string
  certificationsCount?: number
  trainingsCount?: number
  violationsCount?: number
}

export const certificationSchema = v.object({
  certificationType: v.string(),
  certificationTypeAr: v.string(),
  issuingAuthority: v.string(),
  issuingAuthorityAr: v.string(),
  certificateNumber: v.string(),
  issueDate: v.string(),
  expiryDate: v.string(),
  notes: v.optional(v.string())
})

export const trainingSchema = v.object({
  trainingName: v.string(),
  trainingNameAr: v.string(),
  trainingProvider: v.string(),
  trainingDate: v.string(),
  expiryDate: v.string(),
  durationHours: v.number(),
  notes: v.optional(v.string())
})

export const violationSchema = v.object({
  violationType: v.string(),
  violationTypeAr: v.string(),
  violationDate: v.string(),
  description: v.string(),
  descriptionAr: v.string(),
  actionTaken: v.string()
})
type FieldConfig<Name extends string = string> = {
  name: Name
  label: string
  type?: 'text' | 'number' | 'date'
}

export const formConfig = (t: any) => {
  return {
    certification: {
      title: t?.certification,
      schema: v.object({
        certificationType: v.pipe(v.string(), v.minLength(1, t?.required)),
        certificationTypeAr: v.pipe(v.string(), v.minLength(1, t?.required)),
        issuingAuthority: v.string(),
        issuingAuthorityAr: v.string(),
        certificateNumber: v.string(),
        issueDate: v.string(),
        expiryDate: v.string(),
        notes: v.optional(v.string())
      }),
      key: 'certification',
      fields: [
        { name: 'certificationType', label: t?.type },
        { name: 'certificationTypeAr', label: `${t?.type} (AR)` },
        { name: 'issuingAuthority', label: t?.authority },
        { name: 'issuingAuthorityAr', label: `${t?.authority} (AR)` },
        { name: 'certificateNumber', label: t?.number },
        { name: 'issueDate', label: t?.issueDate, type: 'date' },
        { name: 'expiryDate', label: t?.expiryDate, type: 'date' },
        { name: 'notes', label: t?.notes }
      ] satisfies readonly FieldConfig[]
    },

    training: {
      title: t?.training,
      schema: v.object({
        trainingName: v.pipe(v.string(), v.minLength(1, t?.required)),
        trainingNameAr: v.pipe(v.string(), v.minLength(1, t?.required)),
        trainingProvider: v.string(),
        trainingDate: v.string(),
        expiryDate: v.string(),

        // ✅ FIX number
        durationHours: v.pipe(
          v.union([v.string(), v.number()]),
          v.transform(val => Number(val)),
          v.number(t?.invalidNumber)
        ),

        notes: v.optional(v.string())
      }),
      key: 'training',
      fields: [
        { name: 'trainingName', label: t?.name },
        { name: 'trainingNameAr', label: `${t?.name} (AR)` },
        { name: 'trainingProvider', label: t?.provider },
        { name: 'trainingDate', label: t?.date, type: 'date' },
        { name: 'expiryDate', label: t?.expiry, type: 'date' },
        { name: 'durationHours', label: t?.hours, type: 'number' },
        { name: 'notes', label: t?.notes }
      ] satisfies readonly FieldConfig[]
    },

    violation: {
      title: t?.violation,
      schema: v.object({
        violationType: v.pipe(v.string(), v.minLength(1, t?.required)),
        violationTypeAr: v.pipe(v.string(), v.minLength(1, t?.required)),
        violationDate: v.string(),
        description: v.string(),
        descriptionAr: v.string(),
        actionTaken: v.string()
      }),
      key: 'violation',
      fields: [
        { name: 'violationType', label: t?.type },
        { name: 'violationTypeAr', label: `${t?.type} (AR)` },
        { name: 'violationDate', label: t?.date, type: 'date' },
        { name: 'description', label: t?.description },
        { name: 'descriptionAr', label: `${t?.description} (AR)` },
        { name: 'actionTaken', label: t?.actionTaken }
      ] satisfies readonly FieldConfig[]
    }
  }
}

const dummyT = {} as any
const tempConfig = formConfig(dummyT)

export type EmployeeExtraFormType = keyof ReturnType<typeof formConfig>

export type CertificationType = v.InferOutput<typeof tempConfig.certification.schema>
export type TrainingType = v.InferOutput<typeof tempConfig.training.schema>
export type ViolationType = v.InferOutput<typeof tempConfig.violation.schema>

export type EmployeeExtraFormValuesMap = {
  certification: CertificationType
  training: TrainingType
  violation: ViolationType
}

export const formUserConfig = (t: any) => {
  return {
    createUser: {
      schema: v.object({
        email: v.pipe(
          v.any(),
          v.check(val => typeof val === 'string' && val.length > 0, t?.performance?.required)
        ),
        password: v.pipe(
          v.any(),
          v.check(val => typeof val === 'string' && val.length > 0, t?.performance?.required)
        )
      }),
      key: 'createUser',
      fields: [
        { name: 'email', label: t?.fields?.email },
        { name: 'password', label: `${t?.fields?.password}` }
      ] satisfies readonly FieldConfig[]
    },

    linkToUser: {
      schema: v.object({
        userId: v.pipe(
          v.any(),
          v.check(val => typeof val === 'string' && val.length > 0, t?.performance?.required)
        )
      }),
      key: 'linkToUser',
      fields: [{ name: 'userId', label: t?.user }] satisfies readonly FieldConfig[]
    },
    unLinkUser: {
      schema: v.object({
        employeeId: v.optional(v.string())
      }),
      key: 'unLinkUser',
      fields: [{ name: 'employeeId', label: t?.user }] satisfies readonly FieldConfig[]
    }
  }
}

export type EmployeeUserFormType = keyof ReturnType<typeof formUserConfig>
