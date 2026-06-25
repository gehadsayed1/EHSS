'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

import { useSession } from 'next-auth/react'

import { useDictionary } from '@/contexts/DictionaryContext'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo, CompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { TaskSummaryCard } from '@/components/dashboard/TaskSummaryCard'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import DashboardExcelButton from '@/components/dashboard/DashboardExcelButton'
import { buildExecutiveExcelSheets } from './executiveExcelData'
import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import CompanyBanner from '@/components/dashboard/CompanyBanner'
import HealthScoreBanner from './HealthScoreBanner'
import GlobalKpiStrip from './GlobalKpiStrip'
import ExecutiveModuleSection from './ExecutiveModuleSection'
import MyTasksWidget from './MyTasksWidget'
import { MODULE_CONFIGS } from './data/moduleConfig'

interface Props {
  stats: AllDashboardStatistics
  company: CompanyInfo | null
  governance: CompanyGovernanceStatistics | null
  lang: string
  myTasks: TaskListItemDTO[]
  taskSummary: UnifiedTaskSummary | null
  latestPolicy?: SafetyPolicy | null
}

const MODULE_GROUPS = [
  {
    titleKey: 'safetyIntelligence',
    icon: 'ri-shield-flash-line',
    color: '#FF4560',
    modules: ['risk', 'incident']
  },
  {
    titleKey: 'operationalSafety',
    icon: 'ri-building-line',
    color: '#FEB019',
    modules: ['confinedSpace', 'evacuation', 'inspection', 'observation', 'audit', 'task', 'environmental']
  },
  {
    titleKey: 'assetWorkforce',
    icon: 'ri-tools-line',
    color: '#00B8A9',
    modules: ['equipment', 'firstAid']
  },
  {
    titleKey: 'humanCapability',
    icon: 'ri-government-line',
    color: '#008FFB',
    modules: ['training']
  },
  {
    titleKey: 'knowledgeReports',
    icon: 'ri-file-text-line',
    color: '#775DD0',
    modules: ['documentLibrary', 'reports']
  }
]

const GOVERNANCE_GROUP = {
  titleKey: 'corporateGovernance',
  icon: 'ri-government-line',
  color: '#1E88E5',
  modules: [
    'licenses',
    'contracts',
    'employees',
    'safetyRoles',
    'externalEntities',
    'safetyPolicies',
    'departments',
    'sites'
  ]
}

// ── Section header strip ──────────────────────────────────────────────────────
const SectionStrip = ({
  icon,
  color,
  title,
  subtitle
}: {
  icon: string
  color: string
  title: string
  subtitle: string
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, mb: 2.5 }}>
    <Box
      sx={{
        width: 42,
        height: 42,
        borderRadius: '12px',
        flexShrink: 0,
        background: `linear-gradient(135deg, ${color}, ${color}BB)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 6px 22px ${color}38, 0 3px 8px ${color}22, inset 0 -3px 6px rgba(0,0,0,0.15)`
      }}
    >
      <i className={icon} style={{ fontSize: 21, color: '#fff', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))' }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='h6' fontWeight={800} color={color} lineHeight={1.2}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary' lineHeight={1.3}>
        {subtitle}
      </Typography>
    </Box>
    <Divider sx={{ flex: 1, ml: 1, borderColor: `${color}20` }} />
  </Box>
)

