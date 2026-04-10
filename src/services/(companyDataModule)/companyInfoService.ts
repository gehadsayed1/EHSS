import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { CompanyInfoType } from '@/types/smss/companyDataModule/companyInfoTypes'

export const createCompany = async (data: any): Promise<CompanyInfoType> => {
  try {
    const response = await axiosInstance.post(ENDPOINT_PATHS.companyData.companyInfo.base, data)

    return response.data
  } catch (error) {
    console.error('Error creating incident:', error)
    throw error
  }
}
