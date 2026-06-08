'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'

// ── No ApexCharts — all radials are pure SVG to avoid the null[1] crash ──────

interface GlobalKpiStripProps {
  stats: AllDashboardStatistics
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

/**
 * Pure-SVG semi-circle radial. Uses a clipped arc path so there is zero
 * dependency on ApexCharts — eliminating the Turbopack null[1] crash entirely.
 */
const SvgRadial = ({ pct, color }: { pct: number; color: string }) => {
  const safe = Math.min(100, Math.max(0, Math.round(pct)))
  const r = 22
  const circ = Math.PI * r // half circumference (180° arc)
  const filled = (safe / 100) * circ
  const cx = 28,
    cy = 28

  return (
    <svg width={56} height={36} viewBox='0 0 56 36' style={{ overflow: 'visible' }}>
      {/* track */}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill='none'
        stroke={color}
        strokeOpacity={0.18}
        strokeWidth={7}
        strokeLinecap='round'
      />
      {/* filled arc */}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill='none'
        stroke={color}
        strokeWidth={7}
        strokeLinecap='round'
        strokeDasharray={`${filled} ${circ}`}
        style={{ transition: 'stroke-dasharray 0.7s ease' }}
      />
      {/* label */}
      <text x={cx} y={cy - 2} textAnchor='middle' fontSize={10} fontWeight={800} fill={color}>
        {safe}%
      </text>
    </svg>
  )
}

const GlobalKpiStrip = ({ stats }: GlobalKpiStripProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const d = useDictionary()
  const gk =
    ((d['executiveDashboard'] as Record<string, unknown>)?.globalKpis as Record<string, string> | undefined) ?? {}
  const s = stats

  const totalRecords =
    n(s.risk?.totalRisks) +
    n(s.incident?.totalIncidents) +
    n(s.task?.totalTasks) +
    n(s.observation?.totalObservations) +
    n(s.training?.totalPrograms) +
    n(s.equipment?.totalEquipments) +
    n(s.confinedSpace?.totalPermits) +
    n(s.evacuation?.totalEvacuations) +
    n(s.inspection?.totalInspections) +
    n(s.documentLibrary?.totalDocuments)

  const activeThisMonth =
    n(s.incident?.underInvestigation) +
    n(s.task?.inProgressCount) +
    n(s.observation?.newCount) +
    n(s.inspection?.thisMonthInspections)

  const totalModules = 14
  const onlineModules = [
    s.risk,
    s.incident,
    s.task,
    s.observation,
    s.training,
    s.equipment,
    s.confinedSpace,
    s.environmental,
    s.firstAid,
    s.evacuation,
    s.inspection,
    s.documentLibrary,
    s.reports,
    s.workPermits
  ].filter(Boolean).length

  const overdueTotal = n(s.task?.overdueCount) + n(s.incident?.overdueTasks)
  const overdueColor = overdueTotal > 0 ? '#FF4560' : '#00E396'

  const kpis = [
    {
      label: gk.totalRecords ?? 'Total Records',
      value: totalRecords.toLocaleString(),
      sub: gk.totalRecordsSub ?? 'Across all modules',
      icon: 'ri-database-2-line',
      color: '#775DD0',
      pct: Math.min(100, Math.round((totalRecords / Math.max(totalRecords, 1000)) * 100))
    },
    {
      label: gk.activeThisMonth ?? 'Active This Month',
      value: activeThisMonth.toLocaleString(),
      sub: gk.activeThisMonthSub ?? 'New activity detected',
      icon: 'ri-bar-chart-line',
      color: '#00E396',
      pct: Math.min(100, Math.round((activeThisMonth / Math.max(totalRecords, 1)) * 100))
    },
    {
      label: gk.modulesOnline ?? 'Modules Online',
      value: `${onlineModules} / ${totalModules}`,
      sub: gk.modulesOnlineSub ?? 'Data sources active',
      icon: 'ri-checkbox-circle-line',
      color: '#008FFB',
      pct: Math.round((onlineModules / totalModules) * 100)
    },
    {
      label: gk.overdueItems ?? 'Overdue Items',
      value: overdueTotal.toLocaleString(),
      sub: gk.overdueItemsSub ?? 'Tasks & incidents overdue',
      icon: 'ri-alarm-warning-line',
      color: overdueColor,
      pct: overdueTotal > 0 ? Math.min(100, Math.round((overdueTotal / Math.max(n(s.task?.totalTasks), 1)) * 100)) : 0
    }
  ]

  return (
    <Grid container spacing={2.5}>
      {kpis.map(k => (
        <Grid key={k.label} size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: isDark ? `${k.color}28` : `${k.color}20`,
              borderRadius: '14px',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              background: isDark
                ? `linear-gradient(135deg, ${k.color}0F 0%, transparent 65%)`
                : `linear-gradient(135deg, ${k.color}08 0%, transparent 65%)`,
              transition: 'box-shadow 0.2s, transform 0.2s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${k.color}22` }
            }}
          >
            <Box sx={{ height: 3, background: k.color, opacity: 0.85, borderRadius: '14px 14px 0 0' }} />

            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                {/* left: icon + text */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      flexShrink: 0,
                      background: isDark ? `${k.color}22` : `${k.color}16`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: `0 4px 10px ${k.color}28`
                    }}
                  >
                    <i className={k.icon} style={{ fontSize: 22, color: k.color }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      fontWeight={900}
                      lineHeight={1.1}
                      sx={{ color: 'text.primary', fontSize: { xs: '1.4rem', md: '1.55rem' } }}
                    >
                      {k.value}
                    </Typography>
                    <Typography fontWeight={700} noWrap sx={{ color: k.color, display: 'block', fontSize: '0.72rem' }}>
                      {k.label}
                    </Typography>
                    <Typography color='text.disabled' noWrap sx={{ display: 'block', fontSize: '0.67rem' }}>
                      {k.sub}
                    </Typography>
                  </Box>
                </Box>

                {/* right: pure SVG arc */}
                <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SvgRadial pct={k.pct} color={k.color} />
                </Box>
              </Box>
            </CardContent>

            <Box
              sx={{
                position: 'absolute',
                bottom: -12,
                right: -12,
                opacity: isDark ? 0.04 : 0.025,
                pointerEvents: 'none',
                lineHeight: 0
              }}
            >
              <i className={k.icon} style={{ fontSize: 80, color: k.color }} />
            </Box>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default GlobalKpiStrip
