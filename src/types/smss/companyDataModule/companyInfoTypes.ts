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
