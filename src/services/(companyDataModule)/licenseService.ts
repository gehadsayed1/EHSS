import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/Licenses'

export const licenseService = {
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

  updateLicense: async (id: number, licenseData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/${id}`, licenseData)

    return data
  },

  deleteLicense: async (id: number) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/${id}`)

    return data
  },

  renewLicense: async (id: number) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${id}/renew`)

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
  }
}
