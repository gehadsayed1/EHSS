import { fetchAllDashboardStatistics } from './dashboardStatisticsQueries'
import { fetchCompanyInfo, fetchCompanyGovernanceStatistics } from './companyQueries'

export interface CombinedDashboardData {
  stats: Awaited<ReturnType<typeof fetchAllDashboardStatistics>>
  company: Awaited<ReturnType<typeof fetchCompanyInfo>>
  governance: Awaited<ReturnType<typeof fetchCompanyGovernanceStatistics>>
}

export async function fetchAllDashboardData(): Promise<CombinedDashboardData> {
  const [stats, company, governance] = await Promise.all([
    fetchAllDashboardStatistics(),
    fetchCompanyInfo(),
    fetchCompanyGovernanceStatistics()
  ])

  return { stats, company, governance }
}
