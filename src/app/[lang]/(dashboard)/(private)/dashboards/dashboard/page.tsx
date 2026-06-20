import Grid from '@mui/material/Grid'

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { getDictionary } from '@/utils/getDictionary'
import type { Locale } from '@/configs/i18n'
import { i18n } from '@/configs/i18n'
import CompanyProfileCompletionChart from '@/components/dashboard/CompanyProfileCompletionChart'
import CompanyProfileWithPolicy from '@/components/dashboard/CompanyProfileWithPolicy'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import { TaskSummaryCard } from '@/components/dashboard/TaskSummaryCard'
import { VerticalBarCard } from '@/components/dashboard/VerticalBarCard'
import DictionaryProvider from '@/contexts/DictionaryContext'
import { fetchAllDashboardData } from '@/server/queries/combinedDashboardQueries'
import { fetchUnifiedTaskSummary } from '@/server/queries/unifiedTaskQueries'
import { serverFetch } from '@/server/fetchWithAuth'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'

const COMPANY_FIELD_GROUPS: string[][] = [
  ['name'],
  ['nameAr'],
  ['commercialRegister'],
  ['taxNumber'],
  ['industrialLicense'],
  ['activityId'],
  ['address'],
  ['addressAr'],
  ['cityId'],
  ['regionId'],
  ['postalCode'],
  ['mapLocation'],
  ['phoneNumber', 'phone'],
  ['email'],
  ['website'],
  ['totalEmployees', 'employeeCount'],
  ['activityName', 'activity']
]

