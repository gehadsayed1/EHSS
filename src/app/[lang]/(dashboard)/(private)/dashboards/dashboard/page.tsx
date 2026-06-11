import Grid from '@mui/material/Grid'

import CardStatVertical from '@components/card-statistics/Vertical'

import { getDictionary } from '@/utils/getDictionary'
import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import CompanyProfileCompletionChart from '@/components/dashboard/CompanyProfileCompletionChart'
import CompanyProfileWithPolicy from '@/components/dashboard/CompanyProfileWithPolicy'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import { LicensesChart } from '@/components/dashboard/LicensesChart'
import { ContractsChart } from '@/components/dashboard/ContractsChart'
import DictionaryProvider from '@/contexts/DictionaryContext'
import { TasksChart } from '@/components/dashboard/TasksChart'
import { SafetyStatsChart } from '@/components/dashboard/SafetyStatsChart'
import { TrainingChart } from '@/components/dashboard/TrainingChart'
import { DonutChart } from '@/components/layout/shared/DonutChart'
import { fetchAllDashboardData } from '@/server/queries/combinedDashboardQueries'
import { serverFetch } from '@/server/fetchWithAuth'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

const COMPANY_FIELDS = [
  'name', 'nameAr', 'commercialRegister', 'taxNumber', 'industrialLicense',
  'activityId', 'address', 'addressAr', 'cityId', 'regionId',
  'postalCode', 'mapLocation', 'phoneNumber', 'email', 'website',
  'totalEmployees', 'logoUrl', 'activityName'
]

function countCompletedFields(obj: Record<string, unknown> | null): { completed: number; total: number } {
  if (!obj) return { completed: 0, total: COMPANY_FIELDS.length }

  const completed = COMPANY_FIELDS.filter(k => {
    const v = obj[k]

    return v != null && v !== '' && v !== 0
  }).length

  return { completed, total: COMPANY_FIELDS.length }
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const Dashboard = async (props: { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  const dictionary = await getDictionary(lang)

  const { stats, company, governance } = await fetchAllDashboardData()

  let latestPolicy: SafetyPolicy | null = null

  try {
    const policyResponse = await serverFetch<{ items?: SafetyPolicy[]; data?: SafetyPolicy[] }>(
      '/SafetyPolicy/paged?Page=1&PageSize=1&SortBy=createdAt&SortOrder=desc'
    )

    const items = policyResponse?.items ?? policyResponse?.data ?? []

    latestPolicy = Array.isArray(items) ? items[0] ?? null : null
  } catch {
    latestPolicy = null
  }

  const { completed, total } = countCompletedFields(company as Record<string, unknown> | null)

  const licenseExpired = governance?.licenses?.expired ?? 0
  const licenseExpiring = governance?.licenses?.expiringSoon ?? 0

  const contractExpired = governance?.contracts?.expired ?? 0
  const contractExpiring = governance?.contracts?.expiringSoon ?? 0

  const taskOpen = n(stats.task?.totalTasks) - n(stats.task?.completedCount)
  const taskClosed = n(stats.task?.completedCount)
  const taskInProgress = n(stats.task?.inProgressCount)

  const safetyIncidents = n(stats.incident?.totalIncidents)
  const safetyInvestigations = n(stats.incident?.underInvestigation)
  const safetyInspections = n(stats.inspection?.totalInspections)

  const trainingActive = n(stats.training?.activePrograms)
  const trainingTotal = n(stats.training?.totalPrograms)
  const trainingExpired = Math.max(0, trainingTotal - trainingActive)

  const safetyEmployeesTotal = governance?.safetyRoles?.assignedEmployees ?? 0
  const employeesTotal = governance?.employees?.totalRegistered ?? 0

  const d = dictionary['dashboard']

  return (
    <DictionaryProvider dictionary={dictionary}>
      <DashboardPrintButton>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12 }}>
            <CompanyProfileWithPolicy
              company={company as any}
              latestPolicy={latestPolicy}
              locale={lang}
              dictionary={dictionary}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <CompanyProfileCompletionChart completedFields={completed} totalFields={total} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <LicensesChart expired={licenseExpired} expiringSoon={licenseExpiring} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <ContractsChart expired={contractExpired} expiringSoon={contractExpiring} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TasksChart open={taskOpen} closed={taskClosed} inProgress={taskInProgress} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SafetyStatsChart
              incidents={safetyIncidents}
              investigations={safetyInvestigations}
              inspections={safetyInspections}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TrainingChart active={trainingActive} expired={trainingExpired} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <CardStatVertical
              title={d.statisticsCounts.risksCount}
              stats={String(n(stats.risk?.totalRisks))}
              avatarIcon='ri-shield-line'
              avatarColor='error'
              subtitle={String(n(stats.risk?.openRisks)) + ' ' + (d.total?.labels?.[0] ?? 'Open')}
              trendNumber={String(n(stats.risk?.highRisks) + n(stats.risk?.veryHighRisks)) + (d.total?.highLabel ?? ' high')}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <CardStatVertical
              title={d.statisticsCounts.auditsCount}
              stats={String(n(stats.audit?.totalAudits))}
              avatarIcon='ri-folder-check-line'
              avatarColor='info'
              subtitle={String(n(stats.audit?.openAudits)) + ' ' + (d.total?.labels?.[0] ?? 'Open')}
              trendNumber={String(n(stats.audit?.complianceRate ?? 0).toFixed(1)) + '%'}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <CardStatVertical
              title={d.statisticsCounts.confinedSpacesCount}
              stats={String(n(stats.confinedSpace?.totalPermits))}
              avatarIcon='ri-gas-station-line'
              avatarColor='warning'
              subtitle={String(n(stats.confinedSpace?.activePermits)) + ' ' + (d.total?.labels?.[0] ?? 'Open')}
              trendNumber={String(n(stats.confinedSpace?.completionRate ?? 0).toFixed(1)) + '%'}
            />
          </Grid>
          <Grid container size={{ xs: 12, sm: 6 }} spacing={6}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CardStatVertical
                title={d.statisticsCounts.incidentsCount}
                stats={String(n(stats.incident?.totalIncidents))}
                avatarIcon='ri-pie-chart-2-line'
                avatarColor='secondary'
                subtitle=''
                trendNumber='0%'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CardStatVertical
                stats={String(safetyInvestigations)}
                trend='negative'
                trendNumber='0%'
                title={d.statisticsCounts.investigationsCount}
                subtitle=''
                avatarColor='primary'
                avatarIcon='ri-sort-number-desc'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CardStatVertical
                stats={String(safetyInspections)}
                trend='negative'
                trendNumber='0%'
                title={d.statisticsCounts.inspectionsAuditsCount}
                subtitle=''
                avatarColor='primary'
                avatarIcon='ri-sort-number-desc'
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <CardStatVertical
                stats={String(n(stats.task?.overdueCount))}
                trend='negative'
                trendNumber='0%'
                title={d.statisticsCounts.directivesResponsesSentCount}
                subtitle=''
                avatarColor='primary'
                avatarIcon='ri-sort-number-desc'
              />
            </Grid>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DonutChart
              title={d.safetyOverviewCounts.safetyEmployeesCount}
              series={[safetyEmployeesTotal, employeesTotal]}
              labels={[
                d.safetyOverviewCounts.totalSafetyRoleEmployees,
                d.safetyOverviewCounts.linkedSafetyRoleEmployees
              ]}
            />
          </Grid>
        </Grid>
      </DashboardPrintButton>
    </DictionaryProvider>
  )
}

export default Dashboard
