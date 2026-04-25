import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/ExternalEntities'

export const externalEntitiesService = {
  getPagedExternalEntities: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/entities/paged`, { params })

    return data
  },
  getPagedExternalEntitiesUsers: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/users/paged`, { params })

    return data
  },
  createExternalEntity: async (ExternalEntity: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/`, ExternalEntity)

    return data
  },
  getExternalEntity: async (id: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${id}`)

    return data
  },
  updateExternalEntity: async (id: any, ExternalEntity: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/${id}`, ExternalEntity)

    return data
  },
  deleteExternalEntity: async (id: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/${id}`)

    return data
  },
  getExternalEntityUsers: async (id: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${id}/users`)

    return data
  },
  createExternalEntityUser: async (ExternalEntityUser: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/users`, ExternalEntityUser)

    return data
  },
  getExternalEntityUser: async (id: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/users/user/${id}`)

    return data
  },
  updateExternalEntityUser: async (id: any, ExternalEntityUser: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/users/${id}`, ExternalEntityUser)

    return data
  }
}
