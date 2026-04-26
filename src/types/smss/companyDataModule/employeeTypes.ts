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
    fullName: v.pipe(
      v.string(),
      v.trim(), // تنظيف الفراغات
      v.nonEmpty(t.validation.required)
    ),
    fullNameAr: v.pipe(v.string(), v.trim(), v.nonEmpty(t.validation.required)),

    email: v.optional(
      v.union([
        v.literal(''), // السماح بـ string فاضي لو الحقل اختياري
        v.pipe(v.string(), v.email(t.validation.invalid_email))
      ])
    ),

    phoneNumber: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    jobTitleAr: v.optional(v.string()),

    // الحقول دي أساسية للنقل بين التابات
    departmentId: v.pipe(v.string(), v.nonEmpty(t.validation.required)),
    siteId: v.pipe(v.string(), v.nonEmpty(t.validation.required)),

    hireDate: v.optional(v.string()),
    birthDate: v.optional(v.string()),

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
  employeeId?: string
  profileImage?: File | any
}
