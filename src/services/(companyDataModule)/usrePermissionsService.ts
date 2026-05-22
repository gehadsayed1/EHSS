import axiosInstance from '@/libs/axios'

const API_BASE_URL_Users = '/Users'
const API_BASE_URL_UserPermissions = '/UserPermissions'

export const usersService = {
  getPagedUsers: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Users}/paged`, { params })

    return data
  },
  activateUser: async (id: any) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Users}/${id}/activate`, { id })

    return data
  },
  deactivateUser: async (id: any) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Users}/${id}/deactivate`, { id })

    return data
  },
  deleteUser: async (id: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL_Users}/${id}`)

    return data
  }
}

export const userPermissionService = {
  getAllPermissions: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_UserPermissions}/all`, { params })

    return data
  },
  getUserPermissions: async (id: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_UserPermissions}/${id}`)

    return data
  },
  updateUserPermissions: async (userId: any, permissionsData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL_UserPermissions}/${userId}`, {
      userId: userId,
      ...permissionsData
    })

    return data
  },
  resetUserPermissions: async (userId: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL_UserPermissions}/${userId}/reset`, {
      userId: userId
    })

    return data
  }
}
