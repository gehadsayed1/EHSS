import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { CompanyInfoType } from '@/types/smss/companyDataModule/companyInfoTypes'
import type { ActivityType, CityType, RegionType } from '@/types/smss/lookupTypes'

export const createCompany = async (data: any): Promise<any> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.companyData.companyInfo.base, data)

    console.log(response.data)

    return response.data
  } catch (error) {
    console.error('Error creating company:', error)
    throw error
  }
}

export const getCompany = async (): Promise<CompanyInfoType> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.companyData.companyInfo.base)

    console.log(response.data)

    return response.data
  } catch (error) {
    console.error('Error getting company:', error)
    throw error
  }
}

export const updateCompany = async (id: string, payload: any): Promise<CompanyInfoType> => {
  try {
    const response = await axiosInstance.put(ENDPOINT_PATHS.companyData.companyInfo.updateCompany(id), {
      ...payload,
      id
    })

    console.log(response.data)

    return response.data
  } catch (error) {
    console.error('Error updating company:', error)
    throw error
  }
}

export const uploadCompanyLogo = async (id: string, formData: FormData): Promise<any> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.companyData.companyInfo.uploadLogo(id), formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    console.log(response.data)

    return response.data
  } catch (error) {
    throw error
  }
}

//LOOKUPS
// Services

// 1. Get Activities
export const getActivities = async (): Promise<ActivityType[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.lookup.activities)

    return response.data
  } catch (error) {
    console.error('Error getting activities:', error)
    throw error
  }
}

// 2. Get Regions
export const getRegions = async (): Promise<RegionType[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.lookup.regions)

    return response.data
  } catch (error) {
    console.error('Error getting regions:', error)
    throw error
  }
}

// 3. Get Cities
export const getCities = async (): Promise<CityType[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.lookup.cities)

    return response.data
  } catch (error) {
    console.error('Error getting cities:', error)
    throw error
  }
}
