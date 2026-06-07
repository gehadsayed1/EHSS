'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo, CompanyGovernanceStatistics } from '@/server/queries/companyQueries'
import CompanyHeader from './CompanyHeader'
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
}

const MODULE_GROUPS = [
  {
    titleKey: 'safetyIntelligence',
    icon: 'ri-shield-flash-line',
    color: '#FF4560',
    modules: ['risk', 'incident', 'observation']
  },
  {
    titleKey: 'operationalSafety',
    icon: 'ri-building-line',
    color: '#FEB019',
    modules: ['confinedSpace', 'evacuation', 'inspection']
  },
  {
    titleKey: 'assetWorkforce',
    icon: 'ri-tools-line',
    color: '#00B8A9',
    modules: ['equipment', 'environmental', 'firstAid']
  },
  {
    titleKey: 'humanCapability',
    icon: 'ri-government-line',
    color: '#008FFB',
    modules: ['training', 'task']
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
  modules: ['licenses', 'contracts', 'employees', 'safetyRoles', 'externalEntities', 'safetyPolicies', 'departments', 'sites']
}

const ExecutiveDashboardView = ({ stats, company, governance, lang }: Props) => {
  const dictionary = useDictionary()
  const ed = dictionary['executiveDashboard']
  const sections = ed?.sections ?? {}
  const isRtl = lang === 'ar'
  const s = stats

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

  const renderModuleGroup = (group: typeof MODULE_GROUPS[number], dataMap: Record<string, unknown | null>) => {
    const sec = sections[group.titleKey] ?? { title: group.titleKey, subtitle: '' }
    const availableModules = group.modules.filter(m => dataMap[m] != null)

    if (availableModules.length === 0) return null

    return (
      <Box key={group.titleKey}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              flexShrink: 0,
              background: `linear-gradient(135deg, ${group.color}, ${group.color}BB)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 5px 14px ${group.color}30`
            }}
          >
            <i className={group.icon} style={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant='h6' fontWeight={800} color={group.color}>
              {sec.title}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {sec.subtitle}
            </Typography>
          </Box>
          <Divider sx={{ flex: 1, borderColor: `${group.color}18` }} />
        </Box>
        <Grid container spacing={2.5}>
          {availableModules.map(modKey => {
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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, pb: 6 }}>
      <CompanyHeader company={company} lang={lang} />
      <HealthScoreBanner stats={stats} />
      <GlobalKpiStrip stats={stats} />

      <Divider />

      {governance && renderModuleGroup(GOVERNANCE_GROUP, governanceDataMap)}

      <Divider />

      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              flexShrink: 0,
              background: 'linear-gradient(135deg, #008FFB, #4DB8FF)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 5px 14px #008FFB30'
            }}
          >
            <i className='ri-task-line' style={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant='h6' fontWeight={800} color='#008FFB'>
              {sections['humanCapability']?.title ?? 'My Tasks'}
            </Typography>
          </Box>
          <Divider sx={{ flex: 1, borderColor: '#008FFB18' }} />
        </Box>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <MyTasksWidget lang={lang} />
          </Grid>
        </Grid>
      </Box>

      <Divider />

      {MODULE_GROUPS.map(group => renderModuleGroup(group, moduleDataMap))}

      <Divider />

      <Box sx={{ textAlign: 'center', py: 1 }}>
        <Typography variant='caption' color='text.disabled'>
          {ed?.footerText?.replace?.('{date}', isRtl
            ? new Date().toLocaleDateString('ar-SA')
            : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
          ) ?? `Executive Dashboard generated • ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`}
        </Typography>
      </Box>
    </Box>
  )
}

export default ExecutiveDashboardView
