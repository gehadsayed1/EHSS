import axiosInstance from '@/libs/axios'

// ─── Activity DTOs ────────────────────────────────────────────────────────────

export interface ActivityListItemDTO {
  id: number
  code: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
  createdAt: string
}

export type ActivityDataType = ActivityListItemDTO

export interface ActivityListResponse {
  items: ActivityListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface ActivityParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}

// ─── Region DTOs ──────────────────────────────────────────────────────────────

export interface RegionListItemDTO {
  id: number
  code: string
  name: string
  nameAr: string
  description: string | null
  descriptionAr: string | null
  displayOrder: number
  isActive: boolean
  createdAt: string
}

export type RegionDataType = RegionListItemDTO

export interface RegionListResponse {
  items: RegionListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface RegionParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
}

// ─── City DTOs ────────────────────────────────────────────────────────────────

export interface CityListItemDTO {
  id: number
  code: string
  name: string
  nameAr: string
  regionCode: string
  regionName: string
  regionNameAr: string
  displayOrder: number
  isActive: boolean
  createdAt: string
}

export type CityDataType = CityListItemDTO

export interface CityListResponse {
  items: CityListItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface CityParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: boolean
  regionCode?: string
}

// ─── Summary / All ────────────────────────────────────────────────────────────

export interface LookupSummaryResponse {
  activitiesCount: number
  citiesCount: number
  regionsCount: number
  activities: ActivityListItemDTO[]
}

export interface LookupAllResponse {
  activities: ActivityListItemDTO[]
  cities: CityListItemDTO[]
  regions: RegionListItemDTO[]
}

// ─── Axios read functions ─────────────────────────────────────────────────────

export const getActivitiesPaged = async (params: ActivityParams = {}): Promise<ActivityListResponse> => {
  try {
    const response = await axiosInstance.get('/Lookup/activities/paged', { params })
    return response.data
  } catch (error) {
    console.error('Error fetching activities paged:', error)
    throw error
  }
}

export const getActivityById = async (id: number): Promise<ActivityDataType> => {
  try {
    const response = await axiosInstance.get(`/Lookup/activities/${id}`)
    return response.data
  } catch (error) {
    console.error('Error fetching activity by ID:', error)
    throw error
  }
}

export const getRegionsPaged = async (params: RegionParams = {}): Promise<RegionListResponse> => {
  try {
    const response = await axiosInstance.get('/Lookup/regions/paged', { params })
    return response.data
  } catch (error) {
    console.error('Error fetching regions paged:', error)
    throw error
  }
}

export const getRegionById = async (id: number): Promise<RegionDataType> => {
  try {
    const response = await axiosInstance.get(`/Lookup/regions/${id}`)
    return response.data
  } catch (error) {
    console.error('Error fetching region by ID:', error)
    throw error
  }
}

export const getCitiesPaged = async (params: CityParams = {}): Promise<CityListResponse> => {
  try {
    const response = await axiosInstance.get('/Lookup/cities/paged', { params })
    return response.data
  } catch (error) {
    console.error('Error fetching cities paged:', error)
    throw error
  }
}

export const getCityById = async (id: number): Promise<CityDataType> => {
  try {
    const response = await axiosInstance.get(`/Lookup/cities/${id}`)
    return response.data
  } catch (error) {
    console.error('Error fetching city by ID:', error)
    throw error
  }
}

export const getLookupAll = async (): Promise<LookupAllResponse> => {
  try {
    const response = await axiosInstance.get('/Lookup/all')
    return response.data
  } catch (error) {
    console.error('Error fetching all lookups:', error)
    throw error
  }
}

export const getLookupSummary = async (): Promise<LookupSummaryResponse> => {
  try {
    const response = await axiosInstance.get('/Lookup/summary')
    return response.data
  } catch (error) {
    console.error('Error fetching lookup summary:', error)
    throw error
  }
}
