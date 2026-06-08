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
      <Typography fontWeight={isAr ? 900 : 900} lineHeight={1.1} sx={{ color: 'text.primary', fontSize: isAr ? '1.05rem' : '1rem' }}>
        {card.value}
      </Typography>
      <Typography fontWeight={isAr ? 700 : 600} noWrap sx={{ color: 'text.secondary', fontSize: isAr ? '0.82rem' : '0.75rem' }}>
        {card.label}
      </Typography>
      <Typography
        variant='caption'
        sx={{ color: 'text.disabled', fontSize: isAr ? '0.72rem' : '0.65rem', lineHeight: 1.1, display: 'block', mt: 0.25 }}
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

const HealthScoreBanner = ({ stats, lang }: HealthScoreBannerProps) => {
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
    }
  ]

  const alertChips: AlertChip[] = [
    {
      count: n(s.incident?.openIncidents),
      label: hs.openIncidents ?? 'Open Incidents',
      color: n(s.incident?.openIncidents) > 5 ? '#FF4560' : '#00E396',
      icon: 'ri-first-aid-kit-line'
    },
    {
      count: n(s.task?.overdueCount),
      label: hs.overdueTasks ?? 'Overdue Tasks',
      color: n(s.task?.overdueCount) > 5 ? '#FF4560' : n(s.task?.overdueCount) > 2 ? '#FEB019' : '#00E396',
      icon: 'ri-alarm-warning-line'
    },
    {
      count: n(s.incident?.correctiveActionsOpen),
      label: hs.correctiveActions ?? 'Open Corrective Actions',
      color: n(s.incident?.correctiveActionsOpen) > 5 ? '#FF4560' : '#00E396',
      icon: 'ri-tools-line'
    },
    {
      count: n(s.inspection?.openFindings),
      label: hs.openFindings ?? 'Open Findings',
      color: n(s.inspection?.openFindings) > 10 ? '#FEB019' : '#00E396',
      icon: 'ri-search-eye-line'
    },
    {
      count: n(s.firstAid?.activeAlerts),
      label: hs.activeAlerts ?? 'Active Alerts',
      color: n(s.firstAid?.activeAlerts) > 10 ? '#FF4560' : '#FEB019',
      icon: 'ri-alert-line'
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

      {/* ── Alert Chips ── */}
      <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
        {alertChips.map(chip => (
          <AlertChipBox key={chip.label} chip={chip} isDark={isDark} isAr={isAr} />
        ))}
      </Box>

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
