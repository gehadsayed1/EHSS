import * as v from 'valibot'

export type CompanyInfoType = {
  id?: string
  name: string
  nameAr: string
  commercialRegister: string
  taxNumber: string
  industrialLicense?: string

  activityId: number

  address: string
  addressAr: string

  cityId: number
  regionId: number

  postalCode?: string

  mapLocation?: string

  phoneNumber: string
  email: string
  website: string

  totalEmployees: number
}

export const companyInfoSchema = (t: any) =>
  v.object({
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    name: v.pipe(v.string(), v.nonEmpty(t.name_required)),
    nameAr: v.pipe(v.string(), v.nonEmpty(t.name_ar_required)),

    commercialRegister: v.pipe(v.string(), v.nonEmpty(t.commercial_register_required)),

    taxNumber: v.optional(v.string()),

    industrialLicense: v.optional(v.string()),

    activityId: v.pipe(v.number(), v.minValue(1, t.activity_required)),

    address: v.optional(v.string()),
    addressAr: v.pipe(v.string(), v.nonEmpty(t.address_ar_required)),

    cityId: v.optional(v.number()),
    regionId: v.optional(v.number()),

    postalCode: v.optional(v.string()),

    mapLocation: v.optional(v.string()),

    phoneNumber: v.optional(v.string()),

    email: v.optional(v.string()),

    website: v.optional(v.string()),

    totalEmployees: v.optional(v.string()),

    companyLogo: v.optional(
      v.union([
        v.pipe(
          v.instance(File),
          v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 't.invalid_format'),
          v.maxSize(1024 * 1024 * 5, 't.max_size')
        ),

        v.string()
      ])
    ),
    logoUrl: v.optional(v.string())
  })

export type CompanyInfoSchemaType = v.InferInput<ReturnType<typeof companyInfoSchema>>
export interface Company extends CompanyInfoSchemaType {
  id?: string

  activityName?: string
  activityNameAr?: string

  cityName?: string
  cityNameAr?: string

  regionName?: string
  regionNameAr?: string

  isActive?: boolean
  createdAt?: string

  logoUrl?: string
}