const ExecutiveDashboardView = ({ stats, company, governance, lang, myTasks, taskSummary, latestPolicy }: Props) => {
  const dictionary = useDictionary()
  const ed = dictionary['executiveDashboard']
  const sections = ed?.sections ?? {}
  const isRtl = lang === 'ar'
  const s = stats
  const { data: session } = useSession()

  const moduleDataMap: Record<string, unknown | null> = {
    risk: s.risk,
    incident: s.incident,
    task: s.task,
    observation: s.observation,
    training: s.training,
    equipment: s.equipment,
    confinedSpace: s.confinedSpace,
    environmental: s.environmental,
    firstAid: s.firstAid,
    evacuation: s.evacuation,
    inspection: s.inspection,
    audit: s.audit,
    reports: s.reports,
    documentLibrary: s.documentLibrary
  }

  const governanceDataMap: Record<string, unknown | null> = {
    licenses: governance?.licenses ?? null,
    contracts: governance?.contracts ?? null,
    employees: governance?.employees ?? null,
    safetyRoles: governance?.safetyRoles ?? null,
    externalEntities: governance?.externalEntities ?? null,
    safetyPolicies: governance?.safetyPolicies ?? null,
    departments: governance?.departments ?? null,
    sites: governance?.sites ?? null
  }

  const renderGroup = (
    group: { titleKey: string; icon: string; color: string; modules: string[] },
    dataMap: Record<string, unknown | null>
  ) => {
    const sec = (sections as Record<string, { title?: string; subtitle?: string }>)[group.titleKey] ?? {}
    const available = group.modules.filter(m => dataMap[m] != null)

    if (available.length === 0) return null

    return (
      <Box key={group.titleKey}>
        <SectionStrip
          icon={group.icon}
          color={group.color}
          title={sec.title ?? group.titleKey}
          subtitle={sec.subtitle ?? ''}
        />
        <Grid container spacing={2.5}>
          {available.map(modKey => {
            const config = MODULE_CONFIGS.find(m => m.key === modKey)

            if (!config) return null

            return (
              <Grid key={modKey} size={{ xs: 12, sm: 6, lg: 6, xl: 4 }}>
                <ExecutiveModuleSection
                  config={config}
                  data={dataMap[modKey] as Record<string, unknown> | null}
                  lang={lang}
                />
              </Grid>
            )
          })}
        </Grid>
      </Box>
    )
  }

  const dateStr = isRtl
    ? new Date().toLocaleDateString('ar-SA')
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const companyLogoUrl = company?.logoUrl
    ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${company.logoUrl}`
    : company?.logo || null

  const { base64: logoBase64, isLoading: logoLoading } = useBase64Img(companyLogoUrl ?? undefined)

  const companyName = lang === 'ar'
    ? company?.nameAr || company?.name || ''
    : company?.name || company?.nameAr || ''

  const userName = lang === 'ar'
    ? session?.user?.fullNameAr || session?.user?.fullName
    : session?.user?.fullName || session?.user?.fullNameAr

  const excelSheets = buildExecutiveExcelSheets(s, company, governance, myTasks, taskSummary)

  return (
    <RouteGuard
      permission='Dashboard.View'
      requiredRoles={['Admin', 'CEO', 'SafetyManager']}
      redirectTo='/dashboards/business'
    >
      <DashboardPrintButton>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, pb: 6 }}>
          <Box className='no-print' sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <DashboardExcelButton
              sheets={excelSheets}
              filename={`executive-dashboard-${lang}`}
              logoBase64={logoBase64}
              loading={logoLoading}
              primaryColor='#8C57FF'
              userInfo={{ userName, employeeId: session?.user?.employeeId ?? undefined }}
              locale={lang}
              companyName={companyName}
            />
          </Box>
          {/* ── Company banner ── */}
          <CompanyBanner company={company} lang={lang} latestPolicy={latestPolicy} />

          {/* ── Unified Tasks Summary ── */}
          {taskSummary && (
            <Grid container>
              <Grid size={{ xs: 12 }}>
                <TaskSummaryCard summary={taskSummary} lang={lang} locale={lang as 'ar' | 'en'} />
              </Grid>
            </Grid>
          )}

          {/* ── Health score ── */}
          <HealthScoreBanner stats={stats} lang={lang} />

          {/* ── Global KPI strip ── */}
          <GlobalKpiStrip stats={stats} lang={lang} />

          <Divider />

          {/* ── My Tasks ── */}
          <Box>
            <SectionStrip
              icon='ri-task-line'
              color='#008FFB'
              title={(sections as Record<string, { title?: string }>)['humanCapability']?.title ?? 'My Tasks'}
              subtitle=''
            />
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 12 }}>
                <MyTasksWidget lang={lang} tasks={myTasks} />
              </Grid>
            </Grid>
          </Box>

          <Divider />

          {/* ── Corporate Governance (optional) ── */}
          {governance && renderGroup(GOVERNANCE_GROUP, governanceDataMap)}
          {governance && <Divider />}

          {/* ── Operational module groups ── */}
          {MODULE_GROUPS.map(group => renderGroup(group, moduleDataMap))}

          <Divider />

          {/* ── Footer ── */}
          <Box sx={{ textAlign: 'center', py: 1 }}>
            <Typography
              variant='caption'
              color='text.disabled'
              sx={{ fontWeight: isRtl ? 600 : 400, fontSize: isRtl ? '0.78rem' : undefined }}
            >
              {ed?.footerText?.replace?.('{date}', dateStr) ?? `Executive Dashboard generated • ${dateStr}`}
            </Typography>
          </Box>
        </Box>
      </DashboardPrintButton>
    </RouteGuard>
  )
}

export default ExecutiveDashboardView
