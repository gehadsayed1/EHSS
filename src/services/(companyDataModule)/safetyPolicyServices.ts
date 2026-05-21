import type {
  SafetyPolicy,
  SafetyPolicyParams,
  DistributePolicyPayload,
  PagedResponse
} from '@/types/smss/companyDataModule/safetyPolicyTypes'
import axiosInstance from '@/libs/axios'
import type { ApprovalType } from '@/views/smss/module1/(safetyPolicy)/SafetyApprovalsDialog'

const API_BASE_URL = '/SafetyPolicy'

const safetyPolicyService = {
  // GET /api/SafetyPolicy/paged
  getPagedPolicies: (params: SafetyPolicyParams) => {
    return axiosInstance.get<PagedResponse<SafetyPolicy>>(`${API_BASE_URL}/paged`, { params })
  },

  // GET POLICY BY ID
  getPolicyById: (id: string) => {
    return axiosInstance.get<SafetyPolicy>(`${API_BASE_URL}/${id}`)
  },

  // GET /api/SafetyPolicy/{activityid}/sections/paged
  getPolicySections: (activityId: string, params: any) => {
    return axiosInstance.get(`${API_BASE_URL}/${activityId}/sections/paged`, { params })
  },
  getPolicyDistributions: (activityId: string, params: any) => {
    return axiosInstance.get(`${API_BASE_URL}/${activityId}/distributions/paged`, { params })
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

  // POST /api/SafetyPolicy/{id}/approvals
  addApproval: (id: string, payload: ApprovalType) => {
    return axiosInstance.post(`${API_BASE_URL}/${id}/approvals`, payload)
  },

  // GET /api/SafetyPolicy/{id}/pdf
  getPolicyPdf: (id: string) => {
    return axiosInstance.get(`${API_BASE_URL}/${id}/pdf`, { responseType: 'blob' })
  },
  uploadPolicyPdf: async (id: string, formData: FormData): Promise<any> => {
    try {
      const response = await axiosInstance.post(`${API_BASE_URL}/${id}/upload-pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      console.log(response.data)

      return response.data
    } catch (error) {
      throw error
    }
  },
  updateSection: (id: any, data: any) => {
    return axiosInstance.put(`${API_BASE_URL}/section/${id}`, data)
  },
  deleteSection: (id: any) => {
    return axiosInstance.delete(`${API_BASE_URL}/section/${id}`)
  },
  uploadSectionFile: async (id: string, formData: FormData): Promise<any> => {
    try {
      const response = await axiosInstance.post(`${API_BASE_URL}/section/${id}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      console.log(response.data)

      return response.data
    } catch (error) {
      throw error
    }
  },
  deleteSectionAttachment: (id: any, attachmentUrl: any) => {
    return axiosInstance.delete(`${API_BASE_URL}/section/${id}/attachment?attachmentUrl=${attachmentUrl}`)
  },

  getPolicyApprovals: (activityId: string, params: any) => {
    return axiosInstance.get(`${API_BASE_URL}/${activityId}/approvals/paged`, { params })
  },

  updateApprovalById: (id: any, data: any) => {
    return axiosInstance.put(`${API_BASE_URL}/approvals/${id}`, data)
  },
  deleteApproval: (id: any) => {
    return axiosInstance.delete(`${API_BASE_URL}/approvals/${id}`)
  }
}

export default safetyPolicyService
