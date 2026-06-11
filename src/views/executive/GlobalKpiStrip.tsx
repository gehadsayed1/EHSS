'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'

interface GlobalKpiStripProps {
  stats: AllDashboardStatistics
  lang: string
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const GlobalKpiStrip = ({ stats, lang }: GlobalKpiStripProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const isAr = lang === 'ar'
  const d = useDictionary()

  const gk =
    ((d['executiveDashboard'] as Record<string, unknown>)?.globalKpis as Record<string, string> | undefined) ?? {}

  const s = stats

  const kpis = [
    {
      label: gk.totalRecords ?? 'Total Risks',
      value: n(s.risk?.totalRisks).toLocaleString(),
      sub: gk.totalRecordsSub ?? 'Risk register entries',
      icon: 'ri-shield-line',
      color: '#775DD0'
    },
    {
      label: gk.activeThisMonth ?? 'Total Incidents',
      value: n(s.incident?.totalIncidents).toLocaleString(),
      sub: gk.activeThisMonthSub ?? 'Incident records',
      icon: 'ri-first-aid-kit-line',
      color: '#00E396'
    },
    {
      label: gk.modulesOnline ?? 'Total Tasks',
      value: n(s.task?.totalTasks).toLocaleString(),
      sub: gk.modulesOnlineSub ?? 'Safety task items',
      icon: 'ri-task-line',
      color: '#008FFB'
    },
    {
      label: gk.overdueItems ?? 'Overdue Tasks',
      value: n(s.task?.overdueCount).toLocaleString(),
      sub: gk.overdueItemsSub ?? 'Tasks past deadline',
      icon: 'ri-alarm-warning-line',
      color: n(s.task?.overdueCount) > 0 ? '#FF4560' : '#00E396'
    },
    {
      label: gk.totalAudits ?? 'Total Audits',
      value: n(s.audit?.totalAudits).toLocaleString(),
      sub: gk.totalAuditsSub ?? 'Audit records',
      icon: 'ri-folder-check-line',
      color: '#1E88E5'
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
                    boxShadow: `0 6px 22px ${k.color}32, 0 3px 8px ${k.color}1E, inset 0 -3px 6px rgba(0,0,0,0.12)`
                  }}
                >
                  <i className={k.icon} style={{ fontSize: 24, color: k.color, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.3))' }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    fontWeight={900}
                    lineHeight={1.2}
                    sx={{ color: 'text.primary', fontSize: { xs: '1.4rem', md: '1.55rem' }, overflowWrap: 'break-word', wordBreak: 'break-word' }}
                  >
                    {k.value}
                  </Typography>
                  <Typography fontWeight={isAr ? 800 : 700} sx={{ color: k.color, display: 'block', fontSize: isAr ? '0.9rem' : '0.82rem', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
                    {k.label}
                  </Typography>
                  <Typography color='text.disabled' sx={{ display: 'block', fontSize: isAr ? '0.82rem' : '0.75rem', overflowWrap: 'break-word', wordBreak: 'break-word' }}>
                    {k.sub}
                  </Typography>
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
