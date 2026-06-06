import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/Licenses'

export const licenseService = {
  getLicenseById: async (id: string) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${id}`)

    return data
  },

  getPagedLicenses: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/paged`, { params })

    return data
  },

  getExpiringLicenses: async (days = 30) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/expiring`, { params: { days } })

    return data
  },

  getExpiredLicenses: async () => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/expired`)

    return data
  },

  createLicense: async (licenseData: any) => {
    const { data } = await axiosInstance.post(API_BASE_URL, licenseData)

    return data
  },

  updateLicense: async (id: string, licenseData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/${id}`, licenseData)

    return data
  },

  deleteLicense: async (id: string) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/${id}`)

    return data
  },

  renewLicense: async (id: string, licenseData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${id}/renew`, licenseData)

    return data
  },

  getLicenseTypesPaged: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/types/paged`, { params })

    return data
  },
  getLicenseTypes: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/types`, { params })

    return data
  },
  getIssuingAuthorities: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/types`, { params })

    return data
  },
  getLicenseAttachments: async (id: string) => {
    const data = await axiosInstance.get(`${API_BASE_URL}/${id}/attachments`)

    return data
  },
  uploadAttachments: async (id: string, formData: FormData): Promise<any> => {
    try {
      const response = await axiosInstance.post(`${API_BASE_URL}/${id}/attachments`, formData, {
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
  deleteLicenseAttachments: async (id: string) => {
    const data = await axiosInstance.delete(`${API_BASE_URL}/attachments/${id}`)

    return data
  }
}
