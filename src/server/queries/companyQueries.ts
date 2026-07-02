import { serverFetch } from '@/server/fetchWithAuth'

export interface CompanyInfo {
  id?: string
  name?: string
  nameAr?: string
  logo?: string
  logoUrl?: string
  commercialRegister?: string
  taxNumber?: string
  industrialLicense?: string
  activity?: string
  activityName?: string
  activityNameAr?: string
  activityId?: number
  address?: string
  addressAr?: string
  city?: string
  cityName?: string
  cityNameAr?: string
  cityId?: number
  region?: string
  regionName?: string
  regionNameAr?: string
  regionId?: number
  postalCode?: string
  mapLocation?: string
  phone?: string
  phoneNumber?: string
  email?: string
  website?: string
  employeeCount?: number
  totalEmployees?: number | string
}

export async function fetchCompanyInfo(): Promise<CompanyInfo | null> {
  try {
    return await serverFetch<CompanyInfo>('/Company', {
      next: { revalidate: 300, tags: ['company-info'] }
    })
  } catch {
    return null
  }
}

// ─── Company Governance Statistics ──────────────────────────────────────────

export interface CompanyGovernanceStatistics {
  licenses: {
    total: number
    active: number
    expiringSoon: number
    expired: number
  }
  contracts: {
    total: number
    active: number
    expiringSoon: number
    expired: number
  }
  employees: {
    totalRegistered: number
    totalDeclared: number
  }
  safetyRoles: {
    totalRoles: number
    activeRoles: number
    assignedEmployees: number
  }
  externalEntities: {
    total: number
  }
  safetyPolicies: {
    totalPolicies: number
  }
  departments: {
    total: number
  }
  sites: {
    total: number
  }
}

async function safeFetchCount<T>(path: string): Promise<number | null> {
  try {
    const result = await serverFetch<T>(path, {
      next: { revalidate: 120, tags: ['governance-statistics'] }
    })
    return result as unknown as number
  } catch {
    return null
  }
}

export async function fetchCompanyGovernanceStatistics(): Promise<CompanyGovernanceStatistics | null> {
  try {
    const [licensePage, licenseActivePage, contractPage, contractActivePage, employeePage, roles, externalPage, policyPage, depts, sites] = await Promise.all([
      serverFetch<{ totalCount: number }>('/Licenses/paged?Page=1&PageSize=1', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/Licenses/paged?Page=1&PageSize=1&isActive=true', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/Contracts/paged?Page=1&PageSize=1', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/Contracts/paged?Page=1&PageSize=1&isActive=true', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/Employees/paged?Page=1&PageSize=1', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<Array<{ id: number; isActive: boolean; employeesCount: number }>>('/SafetyRoles', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/ExternalEntities/entities/paged?Page=1&PageSize=1', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<{ totalCount: number }>('/SafetyPolicy/paged?Page=1&PageSize=1', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<Array<unknown>>('/Departments', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      }),
      serverFetch<Array<unknown>>('/Sites', {
        next: { revalidate: 120, tags: ['governance-statistics'] }
      })
    ])

    const licenseExpiring = await serverFetch<Array<unknown>>('/Licenses/expiring?days=30', {
      next: { revalidate: 120, tags: ['governance-statistics'] }
    }).catch(() => [])
    const licenseExpired = await serverFetch<Array<unknown>>('/Licenses/expired', {
      next: { revalidate: 120, tags: ['governance-statistics'] }
    }).catch(() => [])
    const contractExpiring = await serverFetch<Array<unknown>>('/Contracts/expiring?days=30', {
      next: { revalidate: 120, tags: ['governance-statistics'] }
    }).catch(() => [])
    const contractExpired = await serverFetch<Array<unknown>>('/Contracts/expired', {
      next: { revalidate: 120, tags: ['governance-statistics'] }
    }).catch(() => [])

    const activeRoles = roles?.filter((r: { isActive: boolean }) => r.isActive) ?? []
    const assignedEmployees = roles?.reduce((sum: number, r: { employeesCount: number }) => sum + (r.employeesCount ?? 0), 0) ?? 0

    return {
      licenses: {
        total: licensePage?.totalCount ?? 0,
        active: licenseActivePage?.totalCount ?? 0,
        expiringSoon: Array.isArray(licenseExpiring) ? licenseExpiring.length : 0,
        expired: Array.isArray(licenseExpired) ? licenseExpired.length : 0
      },
      contracts: {
        total: contractPage?.totalCount ?? 0,
        active: contractActivePage?.totalCount ?? 0,
        expiringSoon: Array.isArray(contractExpiring) ? contractExpiring.length : 0,
        expired: Array.isArray(contractExpired) ? contractExpired.length : 0
      },
      employees: {
        totalRegistered: employeePage?.totalCount ?? 0,
        totalDeclared: employeePage?.totalCount ?? 0
      },
      safetyRoles: {
        totalRoles: roles?.length ?? 0,
        activeRoles: activeRoles.length,
        assignedEmployees: assignedEmployees
      },
      externalEntities: {
        total: externalPage?.totalCount ?? 0
      },
      safetyPolicies: {
        totalPolicies: policyPage?.totalCount ?? 0
      },
      departments: {
        total: depts?.length ?? 0
      },
      sites: {
        total: sites?.length ?? 0
      }
    }
  } catch {
    return null
  }
}
