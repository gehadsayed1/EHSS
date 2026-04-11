export interface BaseLookupType {
  id: number
  code: string
  name: string
  nameAr: string
  description?: string | null
  descriptionAr?: string | null
  displayOrder: number
  isActive: boolean
  createdAt: string
}
export type ActivityType = BaseLookupType
export type RegionType = BaseLookupType

export interface CityType extends BaseLookupType {
  regionCode: string
  regionName: string
  regionNameAr: string
}
