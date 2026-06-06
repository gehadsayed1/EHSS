import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/Contracts'

export const contractsService = {
  getContractById: async (id: string) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${id}`)

    return data
  },

  getPagedContracts: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/paged`, { params })

    return data
  },

  getExpiringContracts: async (days = 30) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/expiring`, { params: { days } })

    return data
  },

  getExpiredContracts: async () => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/expired`)

    return data
  },

  createContract: async (contractData: any) => {
    const { data } = await axiosInstance.post(API_BASE_URL, contractData)

    return data
  },

  updateContract: async (id: string, contractData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/${id}`, contractData)

    return data
  },

  deleteContract: async (id: string) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/${id}`)

    return data
  },

  renewContract: async (id: string, contractData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${id}/renew`, contractData)

    return data
  },

  getContractTypesPaged: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/types/paged`, { params })

    return data
  },
  getContractTypes: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/types`, { params })

    return data
  },

  getContractAttachments: async (id: string) => {
    const data = await axiosInstance.get(`${API_BASE_URL}/${id}/attachments`)

    return data
  },
  toggleContractTypeStatus: async (id: number, isActive: boolean) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL}/types/${id}/toggle`, null, {
      params: { isActive }
    })

    return data
  },
  uploadContractAttachments: async (id: string, formData: FormData): Promise<any> => {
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
  deleteContractAttachments: async (id: string) => {
    const data = await axiosInstance.delete(`${API_BASE_URL}/attachments/${id}`)

    return data
  }
}
