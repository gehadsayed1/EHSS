import axiosInstance from '@/libs/axios'

import type {
  SafetyRole,
  CreateSafetyRoleDto,
  EmployeeAssignment,
  AssignRolePayload,
  SafetyRolesParams
} from '@/types/smss/companyDataModule/safetyStructureTypes'

const ROLES_BASE_URL = '/SafetyRoles'
const EMPLOYEE_SAFETY_BASE_URL = '/EmployeeSafety'

export const safetyRolesService = {
  // GET /api/SafetyRoles - قائمة أدوار السلامة
  getRoles: () => {
    return axiosInstance.get<SafetyRole[]>(ROLES_BASE_URL)
  },
  getRoleById: (id: number) => {
    return axiosInstance.get<SafetyRole>(`${ROLES_BASE_URL}/${id}`)
  },
  getRolesPaged: (params: SafetyRolesParams) => {
    return axiosInstance.get(`${ROLES_BASE_URL}/roles/paged`, { params })
  },

  // POST /api/SafetyRoles - إضافة دور
  createRole: (data: CreateSafetyRoleDto) => {
    return axiosInstance.post<SafetyRole>(ROLES_BASE_URL, data)
  },

  // PUT /api/SafetyRoles/{id} - تحديث دور
  updateRole: (id: number | string, data: Partial<CreateSafetyRoleDto>) => {
    return axiosInstance.put<SafetyRole>(`${ROLES_BASE_URL}/${id}`, data)
  },

  // DELETE /api/SafetyRoles/{id} - حذف دور
  toggleRole: (id: number | string, isActive: boolean) => {
    return axiosInstance.patch(`${ROLES_BASE_URL}/${id}/toggle?isActive=${isActive}`, { id, isActive })
  },

  // DELETE /api/SafetyRoles/{id} - حذف دور
  deleteRole: (id: number | string) => {
    return axiosInstance.delete(`${ROLES_BASE_URL}/${id}`)
  }
}

export const employeeSafetyService = {
  // GET /api/EmployeeSafety/employee/{employeeId} - أدوار موظف
  getEmployeeRoles: (employeeId: string | number) => {
    return axiosInstance.get<EmployeeAssignment[]>(`${EMPLOYEE_SAFETY_BASE_URL}/employee/${employeeId}`)
  },
  getRoleEmployees: (roleId: string | number) => {
    return axiosInstance.get<EmployeeAssignment[]>(`${EMPLOYEE_SAFETY_BASE_URL}/role/${roleId}/employees`)
  },

  // get /api/EmployeeSafety/assignments/paged by roleid
  getEmployeesAssignmentPaged: (params: SafetyRolesParams) => {
    return axiosInstance.get(`${EMPLOYEE_SAFETY_BASE_URL}/assignments/paged`, { params })
  },

  // POST /api/EmployeeSafety/assign - تعيين موظف في دور
  assignRole: (data: EmployeeAssignment) => {
    return axiosInstance.post(`${EMPLOYEE_SAFETY_BASE_URL}/assign`, data)
  },

  // POST /api/EmployeeSafety/end/{assignmentId} - إنهاء التكليف
  endAssignment: (assignmentId: string | number) => {
    return axiosInstance.post(`${EMPLOYEE_SAFETY_BASE_URL}/end/${assignmentId}`)
  }
}
