import axiosInstance from '@/libs/axios'

const API_BASE_URL_Departments = '/Departments'
const API_BASE_URL_Sites = '/Sites'

export const departmentsService = {
  // جلب الأقسام بنظام الصفحات (Pagination)
  getPagedDepartments: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/paged`, { params })

    return data
  },

  // جلب مستخدمي قسم معين بنظام الصفحات
  getPagedDepartmentUsers: async (departmentId: string | number, params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/${departmentId}/users/paged`, { params })

    return data
  },

  // إضافة قسم جديد
  createDepartment: async (departmentData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL_Departments}`, departmentData)

    return data
  },

  // جلب بيانات قسم معين بالمعرف
  getDepartmentById: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/${id}`)

    return data
  },

  // تحديث بيانات قسم (كاملة)
  updateDepartment: async (id: string | number, departmentData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL_Departments}/${id}`, departmentData)

    return data
  },

  // حذف قسم
  deleteDepartment: async (id: string | number) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL_Departments}/${id}`)

    return data
  },

  // تنشيط قسم
  activateDepartment: async (id: string | number) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Departments}/${id}/activate`)

    return data
  },

  // إلغاء تنشيط قسم
  deactivateDepartment: async (id: string | number) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Departments}/${id}/deactivate`)

    return data
  },

  // جلب الأقسام الفرعية لقسم معين
  getSubDepartments: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/${id}/sub-departments`)

    return data
  },

  // جلب جميع مستخدمي قسم معين
  getDepartmentUsers: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/${id}/users`)

    return data
  },

  // جلب شجرة الأقسام
  getDepartmentsTree: async () => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Departments}/tree`)

    return data
  }
}

export const sitesService = {
  // جلب المواقع بنظام الصفحات
  getPagedSites: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Sites}/paged`, { params })

    return data
  },

  // جلب مستخدمي موقع معين بنظام الصفحات
  getPagedSiteUsers: async (siteId: string | number, params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Sites}/${siteId}/users/paged`, { params })

    return data
  },

  // إضافة موقع جديد
  createSite: async (siteData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL_Sites}`, siteData)

    return data
  },

  // جلب بيانات موقع معين
  getSiteById: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Sites}/${id}`)

    return data
  },

  // تحديث بيانات موقع
  updateSite: async (id: string | number, siteData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL_Sites}/${id}`, siteData)

    return data
  },

  // حذف موقع
  deleteSite: async (id: string | number) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL_Sites}/${id}`)

    return data
  },

  // تنشيط موقع
  activateSite: async (id: string | number) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Sites}/${id}/activate`)

    return data
  },

  // إلغاء تنشيط موقع
  deactivateSite: async (id: string | number) => {
    const { data } = await axiosInstance.patch(`${API_BASE_URL_Sites}/${id}/deactivate`)

    return data
  },

  // جلب الأقسام الفرعية (أو المواقع التابعة)
  getSubSites: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Sites}/${id}/sub-departments`)

    return data
  },

  // جلب مستخدمي الموقع
  getSiteUsers: async (id: string | number) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL_Sites}/${id}/users`)

    return data
  }
}
