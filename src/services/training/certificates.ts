import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface TrainingCertificate {
  id: string
  certificateNumber?: string
  employeeId: string
  employeeName?: string
  programId: string
  programName?: string
  sessionId?: string
  issueDate?: string
  expiryDate?: string
  fileUrl?: string
  fileName?: string
  issuedByName?: string
  notes?: string
  createdAt?: string
}

export interface CreateCertificateRequest {
  employeeId: string
  programId: string
  sessionId?: string
  issueDate: string
  expiryDate?: string
  notes?: string
}

export const getCertificates = async (params?: { employeeId?: string }): Promise<TrainingCertificate[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.base, { params })


return Array.isArray(response.data) ? response.data : response.data?.items ?? []
}

export const getExpiringCertificates = async (days = 30): Promise<TrainingCertificate[]> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.training.certificates.base}/expiring`, {
    params: { days }
  })


return Array.isArray(response.data) ? response.data : response.data?.items ?? []
}

export const getCertificateById = async (id: string): Promise<TrainingCertificate> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.byId(id))


return response.data
}

export const generateCertificateNumber = async (): Promise<string> => {
  const response = await axiosInstance.get(`${ENDPOINT_PATHS.training.certificates.base}/generate-number`)


return typeof response.data === 'string' ? response.data : response.data?.certificateNumber ?? ''
}

export const createCertificate = async (data: CreateCertificateRequest): Promise<TrainingCertificate> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.training.certificates.base, data)


return response.data
}

export const uploadCertificateFile = async (id: string, file: File): Promise<void> => {
  const form = new FormData()

  form.append('file', file)
  await axiosInstance.post(ENDPOINT_PATHS.training.certificates.upload(id), form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const downloadCertificate = async (id: string): Promise<Blob> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.training.certificates.download(id), {
    responseType: 'blob'
  })


return response.data
}

export const deleteCertificate = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.training.certificates.byId(id))
}
