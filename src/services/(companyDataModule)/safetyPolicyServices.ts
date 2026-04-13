import axios from 'axios'

import type {
  SafetyPolicy,
  SafetyPolicyParams,
  DistributePolicyPayload,
  PagedResponse
} from '@/types/smss/companyDataModule/safetyPolicyTypes'
import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/SafetyPolicy'

const safetyPolicyService = {
  // GET /api/SafetyPolicy/paged
  getPagedPolicies: (params: SafetyPolicyParams) => {
    return axiosInstance.get<PagedResponse<SafetyPolicy>>(`${API_BASE_URL}/paged`, { params })
  },

  // GET /api/SafetyPolicy/{activityid}/sections/paged
  getPolicySections: (activityId: string, params: any) => {
    return axiosInstance.get(`${API_BASE_URL}/${activityId}/sections/paged`, { params })
  },

  // POST /api/SafetyPolicy
  createPolicy: (data: SafetyPolicy) => {
    return axiosInstance.post<SafetyPolicy>(API_BASE_URL, data)
  },

  // PUT /api/SafetyPolicy/{id}
  updatePolicy: (id: string, data: SafetyPolicy) => {
    return axiosInstance.put(`${API_BASE_URL}/${id}`, data)
  },

  // DELETE /api/SafetyPolicy/{id}
  deletePolicy: (id: string) => {
    return axiosInstance.delete(`${API_BASE_URL}/${id}`)
  },

  // PATCH /api/SafetyPolicy/{id}/activate
  activatePolicy: (id: string) => {
    return axiosInstance.patch(`${API_BASE_URL}/${id}/activate`)
  },

  // PATCH /api/SafetyPolicy/{id}/archive
  archivePolicy: (id: string) => {
    return axiosInstance.patch(`${API_BASE_URL}/${id}/archive`)
  },

  // POST /api/SafetyPolicy/distribute
  distributePolicy: (payload: DistributePolicyPayload) => {
    return axiosInstance.post(`${API_BASE_URL}/distribute`, payload)
  },

  // GET /api/SafetyPolicy/{id}/pdf
  getPolicyPdf: (id: string) => {
    return axiosInstance.get(`${API_BASE_URL}/${id}/pdf`, { responseType: 'blob' })
  }
}

export default safetyPolicyService
