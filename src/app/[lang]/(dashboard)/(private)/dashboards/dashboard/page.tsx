// MUI Imports
import Grid from '@mui/material/Grid'

// Components Imports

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
import { getCompany } from '@/services/(companyDataModule)/companyInfoService'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

const Dashboard = async (props: { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  const dictionary = await getDictionary(lang)

  let company = null
  let latestPolicy = null

  try {
    company = await getCompany()
  } catch {
    company = null
  }

  try {
    const response = await safetyPolicyService.getPagedPolicies({
      Page: 1,
      PageSize: 1,
      SortBy: 'createdAt',
      SortOrder: 'desc'
    })

    const data = (response.data as any) || {}
    const items = data.items ?? data.data ?? []

    latestPolicy = Array.isArray(items) ? items[0] : null
  } catch {
    latestPolicy = null
  }

  return (
    <DictionaryProvider dictionary={dictionary}>
      <DashboardPrintButton>
        <Grid container spacing={6}>
        <Grid size={{ xs: 12 }}>
          <CompanyProfileWithPolicy
            company={company}
            latestPolicy={latestPolicy}
            locale={lang}
            dictionary={dictionary}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <CompanyProfileCompletionChart completedFields={18} totalFields={25} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <LicensesChart expired={4} expiringSoon={2} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <ContractsChart expired={1} expiringSoon={3} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TasksChart open={1} closed={2} inProgress={4} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <SafetyStatsChart incidents={1} investigations={5} inspections={3} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <TrainingChart active={4} expired={6} />
        </Grid>
        <Grid container size={{ xs: 12, sm: 6 }} spacing={6}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CardStatVertical
              title={dictionary['dashboard'].statisticsCounts.incidentsCount}
              stats='$25.6k'
              avatarIcon='ri-pie-chart-2-line'
              avatarColor='secondary'
              subtitle=''
              trendNumber='42%'
              trend='positive'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CardStatVertical
              stats='862'
              trend='negative'
              trendNumber='18%'
              title={dictionary['dashboard'].statisticsCounts.investigationsCount}
              subtitle=''
              avatarColor='primary'
              avatarIcon='ri-sort-number-desc'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CardStatVertical
              stats='862'
              trend='negative'
              trendNumber='18%'
              title={dictionary['dashboard'].statisticsCounts.inspectionsAuditsCount}
              subtitle=''
              avatarColor='primary'
              avatarIcon='ri-sort-number-desc'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <CardStatVertical
              stats='862'
              trend='negative'
              trendNumber='18%'
              title={dictionary['dashboard'].statisticsCounts.directivesResponsesSentCount}
              subtitle=''
              avatarColor='primary'
              avatarIcon='ri-sort-number-desc'
            />
          </Grid>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <DonutChart
            title={dictionary['dashboard'].safetyOverviewCounts.safetyEmployeesCount}
            series={[20, 16]}
            labels={[
              dictionary['dashboard'].safetyOverviewCounts.totalSafetyRoleEmployees,
              dictionary['dashboard'].safetyOverviewCounts.linkedSafetyRoleEmployees
            ]}
          />
        </Grid>
      </Grid>
      </DashboardPrintButton>
    </DictionaryProvider>
  )
}

export default Dashboard
