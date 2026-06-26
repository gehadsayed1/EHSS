'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'

interface HealthScoreBannerProps {
  stats: AllDashboardStatistics
  lang: string
  hideAlerts?: boolean
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

interface KpiCard {
  label: string
  value: string
  pct: number
  color: string
  icon: string
  source: string
}

interface AlertChip {
  count: number
  label: string
  color: string
  icon: string
}

const KpiCardBox = ({ card, isDark, isAr }: { card: KpiCard; isDark: boolean; isAr: boolean }) => (
  <Box
    sx={{
      px: 1.75,
      py: 1.25,
      borderRadius: '10px',
      border: '1px solid',
      borderColor: isDark ? `${card.color}28` : `${card.color}20`,
      background: isDark
        ? `linear-gradient(135deg, ${card.color}12 0%, transparent 70%)`
        : `linear-gradient(135deg, ${card.color}08 0%, transparent 70%)`,
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      minWidth: 0,
      flex: { xs: '1 1 40%', md: '1 1 18%' }
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '9px',
        flexShrink: 0,
        background: isDark ? `${card.color}22` : `${card.color}16`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.08)`
      }}
    >
      <i className={card.icon} style={{ fontSize: 18, color: card.color, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))' }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography fontWeight={isAr ? 900 : 900} lineHeight={1.2} sx={{ color: 'text.primary', fontSize: isAr ? '1.05rem' : '1rem', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
        {card.value}
      </Typography>
      <Typography fontWeight={isAr ? 700 : 600} sx={{ color: 'text.secondary', fontSize: isAr ? '0.82rem' : '0.75rem', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
        {card.label}
      </Typography>
      <Typography
        variant='caption'
        sx={{ color: 'text.disabled', fontSize: isAr ? '0.72rem' : '0.65rem', lineHeight: 1.2, display: 'block', mt: 0.25, overflowWrap: 'break-word', wordBreak: 'break-word' }}
      >
        {card.source}
      </Typography>
    </Box>
  </Box>
)

const AlertChipBox = ({ chip, isDark, isAr }: { chip: AlertChip; isDark: boolean; isAr: boolean }) => (
  <Chip
    icon={<i className={chip.icon} style={{ fontSize: 12, color: chip.color }} />}
    label={`${chip.count.toLocaleString()} ${chip.label}`}
    size='small'
    sx={{
      bgcolor: isDark ? `${chip.color}20` : `${chip.color}12`,
      color: chip.color,
      fontWeight: isAr ? 800 : 700,
      fontSize: isAr ? '0.85rem' : '0.78rem',
      height: isAr ? 28 : 26,
      borderRadius: '8px',
      '& .MuiChip-icon': { color: chip.color }
    }}
  />
)

const HealthScoreBanner = ({ stats, lang, hideAlerts = false }: HealthScoreBannerProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const isAr = lang === 'ar'
  const d = useDictionary()
  const ed = d['executiveDashboard']
  const hs = ed?.healthScore ?? {}
  const mods = (ed?.modules as Record<string, { title?: string }>) ?? {}
  const s = stats

  const kpiCards: KpiCard[] = [
    {
      label: hs.complianceLabel ?? 'Compliance Rate',
      value: `${n(s.inspection?.complianceRate).toFixed(1)}%`,
      pct: n(s.inspection?.complianceRate),
      color: n(s.inspection?.complianceRate) >= 70 ? '#00E396' : n(s.inspection?.complianceRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-shield-check-line',
      source: mods.inspection?.title ?? 'Inspections'
    },
    {
      label: hs.taskApprovalLabel ?? 'Task Approval Rate',
      value: `${n(s.task?.approvalRate).toFixed(1)}%`,
      pct: n(s.task?.approvalRate),
      color: n(s.task?.approvalRate) >= 70 ? '#00E396' : n(s.task?.approvalRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-task-line',
      source: mods.task?.title ?? 'Tasks'
    },
    {
      label: hs.investigationLabel ?? 'Investigation Rate',
      value: `${n(s.incident?.investigationRate).toFixed(1)}%`,
      pct: n(s.incident?.investigationRate),
      color: n(s.incident?.investigationRate) >= 70 ? '#00E396' : n(s.incident?.investigationRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-search-eye-line',
      source: mods.incident?.title ?? 'Incidents'
    },
    {
      label: hs.attendanceLabel ?? 'Training Attendance',
      value: `${n(s.training?.attendanceRate).toFixed(1)}%`,
      pct: n(s.training?.attendanceRate),
      color: n(s.training?.attendanceRate) >= 70 ? '#00E396' : n(s.training?.attendanceRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-group-line',
      source: mods.training?.title ?? 'Training'
    },
    {
      label: hs.findingsCompletionLabel ?? 'Findings Completion',
      value: `${n(s.inspection?.findingsCompletionRate).toFixed(1)}%`,
      pct: n(s.inspection?.findingsCompletionRate),
      color: n(s.inspection?.findingsCompletionRate) >= 70 ? '#00E396' : n(s.inspection?.findingsCompletionRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-check-double-line',
      source: mods.inspection?.title ?? 'Inspections'
    },
    {
      label: hs.auditClosureLabel ?? 'Audit Closure Rate',
      value: `${n(s.audit?.closureRate).toFixed(1)}%`,
      pct: n(s.audit?.closureRate),
      color: n(s.audit?.closureRate) >= 70 ? '#00E396' : n(s.audit?.closureRate) >= 50 ? '#FEB019' : '#FF4560',
      icon: 'ri-folder-check-line',
      source: mods.audit?.title ?? 'Audits'
    },
    {
      label: hs.observationClosureLabel ?? 'Observation Closure',
      value: s.observation?.totalObservations
        ? `${((n(s.observation?.completedCount) + n(s.observation?.closedCount)) / n(s.observation?.totalObservations) * 100).toFixed(1)}%`
        : '0%',
      pct: s.observation?.totalObservations
        ? ((n(s.observation?.completedCount) + n(s.observation?.closedCount)) / n(s.observation?.totalObservations) * 100)
        : 0,
      color: '#00E396',
      icon: 'ri-eye-line',
      source: mods.observation?.title ?? 'Observations'
    }
  ]

  const incidentChips: AlertChip[] = [
    {
      count: n(s.incident?.openIncidents),
      label: hs.openIncidents ?? 'Open Incidents',
      color: '#FF4560',
      icon: 'ri-first-aid-kit-line'
    },
    {
      count: n(s.incident?.underInvestigation),
      label: hs.underInvestigationLabel ?? 'Under Investigation',
      color: '#775DD0',
      icon: 'ri-search-eye-line'
    }
  ]

  const otherChips: AlertChip[] = [
    {
      count: n(s.task?.overdueCount),
      label: hs.overdueTasks ?? 'Overdue Tasks',
      color: '#FEB019',
      icon: 'ri-alarm-warning-line'
    },
    {
      count: n(s.incident?.correctiveActionsOpen),
      label: hs.correctiveActions ?? 'Open Corrective Actions',
      color: '#008FFB',
      icon: 'ri-tools-line'
    },
    {
      count: n(s.inspection?.openFindings),
      label: hs.openFindings ?? 'Open Findings',
      color: '#00E396',
      icon: 'ri-search-eye-line'
    },
    {
      count: n(s.firstAid?.activeAlerts),
      label: hs.activeAlerts ?? 'Active Alerts',
      color: '#FF6B81',
      icon: 'ri-alert-line'
    },
    {
      count: n(s.audit?.openFindings),
      label: hs.auditOpenFindings ?? 'Open Audit Findings',
      color: '#546E7A',
      icon: 'ri-folder-check-line'
    },
    {
      count: n(s.audit?.overdueFindings),
      label: hs.auditOverdueFindings ?? 'Overdue Audit Findings',
      color: '#D10CE8',
      icon: 'ri-timer-line'
    },
    {
      count: n(s.observation?.hazardCount) + n(s.observation?.incidentCount) + n(s.observation?.complaintCount),
      label: hs.unsafeObservations ?? 'Unsafe Observations',
      color: '#26A69A',
      icon: 'ri-eye-line'
    }
  ]

  return (
    <Box
      sx={{
        p: { xs: 2, md: 2.5 },
        borderRadius: '14px',
        border: '1px solid',
        borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
        background: isDark
          ? 'linear-gradient(135deg, rgba(0,179,255,0.06) 0%, transparent 60%)'
          : 'linear-gradient(135deg, rgba(0,179,255,0.04) 0%, transparent 60%)'
      }}
    >
      {/* ── Title ── */}
      <Typography variant='subtitle2' fontWeight={isAr ? 900 : 800} sx={{ mb: 1.5, color: 'text.primary', fontSize: isAr ? '0.92rem' : undefined }}>
        {hs.title ?? 'Key Performance Indicators'}
      </Typography>

      {/* ── KPI Cards ── */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 1.5 }}>
        {kpiCards.map(card => (
          <KpiCardBox key={card.label} card={card} isDark={isDark} isAr={isAr} />
        ))}
      </Box>

      {!hideAlerts && (
        <>
          {/* ── Alert Chips ── */}
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center', mt: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                p: 0.75,
                borderRadius: '8px',
                border: '1px solid',
                borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.10)',
                borderLeft: '3px solid #775DD0',
                bgcolor: isDark ? 'rgba(119,93,208,0.05)' : 'rgba(119,93,208,0.03)',
                position: 'relative'
              }}
            >
              <Typography
                variant='caption'
                sx={{
                  position: 'absolute',
                  top: -9,
                  left: isAr ? undefined : 8,
                  right: isAr ? 8 : undefined,
                  px: 0.75,
                  bgcolor: isDark ? '#1E1E2D' : '#F4F5FA',
                  color: 'text.disabled',
                  fontWeight: 700,
                  fontSize: '0.58rem',
                  lineHeight: 1.2,
                  letterSpacing: 0.6,
                  whiteSpace: 'nowrap'
                }}
              >
                {isAr ? 'الحوادث' : 'INCIDENTS'}
              </Typography>
              <AlertChipBox chip={incidentChips[0]} isDark={isDark} isAr={isAr} />
              <Box
                sx={{
                  width: '1px',
                  height: 28,
                  bgcolor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)',
                  flexShrink: 0
                }}
              />
              <AlertChipBox chip={incidentChips[1]} isDark={isDark} isAr={isAr} />
            </Box>
            {otherChips.map(chip => (
              <AlertChipBox key={chip.label} chip={chip} isDark={isDark} isAr={isAr} />
            ))}
          </Box>
        </>
      )}

      {/* ── Source Badge ── */}
      <Typography
        variant='caption'
        sx={{ mt: 1, display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'text.disabled', fontSize: isAr ? '0.8rem' : '0.72rem' }}
      >
        <i className='ri-database-2-line' style={{ fontSize: 10 }} />
        {hs.sourceBadge ?? 'Data source: live statistics'}
      </Typography>
    </Box>
  )
}

export default HealthScoreBanner
