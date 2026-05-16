import axiosInstance from '@/libs/axios'

const API_BASE_URL = '/Employees'

export const employeesService = {
  // --- الموظفين (العمليات الأساسية) ---

  getPagedEmployees: async (params: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/paged`, { params })

    return data
  },
  getEmployeesWithoutUser: async () => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/without-user`)

    return data
  },
  getEmployeesWithUser: async () => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/employee-with-user-lookup`)

    return data
  },

  // إضافة موظف جديد
  createEmployee: async (employeeData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}`, employeeData)

    return data
  },

  // جلب بيانات موظف معين
  getEmployeeById: async (id: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${id}`)

    return data
  },

  // تحديث بيانات موظف
  updateEmployee: async (id: any, employeeData: any) => {
    const { data } = await axiosInstance.put(`${API_BASE_URL}/${id}`, employeeData)

    return data
  },

  // حذف موظف
  deleteEmployee: async (id: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/${id}`)

    return data
  },

  // --- الشهادات والتدريبات والمخالفات (Paged) ---
  getEmployeeHealth: async (employeeId: any, params?: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${employeeId}/health`, { params })

    return data
  },

  getEmployeeCertifications: async (employeeId: any, params?: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${employeeId}/certifications/paged`, { params })

    return data
  },

  getEmployeeTrainings: async (employeeId: any, params?: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${employeeId}/trainings/paged`, { params })

    return data
  },

  getEmployeeViolations: async (employeeId: any, params?: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/${employeeId}/violations/paged`, { params })

    return data
  },

  // --- الربط مع المستخدمين (User Linking) ---

  linkEmployeeToUser: async (employeeId: any, userId: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/link-to-user/${userId}`, {
      employeeId,
      userId
    })

    return data
  },

  assignUserToEmployee: async (employeeId: any, userId: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/assign-user/${userId}`, {
      employeeId,
      userId
    })

    return data
  },

  createUserForEmployee: async (employeeId: any, userData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/create-user`, userData)

    return data
  },

  unlinkEmployee: async (employeeId: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/unlink`, { employeeId })

    return data
  },

  getEmployeeByUserId: async (userId: any) => {
    const { data } = await axiosInstance.get(`${API_BASE_URL}/user/${userId}`)

    return data
  },

  // --- عمليات الإضافة والحذف المتخصصة ---

  addEmployeeHealthRecord: async (employeeId: any, healthData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/health`, healthData)

    return data
  },

  addEmployeeCertification: async (employeeId: any, certData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/certifications`, certData)

    return data
  },
  deleteCertification: async (certificationId: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/certifications/${certificationId}`)

    return data
  },

  addEmployeeTrainings: async (employeeId: any, trainingtData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/trainings`, trainingtData)

    return data
  },
  deleteTraining: async (trainingId: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/trainings/${trainingId}`)

    return data
  },

  addEmployeeViolations: async (employeeId: any, violData: any) => {
    const { data } = await axiosInstance.post(`${API_BASE_URL}/${employeeId}/violations`, violData)

    return data
  },
  deleteViolation: async (violationId: any) => {
    const { data } = await axiosInstance.delete(`${API_BASE_URL}/violations/${violationId}`)

    return data
  }
}
