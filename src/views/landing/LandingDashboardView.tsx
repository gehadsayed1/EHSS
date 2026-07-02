'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'
import Avatar from '@mui/material/Avatar'
import { useTheme } from '@mui/material/styles'

import { useSession } from 'next-auth/react'

import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'


import { TaskSummaryCard } from '@/components/dashboard/TaskSummaryCard'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import DashboardExcelButton from '@/components/dashboard/DashboardExcelButton'
import { buildLandingExcelSheets } from './landingExcelData'
import { useDictionary } from '@/contexts/DictionaryContext'
import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import CompanyInfoModal from '@/components/ssmsComponents/CompanyInfoModal'
import HealthScoreBanner from '@/views/executive/HealthScoreBanner'

interface Props {
  stats: AllDashboardStatistics
  company: CompanyInfo | null
  lang: string
  taskSummary: UnifiedTaskSummary | null
  latestPolicy?: SafetyPolicy | null
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)
const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : 0)

const formatPercent = (value: number | null | undefined) => {
  const num = n(value)

  
return num % 1 === 0 ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '')
}

const STATUS_KEYS = ['healthy', 'warning', 'critical'] as const

type StatusKey = (typeof STATUS_KEYS)[number]

const STATUS_COLORS: Record<StatusKey, string> = {
  healthy: '#00E396',
  warning: '#FEB019',
  critical: '#FF4560'
}

const PBar = ({ label, value, total, color }: { label: string; value: number; total: number; color: string }) => {
  const p = pct(value, total)

  
return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
        <Typography variant='caption' color='text.secondary'>
          {label}
        </Typography>
        <Typography variant='caption' fontWeight={700} color={color}>
          {value}{' '}
          <Typography component='span' variant='caption' color='text.disabled'>
            ({p.toFixed(2)}%)
          </Typography>
        </Typography>
      </Box>
      <LinearProgress
        variant='determinate'
        value={p}
        sx={{
          height: 6,
          borderRadius: 3,
          bgcolor: 'action.hover',
          '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
        }}
      />
    </Box>
  )
}

const StatRow = ({ label, value, color }: { label: string; value: number | string; color?: string }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      py: 0.5,
      borderBottom: '1px solid',
      borderColor: 'divider'
    }}
  >
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography variant='caption' fontWeight={700} color={color ?? 'text.primary'}>
      {typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}
    </Typography>
  </Box>
)

const HeroKpi = ({
  label,
  value,
  icon,
  color,
  gradient,
  sub
}: {
  label: string
  value: number | string
  icon: string
  color: string
  gradient: string
  sub?: string
}) => (
  <Card
    elevation={0}
    sx={{
      border: '1px solid',
      borderColor: 'divider',
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.15s',
      '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
    }}
  >
    <Box sx={{ height: 3, background: gradient }} />
    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            borderRadius: '12px',
            background: gradient,
            boxShadow: `0 6px 16px ${color}35`,
            flexShrink: 0
          }}
        >
          <i className={icon} style={{ fontSize: 22, color: '#fff' }} />
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 900, lineHeight: 1.2, fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.4rem' }, overflowWrap: 'break-word', wordBreak: 'break-word' }}>
            {typeof value === 'number' ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}
          </Typography>
          <Typography variant='caption' color='text.secondary' fontWeight={500} sx={{ display: 'block', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
            {label}
          </Typography>
          {sub && (
            <Typography variant='caption' fontWeight={700} sx={{ display: 'block', color, overflowWrap: 'break-word', wordBreak: 'break-word' }}>
              {sub}
            </Typography>
          )}
        </Box>
      </Box>
    </CardContent>
    <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
      <i className={icon} style={{ fontSize: 72, color }} />
    </Box>
  </Card>
)

const SectionHeader = ({
  icon,
  title,
  subtitle,
  color
}: {
  icon: string
  title: string
  subtitle: string
  color: string
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
    <Box
      sx={{
        width: 46,
        height: 46,
        borderRadius: 2,
        flexShrink: 0,
        background: `linear-gradient(135deg, ${color}, ${color}BB)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 6px 18px ${color}35`
      }}
    >
      <i className={icon} style={{ fontSize: 22, color: '#fff' }} />
    </Box>
    <Box sx={{ flex: 1 }}>
      <Typography variant='h5' fontWeight={800} color={color}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
    <Divider sx={{ flex: 1, borderColor: `${color}20` }} />
  </Box>
)

interface ModuleCardProps {
  title: string
  subtitle: string
  icon: string
  color: string
  gradient: string
  href: string
  status: StatusKey
  statusLabel: string
  openDashboardLabel: string
  mainValue: number | string
  mainLabel: string
  kpis: { label: string; value: number | string; color?: string }[]
  bars?: { label: string; value: number; total: number; color: string }[]
}

const ModuleCard = ({
  title,
  subtitle,
  icon,
  color,
  gradient,
  href,
  status,
  statusLabel,
  openDashboardLabel,
  mainValue,
  mainLabel,
  kpis,
  bars
}: ModuleCardProps) => {
  const stColor = STATUS_COLORS[status]

  
return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${color}1A` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', top: -8, right: -8, opacity: 0.05, pointerEvents: 'none' }}>
        <i className={icon} style={{ fontSize: 110, color }} />
      </Box>
      <Box
        sx={{
          position: 'absolute',
          bottom: -24,
          left: -24,
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: `${color}0C`,
          pointerEvents: 'none'
        }}
      />
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 50,
              height: 50,
              borderRadius: '14px',
              background: gradient,
              boxShadow: `0 8px 20px ${color}35`,
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2} noWrap>
              {title}
            </Typography>
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }} noWrap>
              {subtitle}
            </Typography>
          </Box>
          <Chip
            label={statusLabel}
            size='small'
            sx={{
              bgcolor: `${stColor}18`,
              color: stColor,
              fontWeight: 700,
              fontSize: '0.68rem',
              height: 22,
              flexShrink: 0
            }}
          />
        </Box>
        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${color}0D, ${color}05)`,
            border: '1px solid',
            borderColor: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography sx={{ fontWeight: 900, color, lineHeight: 1, fontSize: { xs: '1.4rem', sm: '1.7rem' }, flexShrink: 0 }}>
            {typeof mainValue === 'number'
              ? mainValue.toLocaleString(undefined, { maximumFractionDigits: 2 })
              : mainValue}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500} sx={{ overflowWrap: 'break-word', wordBreak: 'break-word' }}>
            {mainLabel}
          </Typography>
        </Box>
        <Box sx={{ mb: bars && bars.length > 0 ? 2 : 2.5 }}>
          {kpis.map(k => (
            <StatRow key={k.label} label={k.label} value={k.value} color={k.color} />
          ))}
        </Box>
        {bars && bars.length > 0 && (
          <Box sx={{ mb: 2.5, pt: 1 }}>
            {bars.map((b, i) => (
              <PBar key={`${b.label}-${i}`} label={b.label} value={b.value} total={b.total} color={b.color} />
            ))}
          </Box>
        )}
        <Button
          fullWidth
          variant='outlined'
          size='small'
          component='a'
          href={href}
          endIcon={<i className='ri-arrow-right-line' style={{ fontSize: 13 }} />}
          sx={{
            borderColor: `${color}35`,
            color,
            fontWeight: 700,
            borderRadius: 2,
            fontSize: '0.78rem',
            '&:hover': { borderColor: color, bgcolor: `${color}08` }
          }}
        >
          {openDashboardLabel}
        </Button>
      </CardContent>
    </Card>
  )
}

