import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/ExternalEntities'

export const externalEntitiesService = {
  getPagedExternalEntities: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/entities/paged`, { params })

    return data
  }
}
