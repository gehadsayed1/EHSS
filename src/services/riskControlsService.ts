import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface RiskControlData {
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  startDate?: string
  dueDate?: string
  verificationMethod?: string
  verificationMethodAr?: string
}

export interface UpdateRiskControlData {
  id: string
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleDepartmentId: string
  dueDate?: string
  verificationMethod?: string
  verificationMethodAr?: string
}

export interface RiskControlResponse {
  id: string
  riskRegisterId: string
  controlType: number
  description: string
  descriptionAr: string
  responsibleUserId: string
  responsibleUserName: string
  responsibleDepartmentId: string
  responsibleDepartmentName: string
  startDate: string
  dueDate: string
  verificationMethod?: string
  verificationMethodAr?: string
  createdAt: string
  updatedAt: string
  // Optional fields returned by backend but not always present
  controlNumber?: string
  verificationStatus?: number
  verificationStatusName?: string
  verificationStatusColor?: string
  verifiedBySignature?: string
  verifiedAt?: string
}

export interface VerifyControlPayload {
  controlId: string
  status: number
  signature: string
}

export interface VerifyControlResponse {
  id: string
  verificationStatus: number
  verificationStatusName?: string
  verificationStatusColor?: string
  verifiedBySignature?: string
  verifiedAt?: string
}

export const createRiskControl = async (payload: RiskControlData): Promise<RiskControlResponse> => {
  try {
    console.log('Creating risk control:', payload)
    console.log('Create endpoint:', ENDPOINT_PATHS.Risk.controls)
    console.log('Full create URL:', `${axiosInstance.defaults.baseURL}${ENDPOINT_PATHS.Risk.controls}`)
    const response = await axiosInstance.post(ENDPOINT_PATHS.Risk.controls, payload)
    console.log('Create response:', response.data)
    return response.data
  } catch (error) {
    console.error('Error creating risk control:', error)
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as any
      console.error('Create error details:', {
        message: axiosError.message,
        status: axiosError.response?.status,
        statusText: axiosError.response?.statusText,
        data: axiosError.response?.data
      })

      // Handle specific authentication errors
      if (axiosError.response?.status === 401) {
        throw new Error('Authentication failed. Please log in again.')
      }

      // Handle network errors
      if (axiosError.code === 'NETWORK_ERROR' || axiosError.message.includes('Network Error')) {
        throw new Error('Network connection failed. Please check your internet connection and try again.')
      }
    }
    throw error
  }
}

export const updateRiskControl = async (id: string, payload: UpdateRiskControlData): Promise<RiskControlResponse> => {
  try {
    console.log('Updating risk control:', { id, payload })
    const fullUrl = `${ENDPOINT_PATHS.Risk.controls}/${id}`
    console.log('Request URL path:', fullUrl)
    console.log('Axios base URL:', axiosInstance.defaults.baseURL)
    console.log('Expected full URL:', `${axiosInstance.defaults.baseURL}${fullUrl}`)
    console.log('Request headers:', axiosInstance.defaults.headers)
    console.log('Request payload:', JSON.stringify(payload, null, 2))
    const response = await axiosInstance.put(fullUrl, payload)
    console.log('Update response:', response.data)
    console.log('Update response details:', {
      id: response.data.id,
      responsibleUserId: response.data.responsibleUserId,
      responsibleUserName: response.data.responsibleUserName
    })
    return response.data
  } catch (error) {
    console.error('Error updating risk control:', error)
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as any
      console.error('Error details:', {
        message: axiosError.message,
        status: axiosError.response?.status,
        statusText: axiosError.response?.statusText,
        data: axiosError.response?.data
      })
    }
    throw error
  }
}

export const getRiskControls = async (riskRegisterId: string): Promise<RiskControlResponse[]> => {
  try {
    const url = `${ENDPOINT_PATHS.Risk.risks}/${riskRegisterId}/controls`
    console.log('Fetching risk controls from:', url)
    const response = await axiosInstance.get(url)
    console.log('Controls fetched successfully:', response.data?.length || 0)
    console.log('Control IDs:', response.data?.map((c: any) => ({ id: c.id, controlNumber: c.controlNumber })) || [])
    return response.data
  } catch (error) {
    console.error('Error fetching risk controls:', error)
    throw error
  }
}

export const deleteRiskControl = async (id: string): Promise<void> => {
  try {
    const url = `${ENDPOINT_PATHS.Risk.controls}/${id}`
    console.log('Deleting risk control from:', url)
    console.log('Control ID to delete:', id)
    await axiosInstance.delete(url)
    console.log('Risk control deleted successfully')
  } catch (error) {
    console.error('Error deleting risk control:', error)
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as any
      console.error('Delete error details:', {
        message: axiosError.message,
        status: axiosError.response?.status,
        statusText: axiosError.response?.statusText,
        data: axiosError.response?.data
      })
    }
    throw error
  }
}

export const verifyControl = async (
  controlId: string,
  status: number,
  signature: string
): Promise<VerifyControlResponse> => {
  const url = `${ENDPOINT_PATHS.Risk.controls}/${controlId}/verify`
  const payload: VerifyControlPayload = { controlId, status, signature }
  const response = await axiosInstance.post(url, payload)
  return response.data
}