const LandingDashboardView = ({ stats, company, lang, taskSummary, latestPolicy }: Props) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const dictionary = useDictionary()
  const tl = (dictionary as any)?.landing ?? {}
  const th = tl?.hero ?? {}
  const ta = tl?.alert ?? {}
  const tk = tl?.kpi ?? {}
  const ts = tl?.sections ?? {}
  const tst = tl?.status ?? {}
  const tm = tl?.modules ?? {}
  const openDashboardLabel: string = tl?.openDashboard ?? 'Open Dashboard'
  const [openCompanyModal, setOpenCompanyModal] = useState(false)
  const { data: session } = useSession()

  const companyName = lang === 'ar'
    ? company?.nameAr || company?.name || ''
    : company?.name || company?.nameAr || ''

  const policyHref = latestPolicy?.id
    ? `/${lang}/master-data-compliance-management/safety-policy/${latestPolicy.id}`
    : `/${lang}/master-data-compliance-management/safety-policy`

  const getStatusLabel = (key: StatusKey): string => tst[key] ?? key

  const s = stats

  const riskStatus: StatusKey =
    n(s.risk?.highRisks) + n(s.risk?.veryHighRisks) > 5 ? 'critical' : n(s.risk?.openRisks) > 10 ? 'warning' : 'healthy'

  const incidentStatus: StatusKey =
    n(s.incident?.overdueTasks) > 5 ? 'critical' : n(s.incident?.openIncidents) > 10 ? 'warning' : 'healthy'

  const taskStatus: StatusKey =
    n(s.task?.overdueCount) > 10 ? 'critical' : n(s.task?.overdueCount) > 3 ? 'warning' : 'healthy'

  const firstAidStatus: StatusKey =
    n(s.firstAid?.expiredItems) > 0 ? 'critical' : n(s.firstAid?.lowStockItems) > 0 ? 'warning' : 'healthy'

  const overdueTotal = n(s.task?.overdueCount) + n(s.incident?.overdueTasks)
  const highRisks = n(s.risk?.highRisks) + n(s.risk?.veryHighRisks)
  const openAuditFindings = n(s.audit?.openFindings)
  const overdueAuditFindings = n(s.audit?.overdueFindings)
  const unsafeObservations = n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount)
  const overdueEnvReqs = n(s.environmental?.overdueRequirements)
  const damagedEquipment = n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount)
  const openInspFindings = n(s.inspection?.openFindings)

  const hasAlerts =
    overdueTotal > 0 || n(s.firstAid?.expiredItems) > 0 || highRisks > 0 || n(s.incident?.openIncidents) > 0 ||
    openAuditFindings > 0 || overdueAuditFindings > 0 || unsafeObservations > 0 || overdueEnvReqs > 0 ||
    damagedEquipment > 0 || openInspFindings > 0

  const { base64: logoBase64, isLoading: logoLoading } = useBase64Img()

  const userName = lang === 'ar'
    ? session?.user?.fullNameAr || session?.user?.fullName
    : session?.user?.fullName || session?.user?.fullNameAr

  const excelSheets = buildLandingExcelSheets(s, taskSummary, company as Record<string, unknown> | null)

  return (
    <RouteGuard permission='Dashboard.View' requiredRoles={['Admin', 'CEO', 'SafetyManager']} redirectTo='/dashboards/business'>
    <DashboardPrintButton>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, pb: 6 }}>
      <Box className='no-print' sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <DashboardExcelButton
          sheets={excelSheets}
          filename={`landing-dashboard-${lang}`}
          logoBase64={logoBase64}
          loading={logoLoading}
          primaryColor='#00BFA6'
          userInfo={{ userName, employeeId: session?.user?.employeeId ?? undefined }}
          locale={lang}
          companyName={companyName}
        />
      </Box>
      {/* ── Hero Banner ── */}
      <Box
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          background:
            'linear-gradient(135deg, var(--mui-palette-primary-main) 0%, var(--mui-palette-primary-dark) 100%)'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: -40,
            right: -40,
            width: 200,
            height: 200,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.06)',
            pointerEvents: 'none'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -50,
            right: 100,
            width: 150,
            height: 150,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.04)',
            pointerEvents: 'none'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: 15,
            right: 220,
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.05)',
            pointerEvents: 'none'
          }}
        />
        <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.07, pointerEvents: 'none' }}>
          <i className='ri-building-2-line' style={{ fontSize: 180, color: '#fff' }} />
        </Box>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)'
            }}
          >
            <i className='ri-shield-flash-line' style={{ fontSize: 32, color: '#fff' }} />
          </Avatar>
          <Box>
            <Typography
              variant='overline'
              sx={{ color: 'rgba(255,255,255,0.65)', letterSpacing: 3, fontSize: '0.7rem' }}
              suppressHydrationWarning
            >
              {th.overline ?? 'Enterprise Safety Platform'}
            </Typography>
            <Typography variant='h3' fontWeight={800} sx={{ color: '#fff', lineHeight: 1.2 }} suppressHydrationWarning>
              {th.title ?? 'Enterprise Intelligence Center'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }} suppressHydrationWarning>
              {th.subtitle ?? 'Unified executive overview across all safety, risk, compliance, and operations domains'}
            </Typography>
          </Box>
          <Box className='no-print' sx={{ display: 'flex', gap: 1.5, flexShrink: 0, ml: 'auto' }}>
            <Button
              variant='contained'
              size='small'
              onClick={() => setOpenCompanyModal(true)}
              startIcon={<i className='ri-building-4-line' />}
              sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}
            >
              {(dictionary as any)?.module_1?.companyInfo?.companyInformation ?? 'Company Info'}
            </Button>
            <Button
              variant='contained'
              size='small'
              component='a'
              href={policyHref}
              startIcon={<i className='ri-shield-check-line' />}
              disabled={!latestPolicy?.id}
              sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.25)' } }}
            >
              {(dictionary as any)?.module_1?.safetyPolicy?.title ?? 'Safety Policy'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ══ Safety Intelligence Center ══ */}
      <SectionHeader
        icon='ri-shield-flash-line'
        title={ts.safetyIntelligence?.title ?? 'Safety Intelligence Center'}
        subtitle={ts.safetyIntelligence?.subtitle ?? 'Core risk and incident management'}
        color='#FF4560'
      />

      {/* ── Alert Banner ── */}
      {hasAlerts && (
        <Card
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            width: '100%',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.15s, box-shadow 0.15s',
            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px #1E88E520' }
          }}
        >
          <Box sx={{ height: 4, background: 'linear-gradient(135deg,#1E88E5,#1E88E5BB)' }} />
          <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  flexShrink: 0,
                  background: '#1E88E516',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.06)'
                }}
              >
                <i className='ri-alarm-warning-line' style={{ fontSize: 18, color: '#1E88E5' }} />
              </Box>
              <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.88rem', lineHeight: 1.2 }}>
                {ta.actionRequired ?? 'Action Required'}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'stretch',
                justifyContent: 'space-between',
                flexWrap: 'nowrap',
                overflow: 'visible',
                gap: 0.5,
              }}
            >
              {(() => {
                const isAr = lang === 'ar'

                const actionItems = [
                  { show: overdueTotal > 0, count: overdueTotal, raw: ta.overdueTasks ?? '{count} Overdue Tasks', icon: 'ri-alarm-warning-line', color: '#E53935' },
                  { show: n(s.firstAid?.expiredItems) > 0, count: n(s.firstAid?.expiredItems), raw: ta.expiredFirstAidItems ?? '{count} Expired First Aid Items', icon: 'ri-first-aid-kit-line', color: '#FB8C00' },
                  { show: highRisks > 0, count: highRisks, raw: ta.highVeryHighRisks ?? '{count} High/Very High Risks', icon: 'ri-shield-line', color: '#8E24AA' },
                  { show: n(s.incident?.openIncidents) > 0, count: n(s.incident?.openIncidents), raw: ta.openIncidents ?? '{count} Open Incidents', icon: 'ri-fire-line', color: '#F4511E' },
                  { show: n(s.incident?.underInvestigation) > 0, count: n(s.incident?.underInvestigation), raw: ta.underInvestigation ?? '{count} Under Investigation', icon: 'ri-search-eye-line', color: '#775DD0' },
                  { show: n(s.firstAid?.activeAlerts) > 0, count: n(s.firstAid?.activeAlerts), raw: ta.firstAidAlerts ?? '{count} First Aid Alerts', icon: 'ri-heart-pulse-line', color: '#D81B60' },
                  { show: openAuditFindings > 0, count: openAuditFindings, raw: ta.openAuditFindings ?? '{count} Open Audit Findings', icon: 'ri-folder-check-line', color: '#00897B' },
                  { show: overdueAuditFindings > 0, count: overdueAuditFindings, raw: ta.overdueAuditFindings ?? '{count} Overdue Audit Findings', icon: 'ri-time-line', color: '#D84315' },
                  { show: unsafeObservations > 0, count: unsafeObservations, raw: ta.unsafeObservations ?? '{count} Unsafe Observations', icon: 'ri-eye-line', color: '#E65100' },
                  { show: overdueEnvReqs > 0, count: overdueEnvReqs, raw: ta.overdueRequirements ?? '{count} Overdue Environmental Requirements', icon: 'ri-leaf-line', color: '#43A047' },
                  { show: damagedEquipment > 0, count: damagedEquipment, raw: ta.damagedEquipment ?? '{count} Damaged Equipment Items', icon: 'ri-tools-line', color: '#546E7A' },
                  { show: openInspFindings > 0, count: openInspFindings, raw: ta.openInspectionFindings ?? '{count} Open Inspection Findings', icon: 'ri-search-eye-line', color: '#1E88E5' },
                ]

                const renderCard = (item: (typeof actionItems)[number]) => {
                  if (!item.show) return null
                  const labelOnly = item.raw.replace(/^\{count\}\s*/, '').replace(/\s*\{count\}$/, '')

                  
return (
                    <Box
                      key={item.raw}
                      title={`${item.count} ${labelOnly}`}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.5,
                        flex: 1,
                        px: 0.5,
                        py: 0.75,
                        borderRadius: '10px',
                        bgcolor: `${item.color}0C`,
                        border: `1px solid ${item.color}18`,
                        minWidth: 0,
                        transition: 'transform 0.15s',
                        '&:hover': { transform: 'translateY(-2px)' },
                      }}
                    >
                      <Box
                        sx={{
                          width: 30,
                          height: 30,
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: `${item.color}18`,
                          flexShrink: 0,
                        }}
                      >
                        <i className={item.icon} style={{ fontSize: isAr ? 17 : 15, color: item.color }} />
                      </Box>
                      <Typography sx={{ fontWeight: 950, fontSize: isAr ? '1.15rem' : '1rem', lineHeight: 1.1, color: item.color }}>
                        {item.count}
                      </Typography>
                      <Typography
                        variant='caption'
                        sx={{
                          fontWeight: 700,
                          color: 'text.secondary',
                          fontSize: isAr ? '0.78rem' : '0.68rem',
                          textAlign: 'center',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          wordBreak: 'break-word',
                        }}
                      >
                        {labelOnly}
                      </Typography>
                    </Box>
                  )
                }

                const showOpenIncidents = actionItems[3].show
                const showUnderInvestigation = actionItems[4].show

                return (
                  <>
                    {actionItems.slice(0, 3).map(renderCard)}
                    {(showOpenIncidents || showUnderInvestigation) && (
                      <Box
                        sx={{
                          display: 'flex',
                          gap: 0.5,
                          flex: 1,
                          position: 'relative',
                          p: 0.5,
                          borderRadius: '10px',
                          border: '1px solid',
                          borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)',
                          borderLeft: '3px solid #775DD0',
                          bgcolor: isDark ? 'rgba(119,93,208,0.05)' : 'rgba(119,93,208,0.03)',
                          minWidth: 0,
                        }}
                      >
                        {showOpenIncidents && renderCard(actionItems[3])}
                        {showOpenIncidents && showUnderInvestigation && (
                          <Box sx={{ width: '1px', height: 28, bgcolor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)', flexShrink: 0, alignSelf: 'center' }} />
                        )}
                        {showUnderInvestigation && renderCard(actionItems[4])}
                      </Box>
                    )}
                    {actionItems.slice(5).map(renderCard)}
                  </>
                )
              })()}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* ── Unified Tasks Summary ── */}
      {taskSummary && (
        <Grid container>
          <Grid size={{ xs: 12 }}>
            <TaskSummaryCard summary={taskSummary} lang={lang} locale={lang as 'ar' | 'en'} />
          </Grid>
        </Grid>
      )}

      {/* ── KPI Cards (from Executive Dashboard) ── */}
      {stats && (
        <Grid container>
          <Grid size={{ xs: 12 }}>
            <HealthScoreBanner stats={stats} lang={lang} hideAlerts />
          </Grid>
        </Grid>
      )}

      {/* ── Global KPI Strip ── */}
      <Grid container spacing={3}>
        {[
          {
            label: tk.totalRisks ?? 'Total Risks',
            value: n(s.risk?.totalRisks),
            sub: (tk.open ?? '{count} open').replace('{count}', String(n(s.risk?.openRisks))),
            icon: 'ri-shield-line',
            color: '#FF4560',
            gradient: 'linear-gradient(135deg,#FF4560,#FF7B8A)'
          },
          {
            label: tk.totalIncidents ?? 'Total Incidents',
            value: n(s.incident?.totalIncidents),
            sub: (tk.open ?? '{count} open').replace('{count}', String(n(s.incident?.openIncidents))),
            icon: 'ri-first-aid-kit-line',
            color: '#FEB019',
            gradient: 'linear-gradient(135deg,#FEB019,#FFD166)'
          },
          {
            label: tk.totalTasks ?? 'Total Tasks',
            value: n(s.task?.totalTasks),
            sub: (tk.overdue ?? '{count} overdue').replace('{count}', String(n(s.task?.overdueCount))),
            icon: 'ri-task-line',
            color: '#008FFB',
            gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)'
          },
          {
            label: tk.observations ?? 'Observations',
            value: n(s.observation?.totalObservations),
            sub: (tk.open ?? '{count} open').replace('{count}', String(n(s.observation?.newCount) + n(s.observation?.inProgressCount))),
            icon: 'ri-eye-line',
            color: '#775DD0',
            gradient: 'linear-gradient(135deg,#775DD0,#A78BFA)'
          },
          {
            label: tk.trainingPrograms ?? 'Training Programs',
            value: n(s.training?.totalPrograms),
            sub: (tk.active ?? '{count} active').replace('{count}', String(n(s.training?.activePrograms))),
            icon: 'ri-book-open-line',
            color: '#00E396',
            gradient: 'linear-gradient(135deg,#00E396,#34D399)'
          },
          {
            label: tk.documents ?? 'Documents',
            value: n(s.documentLibrary?.totalDocuments),
            sub: s.documentLibrary?.totalStorageSizeFormatted ?? '',
            icon: 'ri-file-text-line',
            color: '#00B8A9',
            gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)'
          },
          {
            label: tk.totalAudits ?? 'Total Audits',
            value: n(s.audit?.totalAudits),
            sub: (tk.open ?? '{count} open').replace('{count}', String(n(s.audit?.openAudits))),
            icon: 'ri-folder-check-line',
            color: '#1E88E5',
            gradient: 'linear-gradient(135deg,#1E88E5,#64B5F6)'
          }
        ].map(k => (
          <Grid key={k.label} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <HeroKpi label={k.label} value={k.value} icon={k.icon} color={k.color} gradient={k.gradient} sub={k.sub} />
          </Grid>
        ))}
      </Grid>

      <Divider />

      {/* ══ Operational Safety ══ */}
      <Box>
        <SectionHeader
          icon='ri-building-line'
          title={ts.operationalSafety?.title ?? 'Operational Safety'}
          subtitle={ts.operationalSafety?.subtitle ?? 'Confined space, evacuation & inspections'}
          color='#FEB019'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.riskManagement?.title ?? 'Risk Management'}
              subtitle={tm.riskManagement?.subtitle ?? 'Risks, hazards, controls & JSAs'}
              icon='ri-shield-line'
              color='#FF4560'
              gradient='linear-gradient(135deg,#FF4560,#FF7B8A)'
              href={`/${lang}/risk-management/statistics`}
              status={riskStatus}
              statusLabel={getStatusLabel(riskStatus)}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.risk?.totalRisks)}
              mainLabel={tm.riskManagement?.mainLabel ?? 'Total Risks'}
              kpis={[
                {
                  label: tm.riskManagement?.kpis?.openRisks ?? 'Open Risks',
                  value: n(s.risk?.openRisks),
                  color: '#FF4560'
                },
                {
                  label: tm.riskManagement?.kpis?.inProgress ?? 'In Progress',
                  value: n(s.risk?.inProgressRisks),
                  color: '#FEB019'
                },
                {
                  label: tm.riskManagement?.kpis?.closedRisks ?? 'Closed Risks',
                  value: n(s.risk?.closedRisks),
                  color: '#00E396'
                },
                {
                  label: tm.riskManagement?.kpis?.highRisks ?? 'High Risks',
                  value: n(s.risk?.highRisks),
                  color: '#FF4560'
                },
                {
                  label: tm.riskManagement?.kpis?.veryHighRisks ?? 'Very High Risks',
                  value: n(s.risk?.veryHighRisks),
                  color: '#b91c1c'
                },
                {
                  label: tm.riskManagement?.kpis?.lowMedium ?? 'Low / Medium',
                  value: `${n(s.risk?.lowRisks)} / ${n(s.risk?.mediumRisks)}`
                },
                { label: tm.riskManagement?.kpis?.totalHazards ?? 'Total Hazards', value: n(s.risk?.totalHazards) },
                {
                  label: tm.riskManagement?.kpis?.openClosedHazards ?? 'Open / Closed Hazards',
                  value: `${n(s.risk?.openHazards)} / ${n(s.risk?.closedHazards)}`
                },
                { label: tm.riskManagement?.kpis?.totalControls ?? 'Total Controls', value: n(s.risk?.totalControls) },
                {
                  label: tm.riskManagement?.kpis?.verifiedControls ?? 'Verified Controls',
                  value: n(s.risk?.verifiedControls),
                  color: '#00E396'
                },
                {
                  label: tm.riskManagement?.kpis?.notVerified ?? 'Not Verified',
                  value: n(s.risk?.notVerifiedControls),
                  color: '#FEB019'
                },
                { label: tm.riskManagement?.kpis?.totalJSAs ?? 'Total JSAs', value: n(s.risk?.totalJSAs) },
                {
                  label: tm.riskManagement?.kpis?.approvedJSAs ?? 'Approved JSAs',
                  value: n(s.risk?.approvedJSAs),
                  color: '#00E396'
                },
                {
                  label: tm.riskManagement?.kpis?.draftJSAs ?? 'Draft JSAs',
                  value: n(s.risk?.draftJSAs),
                  color: '#94a3b8'
                }
              ]}
              bars={[
                {
                  label: tm.riskManagement?.bars?.riskClosureRate ?? 'Risk Closure Rate',
                  value: n(s.risk?.closedRisks),
                  total: n(s.risk?.totalRisks) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.riskManagement?.bars?.controlVerification ?? 'Control Verification',
                  value: n(s.risk?.verifiedControls),
                  total: n(s.risk?.totalControls) || 1,
                  color: '#008FFB'
                },
                {
                  label: tm.riskManagement?.bars?.jsaApprovalRate ?? 'JSA Approval Rate',
                  value: n(s.risk?.approvedJSAs),
                  total: n(s.risk?.totalJSAs) || 1,
                  color: '#775DD0'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.incidentManagement?.title ?? 'Incident Management'}
              subtitle={tm.incidentManagement?.subtitle ?? 'Accidents, near misses & investigations'}
              icon='ri-first-aid-kit-line'
              color='#FEB019'
              gradient='linear-gradient(135deg,#FEB019,#FFD166)'
              href={`/${lang}/incidents/dashboard`}
              status={incidentStatus}
              statusLabel={getStatusLabel(incidentStatus)}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.incident?.totalIncidents)}
              mainLabel={tm.incidentManagement?.mainLabel ?? 'Total Incidents'}
              kpis={[
                {
                  label: tm.incidentManagement?.kpis?.openIncidents ?? 'Open Incidents',
                  value: n(s.incident?.openIncidents),
                  color: '#FEB019'
                },
                {
                  label: tm.incidentManagement?.kpis?.underInvestigation ?? 'Under Investigation',
                  value: n(s.incident?.underInvestigation),
                  color: '#775DD0'
                },
                {
                  label: tm.incidentManagement?.kpis?.closedIncidents ?? 'Closed Incidents',
                  value: n(s.incident?.closedIncidents),
                  color: '#00E396'
                },
                {
                  label: tm.incidentManagement?.kpis?.accidents ?? 'Accidents',
                  value: n(s.incident?.accidents),
                  color: '#FF4560'
                },
                {
                  label: tm.incidentManagement?.kpis?.nearMisses ?? 'Near Misses',
                  value: n(s.incident?.nearMisses),
                  color: '#FEB019'
                },
                {
                  label: tm.incidentManagement?.kpis?.investigationsOpen ?? 'Investigations Open',
                  value: n(s.incident?.investigationsOpen),
                  color: '#775DD0'
                },
                {
                  label: tm.incidentManagement?.kpis?.correctiveActionsOpen ?? 'Corrective Actions Open',
                  value: n(s.incident?.correctiveActionsOpen),
                  color: '#FEB019'
                },
                {
                  label: tm.incidentManagement?.kpis?.overdueTasks ?? 'Overdue Tasks',
                  value: n(s.incident?.overdueTasks),
                  color: '#FF4560'
                },
                {
                  label: tm.incidentManagement?.kpis?.avgClosureDays ?? 'Avg Closure Days',
                  value: n(s.incident?.averageClosureDays)
                },
                {
                  label: tm.incidentManagement?.kpis?.investigationRate ?? 'Investigation Rate',
                  value: `${formatPercent(s.incident?.investigationRate)}%`
                }
              ]}
              bars={[
                {
                  label: tm.incidentManagement?.bars?.closureRate ?? 'Closure Rate',
                  value: n(s.incident?.closedIncidents),
                  total: n(s.incident?.totalIncidents) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.incidentManagement?.bars?.investigationRate ?? 'Investigation Rate',
                  value: Math.min(Number(n(s.incident?.investigationRate).toFixed(2)), 100),
                  total: 100,
                  color: '#775DD0'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.safetyObservations?.title ?? 'Safety Observations'}
              subtitle={tm.safetyObservations?.subtitle ?? 'Safe & unsafe observations'}
              icon='ri-eye-line'
              color='#775DD0'
              gradient='linear-gradient(135deg,#775DD0,#A78BFA)'
              href={`/${lang}/observation/dashboard`}
              status={
                n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount) > 5
                  ? 'warning'
                  : 'healthy'
              }
              statusLabel={getStatusLabel(
                n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount) > 5
                  ? 'warning'
                  : 'healthy'
              )}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.observation?.totalObservations)}
              mainLabel={tm.safetyObservations?.mainLabel ?? 'Total Observations'}
              kpis={[
                {
                  label: tm.safetyObservations?.kpis?.openObservations ?? 'Open Observations',
                  value: n(s.observation?.newCount) + n(s.observation?.inProgressCount),
                  color: '#FEB019'
                },
                {
                  label: tm.safetyObservations?.kpis?.closedObservations ?? 'Closed Observations',
                  value: n(s.observation?.completedCount) + n(s.observation?.closedCount),
                  color: '#00E396'
                },
                {
                  label: tm.safetyObservations?.kpis?.safeObservations ?? 'Safe Observations',
                  value: n(s.observation?.suggestionCount) + n(s.observation?.questionCount) + n(s.observation?.generalCount),
                  color: '#00E396'
                },
                {
                  label: tm.safetyObservations?.kpis?.unsafeObservations ?? 'Unsafe Observations',
                  value: n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount),
                  color: '#FF4560'
                }
              ]}
              bars={[
                {
                  label: tm.safetyObservations?.bars?.closureRate ?? 'Closure Rate',
                  value: n(s.observation?.completedCount) + n(s.observation?.closedCount),
                  total: n(s.observation?.totalObservations) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.safetyObservations?.bars?.safeRate ?? 'Safe Rate',
                  value: n(s.observation?.suggestionCount) + n(s.observation?.questionCount) + n(s.observation?.generalCount),
                  total: n(s.observation?.totalObservations) || 1,
                  color: '#775DD0'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.confinedSpace?.title ?? 'Confined Space'}
              subtitle={tm.confinedSpace?.subtitle ?? 'Permit tracking & entry management'}
              icon='ri-file-shield-2-line'
              color='#008FFB'
              gradient='linear-gradient(135deg,#008FFB,#4DB8FF)'
              href={`/${lang}/confined-space/dashboard`}
              status={n(s.confinedSpace?.totalPermits) > n(s.confinedSpace?.completedPermits) ? 'warning' : 'healthy'}
              statusLabel={getStatusLabel(n(s.confinedSpace?.totalPermits) > n(s.confinedSpace?.completedPermits) ? 'warning' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.confinedSpace?.totalPermits)}
              mainLabel={tm.confinedSpace?.mainLabel ?? 'Total Permits'}
              kpis={[
                { label: tm.confinedSpace?.kpis?.activePermits ?? 'Active Permits', value: n(s.confinedSpace?.activePermits), color: '#00E396' },
                { label: tm.confinedSpace?.kpis?.pendingPermits ?? 'Approved Permits', value: n(s.confinedSpace?.approvedPermits), color: '#FEB019' },
                { label: tm.confinedSpace?.kpis?.completedPermits ?? 'Completed Permits', value: n(s.confinedSpace?.completedPermits), color: '#008FFB' },
                { label: tm.confinedSpace?.kpis?.expiredPermits ?? 'Closed Permits', value: n(s.confinedSpace?.closedPermits), color: '#FF4560' }
              ]}
              bars={[
                { label: tm.confinedSpace?.bars?.completionRate ?? 'Completion Rate', value: n(s.confinedSpace?.completedPermits), total: n(s.confinedSpace?.totalPermits) || 1, color: '#00E396' }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.evacuationDrills?.title ?? 'Evacuation Drills'}
              subtitle={tm.evacuationDrills?.subtitle ?? 'Drill scheduling & participant tracking'}
              icon='ri-run-line'
              color='#FEB019'
              gradient='linear-gradient(135deg,#FEB019,#FFD166)'
              href={`/${lang}/evacuation/dashboard`}
              status={n(s.evacuation?.planned) > 3 ? 'warning' : 'healthy'}
              statusLabel={getStatusLabel(n(s.evacuation?.planned) > 3 ? 'warning' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.evacuation?.totalEvacuations)}
              mainLabel={tm.evacuationDrills?.mainLabel ?? 'Total Evacuations'}
              kpis={[
                { label: tm.evacuationDrills?.kpis?.completedDrills ?? 'Completed', value: n(s.evacuation?.completed), color: '#00E396' },
                { label: tm.evacuationDrills?.kpis?.pendingDrills ?? 'Planned', value: n(s.evacuation?.planned), color: '#FEB019' },
                { label: tm.evacuationDrills?.kpis?.totalParticipants ?? 'Total Drills', value: n(s.evacuation?.drills), color: '#008FFB' },
                { label: tm.evacuationDrills?.kpis?.avgEvacuationTime ?? 'Avg Evacuation Time', value: (tm.evacuationDrills?.kpis?.minutes ?? '{value} min').replace('{value}', String(n(s.evacuation?.averageEvacuationTimeMinutes))), color: '#775DD0' }
              ]}
              bars={[
                { label: tm.evacuationDrills?.bars?.drillCompletionRate ?? 'Drill Completion Rate', value: n(s.evacuation?.completed), total: n(s.evacuation?.totalEvacuations) || 1, color: '#00E396' },
                { label: tm.evacuationDrills?.bars?.drillCompletionRate ?? 'Drill Completion Rate', value: n(s.evacuation?.completed), total: n(s.evacuation?.totalEvacuations) || 1, color: '#FEB019' }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.operationsSafety?.title ?? 'Operations Safety'}
              subtitle={tm.operationsSafety?.subtitle ?? 'Inspections, checklists & findings'}
              icon='ri-search-eye-line'
              color='#00B8A9'
              gradient='linear-gradient(135deg,#00B8A9,#2DD4BF)'
              href={`/${lang}/operations-safety/inspections-statistics`}
              status={n(s.inspection?.openInspections) > 5 ? 'warning' : n(s.inspection?.complianceRate) < 70 ? 'critical' : 'healthy'}
              statusLabel={getStatusLabel(n(s.inspection?.openInspections) > 5 ? 'warning' : n(s.inspection?.complianceRate) < 70 ? 'critical' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.inspection?.totalInspections)}
              mainLabel={tm.operationsSafety?.mainLabel ?? 'Total Inspections'}
              kpis={[
                { label: tm.operationsSafety?.kpis?.openInspections ?? 'Open Inspections', value: n(s.inspection?.openInspections), color: '#FEB019' },
                { label: tm.operationsSafety?.kpis?.inProgress ?? 'In Progress', value: n(s.inspection?.inProgressInspections), color: '#008FFB' },
                { label: tm.operationsSafety?.kpis?.closedInspections ?? 'Closed Inspections', value: n(s.inspection?.closedInspections), color: '#00E396' },
                { label: tm.operationsSafety?.kpis?.completionRate ?? 'Completion Rate', value: `${formatPercent(s.inspection?.completionRate)}%`, color: '#00E396' },
                { label: tm.operationsSafety?.kpis?.totalFindings ?? 'Total Findings', value: n(s.inspection?.totalFindings) },
                { label: tm.operationsSafety?.kpis?.openFindings ?? 'Open Findings', value: n(s.inspection?.openFindings), color: '#FEB019' },
                { label: tm.operationsSafety?.kpis?.approvedFindings ?? 'Approved Findings', value: n(s.inspection?.approvedFindings), color: '#00E396' },
                { label: tm.operationsSafety?.kpis?.totalResults ?? 'Total Results', value: n(s.inspection?.totalResults) },
                { label: tm.operationsSafety?.kpis?.compliantResults ?? 'Compliant Results', value: n(s.inspection?.compliantResults), color: '#00E396' },
                { label: tm.operationsSafety?.kpis?.nonCompliantResults ?? 'Non-Compliant Results', value: n(s.inspection?.nonCompliantResults), color: '#FF4560' },
                { label: tm.operationsSafety?.kpis?.complianceRate ?? 'Compliance Rate', value: `${formatPercent(s.inspection?.complianceRate)}%`, color: n(s.inspection?.complianceRate) >= 70 ? '#00E396' : '#FF4560' },
                { label: tm.operationsSafety?.kpis?.todayInspections ?? 'Today', value: n(s.inspection?.todayInspections) },
                { label: tm.operationsSafety?.kpis?.thisWeekInspections ?? 'This Week', value: n(s.inspection?.thisWeekInspections) },
                { label: tm.operationsSafety?.kpis?.thisMonthInspections ?? 'This Month', value: n(s.inspection?.thisMonthInspections) }
              ]}
              bars={[
                { label: tm.operationsSafety?.bars?.inspectionCompletionRate ?? 'Inspection Completion Rate', value: n(s.inspection?.closedInspections), total: n(s.inspection?.totalInspections) || 1, color: '#00E396' },
                { label: tm.operationsSafety?.bars?.findingsApprovalRate ?? 'Findings Approval Rate', value: Math.min(Number(n(s.inspection?.findingsApprovalRate).toFixed(2)), 100), total: 100, color: '#008FFB' },
                { label: tm.operationsSafety?.bars?.complianceRate ?? 'Compliance Rate', value: Math.min(Number(n(s.inspection?.complianceRate).toFixed(2)), 100), total: 100, color: '#00B8A9' }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.environmentalMonitoring?.title ?? 'Environmental Monitoring'}
              subtitle={tm.environmentalMonitoring?.subtitle ?? 'Compliance readings & monitoring points'}
              icon='ri-leaf-line'
              color='#00E396'
              gradient='linear-gradient(135deg,#00E396,#34D399)'
              href={`/${lang}/environmental/dashboard`}
              status={n(s.environmental?.overdueRequirements) > 0 ? 'warning' : 'healthy'}
              statusLabel={getStatusLabel(n(s.environmental?.overdueRequirements) > 0 ? 'warning' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.environmental?.totalCases)}
              mainLabel={tm.environmentalMonitoring?.mainLabel ?? 'Total Cases'}
              kpis={[
                {
                  label: tm.environmentalMonitoring?.kpis?.completedCases ?? 'Completed Cases',
                  value: n(s.environmental?.completedCases),
                  color: '#00E396'
                },
                {
                  label: tm.environmentalMonitoring?.kpis?.openCases ?? 'Open Cases',
                  value: n(s.environmental?.openCases),
                  color: '#FEB019'
                },
                {
                  label: tm.environmentalMonitoring?.kpis?.totalRequirements ?? 'Total Requirements',
                  value: n(s.environmental?.totalRequirements),
                  color: '#008FFB'
                },
                {
                  label: tm.environmentalMonitoring?.kpis?.overdueRequirements ?? 'Overdue Requirements',
                  value: n(s.environmental?.overdueRequirements),
                  color: '#FF4560'
                }
              ]}
              bars={[
                {
                  label: tm.environmentalMonitoring?.bars?.complianceRate ?? 'Completion Rate',
                  value: n(s.environmental?.completedCases),
                  total: n(s.environmental?.totalCases) || 1,
                  color: '#00E396'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.firstAidManagement?.title ?? 'First Aid Management'}
              subtitle={tm.firstAidManagement?.subtitle ?? 'Boxes, inventory & alert tracking'}
              icon='ri-first-aid-kit-line'
              color='#FF6B6B'
              gradient='linear-gradient(135deg,#FF6B6B,#FF9999)'
              href={`/${lang}/first-aid/dashboard`}
              status={firstAidStatus}
              statusLabel={getStatusLabel(firstAidStatus)}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.firstAid?.totalBoxes)}
              mainLabel={tm.firstAidManagement?.mainLabel ?? 'Total Boxes'}
              kpis={[
                {
                  label: tm.firstAidManagement?.kpis?.activeBoxes ?? 'Active Boxes',
                  value: n(s.firstAid?.activeBoxes),
                  color: '#00E396'
                },
                { label: tm.firstAidManagement?.kpis?.totalItems ?? 'Total Items', value: n(s.firstAid?.totalItems) },
                {
                  label: tm.firstAidManagement?.kpis?.lowStockItems ?? 'Low Stock Items',
                  value: n(s.firstAid?.lowStockItems),
                  color: '#FEB019'
                },
                {
                  label: tm.firstAidManagement?.kpis?.expiredItems ?? 'Expired Items',
                  value: n(s.firstAid?.expiredItems),
                  color: '#FF4560'
                },
                {
                  label: tm.firstAidManagement?.kpis?.expiringSoon ?? 'Expiring Soon',
                  value: n(s.firstAid?.expiringSoonItems),
                  color: '#FEB019'
                },
                {
                  label: tm.firstAidManagement?.kpis?.totalUsages ?? 'Total Usages',
                  value: n(s.firstAid?.totalUsages)
                },
                {
                  label: tm.firstAidManagement?.kpis?.activeAlerts ?? 'Active Alerts',
                  value: n(s.firstAid?.activeAlerts),
                  color: '#FF4560'
                },
                {
                  label: tm.firstAidManagement?.kpis?.lowStockAlerts ?? 'Low Stock Alerts',
                  value: n(s.firstAid?.lowStockAlerts),
                  color: '#FEB019'
                },
                {
                  label: tm.firstAidManagement?.kpis?.expiringAlerts ?? 'Expiring Alerts',
                  value: n(s.firstAid?.expiringAlerts),
                  color: '#FEB019'
                },
                {
                  label: tm.firstAidManagement?.kpis?.expiredAlerts ?? 'Expired Alerts',
                  value: n(s.firstAid?.expiredAlerts),
                  color: '#FF4560'
                }
              ]}
              bars={[
                {
                  label: tm.firstAidManagement?.bars?.boxActiveRate ?? 'Box Active Rate',
                  value: n(s.firstAid?.activeBoxes),
                  total: n(s.firstAid?.totalBoxes) || 1,
                  color: '#00E396'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.auditManagement?.title ?? 'Audit Management'}
              subtitle={tm.auditManagement?.subtitle ?? 'Audits, findings & closure tracking'}
              icon='ri-folder-check-line'
              color='#1E88E5'
              gradient='linear-gradient(135deg,#1E88E5,#64B5F6)'
              href={`/${lang}/operations-safety/audits/statistics`}
              status={
                n(s.audit?.openFindings) > 5 || n(s.audit?.overdueFindings) > 0
                  ? 'warning'
                  : n(s.audit?.highPriorityOverdue) > 0
                    ? 'critical'
                    : 'healthy'
              }
              statusLabel={getStatusLabel(
                n(s.audit?.openFindings) > 5 || n(s.audit?.overdueFindings) > 0
                  ? 'warning'
                  : n(s.audit?.highPriorityOverdue) > 0
                    ? 'critical'
                    : 'healthy'
              )}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.audit?.totalAudits)}
              mainLabel={tm.auditManagement?.mainLabel ?? 'Total Audits'}
              kpis={[
                {
                  label: tm.auditManagement?.kpis?.openAudits ?? 'Open Audits',
                  value: n(s.audit?.openAudits),
                  color: '#FEB019'
                },
                {
                  label: tm.auditManagement?.kpis?.inProgressAudits ?? 'In Progress',
                  value: n(s.audit?.inProgressAudits),
                  color: '#008FFB'
                },
                {
                  label: tm.auditManagement?.kpis?.closedAudits ?? 'Closed Audits',
                  value: n(s.audit?.closedAudits),
                  color: '#00E396'
                },
                {
                  label: tm.auditManagement?.kpis?.totalFindings ?? 'Total Findings',
                  value: n(s.audit?.totalFindings)
                },
                {
                  label: tm.auditManagement?.kpis?.openFindings ?? 'Open Findings',
                  value: n(s.audit?.openFindings),
                  color: '#FEB019'
                },
                {
                  label: tm.auditManagement?.kpis?.approvedFindings ?? 'Approved Findings',
                  value: n(s.audit?.approvedFindings),
                  color: '#00E396'
                },
                {
                  label: tm.auditManagement?.kpis?.overdueFindings ?? 'Overdue Findings',
                  value: n(s.audit?.overdueFindings),
                  color: '#FF4560'
                },
                {
                  label: tm.auditManagement?.kpis?.closureRate ?? 'Closure Rate',
                  value: `${n(s.audit?.closureRate).toFixed(1)}%`,
                  color: n(s.audit?.closureRate) >= 50 ? '#00E396' : '#FF4560'
                },
                {
                  label: tm.auditManagement?.kpis?.completionRate ?? 'Completion Rate',
                  value: `${n(s.audit?.completionRate).toFixed(1)}%`,
                  color: n(s.audit?.completionRate) >= 50 ? '#00E396' : '#FF4560'
                },
                {
                  label: tm.auditManagement?.kpis?.avgClosureDays ?? 'Avg Closure Days',
                  value: n(s.audit?.averageClosureDays)
                }
              ]}
              bars={[
                {
                  label: tm.auditManagement?.bars?.closureRate ?? 'Closure Rate',
                  value: n(s.audit?.closedAudits),
                  total: n(s.audit?.totalAudits) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.auditManagement?.bars?.findingsApprovalRate ?? 'Findings Approval Rate',
                  value: n(s.audit?.approvedFindings),
                  total: n(s.audit?.totalFindings) || 1,
                  color: '#008FFB'
                }
              ]}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ══ Asset Systems ══ */}
      <Box>
        <SectionHeader
          icon='ri-tools-line'
          title={ts.assetCompliance?.title ?? 'Asset Systems'}
          subtitle={ts.assetCompliance?.subtitle ?? 'Equipment management'}
          color='#00B8A9'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.equipmentManagement?.title ?? 'Equipment Management'}
              subtitle={tm.equipmentManagement?.subtitle ?? 'Asset status & maintenance tracking'}
              icon='ri-tools-line'
              color='#00B8A9'
              gradient='linear-gradient(135deg,#00B8A9,#2DD4BF)'
              href={`/${lang}/equipment/dashboard`}
              status={n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount) > 0 ? 'warning' : 'healthy'}
              statusLabel={getStatusLabel(n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount) > 0 ? 'warning' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.equipment?.totalEquipments)}
              mainLabel={tm.equipmentManagement?.mainLabel ?? 'Total Equipment'}
              kpis={[
                {
                  label: tm.equipmentManagement?.kpis?.activeEquipment ?? 'Active Equipment',
                  value: n(s.equipment?.readyCount),
                  color: '#00E396'
                },
                {
                  label: tm.equipmentManagement?.kpis?.underMaintenance ?? 'Under Maintenance',
                  value: n(s.equipment?.needsMaintenanceCount),
                  color: '#FEB019'
                },
                {
                  label: tm.equipmentManagement?.kpis?.outOfService ?? 'Out of Service',
                  value: n(s.equipment?.damagedCount) + n(s.equipment?.expiredCount),
                  color: '#FF4560'
                },
                {
                  label: tm.equipmentManagement?.kpis?.maintenanceDue ?? 'Maintenance Due',
                  value: n(s.equipment?.overdueCalibrations) + n(s.equipment?.upcomingPpms),
                  color: '#FF4560'
                }
              ]}
              bars={[
                {
                  label: tm.equipmentManagement?.bars?.activeRate ?? 'Active Rate',
                  value: n(s.equipment?.readyCount),
                  total: n(s.equipment?.totalEquipments) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.equipmentManagement?.bars?.maintenanceCompliance ?? 'Maintenance Compliance',
                  value: n(s.equipment?.totalEquipments) - (n(s.equipment?.overdueCalibrations) + n(s.equipment?.upcomingPpms)),
                  total: n(s.equipment?.totalEquipments) || 1,
                  color: '#008FFB'
                }
              ]}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ══ Executive Governance ══ */}
      <Box>
        <SectionHeader
          icon='ri-government-line'
          title={ts.executiveGovernance?.title ?? 'Executive Governance'}
          subtitle={ts.executiveGovernance?.subtitle ?? 'Tasks, reports & audit trail'}
          color='#775DD0'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.taskManagement?.title ?? 'Task Management'}
              subtitle={tm.taskManagement?.subtitle ?? 'Task backlog, completion & overdue tracking'}
              icon='ri-task-line'
              color='#008FFB'
              gradient='linear-gradient(135deg,#008FFB,#4DB8FF)'
              href={`/${lang}/task/dashboard`}
              status={taskStatus}
              statusLabel={getStatusLabel(taskStatus)}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.task?.totalTasks)}
              mainLabel={tm.taskManagement?.mainLabel ?? 'Total Tasks'}
              kpis={[
                {
                  label: tm.taskManagement?.kpis?.newTasks ?? 'New Tasks',
                  value: n(s.task?.inProgressCount),
                  color: '#FEB019'
                },
                {
                  label: tm.taskManagement?.kpis?.inProgress ?? 'In Progress',
                  value: n(s.task?.inProgressCount),
                  color: '#008FFB'
                },
                {
                  label: tm.taskManagement?.kpis?.completedTasks ?? 'Completed Tasks',
                  value: n(s.task?.completedCount) + n(s.task?.approvedCount),
                  color: '#00E396'
                },
                {
                  label: tm.taskManagement?.kpis?.overdueTasks ?? 'Overdue Tasks',
                  value: n(s.task?.overdueCount),
                  color: '#FF4560'
                }
              ]}
              bars={[
                {
                  label: tm.taskManagement?.bars?.completionRate ?? 'Completion Rate',
                  value: n(s.task?.completedCount) + n(s.task?.approvedCount),
                  total: n(s.task?.totalTasks) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.taskManagement?.bars?.onTimeRate ?? 'On-Time Rate',
                  value: n(s.task?.totalTasks) - n(s.task?.overdueCount),
                  total: n(s.task?.totalTasks) || 1,
                  color: '#008FFB'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.reportsManagement?.title ?? 'Reports Management'}
              subtitle={tm.reportsManagement?.subtitle ?? 'Generated reports & scheduled reporting'}
              icon='ri-file-chart-line'
              color='#775DD0'
              gradient='linear-gradient(135deg,#775DD0,#A78BFA)'
              href={`/${lang}/reports/dashboard`}
              status='healthy'
              statusLabel={getStatusLabel('healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.reports?.totalReports)}
              mainLabel={tm.reportsManagement?.mainLabel ?? 'Total Reports'}
              kpis={[
                {
                  label: tm.reportsManagement?.kpis?.generatedThisMonth ?? 'Active Schedules',
                  value: n(s.reports?.activeSchedules),
                  color: '#00E396'
                },
                {
                  label: tm.reportsManagement?.kpis?.scheduledReports ?? 'Total Schedules',
                  value: n(s.reports?.totalSchedules),
                  color: '#775DD0'
                }
              ]}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.auditLogs?.title ?? 'Audit Logs'}
              subtitle={tm.auditLogs?.subtitle ?? 'System activity & user action tracking'}
              icon='ri-file-list-3-line'
              color='#6B7280'
              gradient='linear-gradient(135deg,#6B7280,#9CA3AF)'
              href={`/${lang}/audit-logs/dashboard`}
              status='healthy'
              statusLabel={getStatusLabel('healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.auditLogs?.totalLogs)}
              mainLabel={tm.auditLogs?.mainLabel ?? 'Total Log Entries'}
              kpis={[
                {
                  label: tm.auditLogs?.kpis?.todayLogs ?? 'Success',
                  value: n(s.auditLogs?.statistics?.reduce((acc, stat) => acc + stat.successCount, 0) ?? null),
                  color: '#008FFB'
                },
                {
                  label: tm.auditLogs?.kpis?.uniqueUsers ?? 'Failed',
                  value: n(s.auditLogs?.statistics?.reduce((acc, stat) => acc + stat.failedCount, 0) ?? null),
                  color: '#775DD0'
                }
              ]}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ══ Human Capability & Culture ══ */}
      <Box>
        <SectionHeader
          icon='ri-graduation-cap-line'
          title={ts.humanCapability?.title ?? 'Human Capability & Culture'}
          subtitle={ts.humanCapability?.subtitle ?? 'Training programs, sessions & certifications'}
          color='#00E396'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.trainingManagement?.title ?? 'Training Management'}
              subtitle={tm.trainingManagement?.subtitle ?? 'Programs, sessions, attendance & certificates'}
              icon='ri-book-open-line'
              color='#00E396'
              gradient='linear-gradient(135deg,#00E396,#34D399)'
              href={`/${lang}/apps/training/dashboard`}
              status={n(s.training?.expiringCertificates) > 10 ? 'warning' : 'healthy'}
              statusLabel={getStatusLabel(n(s.training?.expiringCertificates) > 10 ? 'warning' : 'healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.training?.totalPrograms)}
              mainLabel={tm.trainingManagement?.mainLabel ?? 'Total Programs'}
              kpis={[
                {
                  label: tm.trainingManagement?.kpis?.activePrograms ?? 'Active Programs',
                  value: n(s.training?.activePrograms),
                  color: '#00E396'
                },
                {
                  label: tm.trainingManagement?.kpis?.totalSessions ?? 'Total Sessions',
                  value: n(s.training?.totalSessions)
                },
                {
                  label: tm.trainingManagement?.kpis?.completedSessions ?? 'Completed Sessions',
                  value: n(s.training?.completedSessions),
                  color: '#00E396'
                },
                {
                  label: tm.trainingManagement?.kpis?.plannedSessions ?? 'Planned Sessions',
                  value: n(s.training?.plannedSessions),
                  color: '#008FFB'
                },
                {
                  label: tm.trainingManagement?.kpis?.totalAttendees ?? 'Total Attendees',
                  value: n(s.training?.totalAttendees)
                },
                {
                  label: tm.trainingManagement?.kpis?.presentAbsent ?? 'Present / Absent',
                  value: `${n(s.training?.presentCount)} / ${n(s.training?.absentCount)}`
                },
                {
                  label: tm.trainingManagement?.kpis?.attendanceRate ?? 'Attendance Rate',
                  value: `${formatPercent(s.training?.attendanceRate)}%`,
                  color: '#00E396'
                },
                {
                  label: tm.trainingManagement?.kpis?.totalCertificates ?? 'Total Certificates',
                  value: n(s.training?.totalCertificates)
                },
                {
                  label: tm.trainingManagement?.kpis?.expiringCertificates ?? 'Expiring Certificates',
                  value: n(s.training?.expiringCertificates),
                  color: '#FEB019'
                },
                {
                  label: tm.trainingManagement?.kpis?.avgTrainerRating ?? 'Avg Trainer Rating',
                  value: (tm.trainingManagement?.kpis?.ratingFormat ?? '{value} / 5').replace(
                    '{value}',
                    n(s.training?.averageTrainerRating).toFixed(1)
                  )
                },
                {
                  label: tm.trainingManagement?.kpis?.avgSatisfaction ?? 'Avg Satisfaction',
                  value: (tm.trainingManagement?.kpis?.ratingFormat ?? '{value} / 5').replace(
                    '{value}',
                    n(s.training?.averageSatisfaction).toFixed(1)
                  )
                }
              ]}
              bars={[
                {
                  label: tm.trainingManagement?.bars?.sessionCompletionRate ?? 'Session Completion Rate',
                  value: n(s.training?.completedSessions),
                  total: n(s.training?.totalSessions) || 1,
                  color: '#00E396'
                },
                {
                  label: tm.trainingManagement?.bars?.attendanceRate ?? 'Attendance Rate',
                  value: Math.min(Number(n(s.training?.attendanceRate).toFixed(2)), 100),
                  total: 100,
                  color: '#008FFB'
                }
              ]}
            />
          </Grid>
        </Grid>
      </Box>

      {/* ══ Knowledge System ══ */}
      <Box>
        <SectionHeader
          icon='ri-library-line'
          title={ts.knowledgeSystem?.title ?? 'Knowledge System'}
          subtitle={ts.knowledgeSystem?.subtitle ?? 'Document library & organizational resources'}
          color='#008FFB'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
            <ModuleCard
              title={tm.documentLibrary?.title ?? 'Document Library'}
              subtitle={tm.documentLibrary?.subtitle ?? 'Documents, categories & file management'}
              icon='ri-file-text-line'
              color='#008FFB'
              gradient='linear-gradient(135deg,#008FFB,#4DB8FF)'
              href={`/${lang}/document-library/dashboard`}
              status='healthy'
              statusLabel={getStatusLabel('healthy')}
              openDashboardLabel={openDashboardLabel}
              mainValue={n(s.documentLibrary?.totalDocuments)}
              mainLabel={tm.documentLibrary?.mainLabel ?? 'Total Documents'}
              kpis={[
                {
                  label: tm.documentLibrary?.kpis?.totalCategories ?? 'Total Categories',
                  value: n(s.documentLibrary?.totalCategories)
                },
                {
                  label: tm.documentLibrary?.kpis?.activeCategories ?? 'Active Categories',
                  value: n(s.documentLibrary?.activeCategories),
                  color: '#00E396'
                },
                {
                  label: tm.documentLibrary?.kpis?.totalUsages ?? 'Total Usages',
                  value: n(s.documentLibrary?.totalUsages)
                },
                {
                  label: tm.documentLibrary?.kpis?.storageUsed ?? 'Storage Used',
                  value: s.documentLibrary?.totalStorageSizeFormatted ?? '0 B'
                },
                {
                  label: tm.documentLibrary?.kpis?.pdfFiles ?? 'PDF Files',
                  value: n(s.documentLibrary?.pdfCount),
                  color: '#FF4560'
                },
                {
                  label: tm.documentLibrary?.kpis?.wordFiles ?? 'Word Files',
                  value: n(s.documentLibrary?.wordCount),
                  color: '#008FFB'
                },
                {
                  label: tm.documentLibrary?.kpis?.excelFiles ?? 'Excel Files',
                  value: n(s.documentLibrary?.excelCount),
                  color: '#00E396'
                },
                { label: tm.documentLibrary?.kpis?.images ?? 'Images', value: n(s.documentLibrary?.imagesCount) },
                { label: tm.documentLibrary?.kpis?.videos ?? 'Videos', value: n(s.documentLibrary?.videosCount) },
                {
                  label: tm.documentLibrary?.kpis?.otherFiles ?? 'Other Files',
                  value: n(s.documentLibrary?.otherCount)
                }
              ]}
              bars={[
                {
                  label: tm.documentLibrary?.bars?.categoryUtilization ?? 'Category Utilization',
                  value: n(s.documentLibrary?.activeCategories),
                  total: n(s.documentLibrary?.totalCategories) || 1,
                  color: '#008FFB'
                }
              ]}
            />
          </Grid>
        </Grid>
      </Box>
    </Box>
      <CompanyInfoModal open={openCompanyModal} setOpen={setOpenCompanyModal} data={company} lang={lang} />
    </DashboardPrintButton>
    </RouteGuard>
  )
}

export default LandingDashboardView