function countCompletedFields(obj: Record<string, unknown> | null): { completed: number; total: number } {
  if (!obj) return { completed: 0, total: COMPANY_FIELD_GROUPS.length }

  const completed = COMPANY_FIELD_GROUPS.filter(group =>
    group.some(k => {
      const v = obj[k]

      return v != null && v !== ''
    })
  ).length

  return { completed, total: COMPANY_FIELD_GROUPS.length }
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const Dashboard = async (props: { params: Promise<{ lang: string }> }) => {
  const params = await props.params

  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  const dictionary = await getDictionary(lang)

  const { stats, company, governance } = await fetchAllDashboardData()

  let taskSummary: UnifiedTaskSummary | null = null

  try {
    taskSummary = await fetchUnifiedTaskSummary()
  } catch {
    taskSummary = null
  }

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
  const licenseTotal = governance?.licenses?.total ?? 0
  const licenseActive = Math.max(0, licenseTotal - licenseExpired - licenseExpiring)

  const contractExpired = governance?.contracts?.expired ?? 0
  const contractExpiring = governance?.contracts?.expiringSoon ?? 0
  const contractTotal = governance?.contracts?.total ?? 0
  const contractActive = Math.max(0, contractTotal - contractExpired - contractExpiring)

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
  const ml = d.moduleLabels

  return (
    <RouteGuard permission='Dashboard.View' requiredRoles={['Admin', 'CEO', 'SafetyManager']} redirectTo='/dashboards/business'>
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

          {taskSummary && (
            <Grid size={{ xs: 12 }}>
              <TaskSummaryCard summary={taskSummary} lang={params.lang} locale={params.lang as 'ar' | 'en'} />
            </Grid>
          )}

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <CompanyProfileCompletionChart completedFields={completed} totalFields={total} />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.licenses}
              total={licenseTotal}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-file-shield-2-line'
              color='#FF6B6B'
              bars={[
                { label: ml.active, value: licenseActive, color: '#00E396' },
                { label: ml.expiring, value: licenseExpiring, color: '#FEB019' },
                { label: ml.expired, value: licenseExpired, color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.contracts}
              total={contractTotal}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-file-text-line'
              color='#FEB019'
              bars={[
                { label: ml.active, value: contractActive, color: '#00E396' },
                { label: ml.expiring, value: contractExpiring, color: '#FEB019' },
                { label: ml.expired, value: contractExpired, color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.statisticsCounts.risksCount}
              total={n(stats.risk?.totalRisks)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-shield-line'
              color='#FF4560'
              bars={[
                { label: ml.active, value: n(stats.risk?.openRisks), color: '#FEB019' },
                { label: ml.inProgress, value: n(stats.risk?.inProgressRisks), color: '#008FFB' },
                { label: ml.highVeryHigh, value: n(stats.risk?.highRisks) + n(stats.risk?.veryHighRisks), color: '#FF4560' },
                { label: ml.closed, value: n(stats.risk?.closedRisks), color: '#00E396' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.statisticsCounts.incidentsCount}
              total={safetyIncidents}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-first-aid-kit-line'
              color='#FEB019'
              bars={[
                { label: ml.active, value: n(stats.incident?.openIncidents), color: '#FEB019' },
                { label: ml.underInvestigation, value: n(stats.incident?.underInvestigation), color: '#775DD0' },
                { label: ml.closed, value: n(stats.incident?.closedIncidents), color: '#00E396' },
                { label: ml.overdue, value: n(stats.incident?.overdueTasks), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.statisticsCounts.auditsCount}
              total={n(stats.audit?.totalAudits)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-folder-check-line'
              color='#1E88E5'
              bars={[
                { label: ml.active, value: n(stats.audit?.openAudits), color: '#FEB019' },
                { label: ml.inProgress, value: n(stats.audit?.inProgressAudits), color: '#008FFB' },
                { label: ml.closed, value: n(stats.audit?.closedAudits), color: '#00E396' },
                { label: ml.findings, value: n(stats.audit?.openFindings), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.safetyStatistics.title}
              total={safetyIncidents + safetyInvestigations + safetyInspections}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-bar-chart-2-line'
              color='#775DD0'
              bars={[
                { label: ml.incidents, value: safetyIncidents, color: '#FF4560' },
                { label: ml.investigations, value: safetyInvestigations, color: '#FEB019' },
                { label: ml.inspections, value: safetyInspections, color: '#008FFB' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.tasksStatus.title}
              total={n(stats.task?.totalTasks)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-task-line'
              color='#008FFB'
              bars={[
                { label: d.tasksStatus.categories[0], value: taskOpen, color: '#FEB019' },
                { label: d.tasksStatus.categories[1], value: taskInProgress, color: '#008FFB' },
                { label: d.tasksStatus.categories[2], value: taskClosed, color: '#00E396' },
                { label: ml.overdue, value: n(stats.task?.overdueCount), color: '#FF4560' }
              ]}
            />
          </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <VerticalBarCard
                title={d.statisticsCounts.confinedSpacesCount}
              total={n(stats.confinedSpace?.totalPermits)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-gas-station-line'
              color='#8C57FF'
              bars={[
                { label: ml.active, value: n(stats.confinedSpace?.activePermits), color: '#FEB019' },
                { label: ml.approved, value: n(stats.confinedSpace?.approvedPermits), color: '#008FFB' },
                { label: ml.closed, value: n(stats.confinedSpace?.completedPermits), color: '#00E396' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={d.trainingCoursesStatus.title}
              total={trainingTotal}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-book-open-line'
              color='#00E396'
              bars={[
                { label: ml.active, value: trainingActive, color: '#FEB019' },
                { label: ml.expired, value: trainingExpired, color: '#FF4560' },
                { label: ml.certificates, value: n(stats.training?.totalCertificates), color: '#00E396' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.equipment}
              total={n(stats.equipment?.totalEquipments)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-tools-line'
              color='#00B8A9'
              bars={[
                { label: ml.ready, value: n(stats.equipment?.readyCount), color: '#00E396' },
                { label: ml.maintenance, value: n(stats.equipment?.needsMaintenanceCount), color: '#FEB019' },
                { label: ml.outOfService, value: n(stats.equipment?.damagedCount) + n(stats.equipment?.expiredCount), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.environmental}
              total={n(stats.environmental?.totalCases)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-leaf-line'
              color='#00E396'
              bars={[
                { label: ml.active, value: n(stats.environmental?.openCases), color: '#FEB019' },
                { label: ml.closed, value: n(stats.environmental?.completedCases), color: '#00E396' },
                { label: ml.overdue, value: n(stats.environmental?.overdueRequirements), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.firstAid}
              total={n(stats.firstAid?.totalBoxes)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-medicine-bottle-line'
              color='#FF6B6B'
              bars={[
                { label: ml.active, value: n(stats.firstAid?.activeBoxes), color: '#00E396' },
                { label: ml.lowStock, value: n(stats.firstAid?.lowStockItems), color: '#FEB019' },
                { label: ml.expiredItems, value: n(stats.firstAid?.expiredItems), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <VerticalBarCard
              title={ml.observations}
              total={n(stats.observation?.totalObservations)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-eye-line'
              color='#775DD0'
              bars={[
                { label: ml.newLabel, value: n(stats.observation?.newCount), color: '#FEB019' },
                { label: ml.closed, value: n(stats.observation?.completedCount) + n(stats.observation?.closedCount), color: '#00E396' },
                { label: ml.unsafe, value: n(stats.observation?.hazardCount) + n(stats.observation?.incidentCount) + n(stats.observation?.complaintCount), color: '#FF4560' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <VerticalBarCard
              title={ml.evacuation}
              total={n(stats.evacuation?.totalEvacuations)}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-run-line'
              color='#FEB019'
              bars={[
                { label: ml.closed, value: n(stats.evacuation?.completed), color: '#00E396' },
                { label: ml.planned, value: n(stats.evacuation?.planned), color: '#FEB019' },
                { label: ml.drills, value: n(stats.evacuation?.drills), color: '#008FFB' }
              ]}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <VerticalBarCard
              title={d.safetyOverviewCounts.safetyEmployeesCount}
              total={safetyEmployeesTotal + employeesTotal}
              totalLabel={d.total?.name ?? 'Total'}
              icon='ri-team-line'
              color='#008FFB'
              bars={[
                { label: d.safetyOverviewCounts.totalSafetyRoleEmployees, value: safetyEmployeesTotal, color: '#008FFB' },
                { label: d.safetyOverviewCounts.linkedSafetyRoleEmployees, value: employeesTotal, color: '#00E396' }
              ]}
            />
          </Grid>
        </Grid>
      </DashboardPrintButton>
    </DictionaryProvider>
    </RouteGuard>
  )
}

export default Dashboard
