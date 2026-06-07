'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'

interface GlobalKpiStripProps {
  stats: AllDashboardStatistics
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const GlobalKpiStrip = ({ stats }: GlobalKpiStripProps) => {
  const d = useDictionary()
  const gk = d['executiveDashboard']?.globalKpis ?? {}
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
    n(s.incident?.totalIncidents) +
    n(s.task?.inProgressCount) +
    n(s.observation?.newCount) +
    n(s.inspection?.thisMonthInspections)

  const totalModules = 13

  const onlineModules = [
    s.risk, s.incident, s.task, s.observation, s.training,
    s.equipment, s.confinedSpace, s.environmental, s.firstAid,
    s.evacuation, s.inspection, s.documentLibrary
  ].filter(Boolean).length

  const kpis = [
    {
      label: gk.totalRecords,
      value: totalRecords.toLocaleString(),
      sub: gk.totalRecordsSub,
      icon: 'ri-database-2-line',
      color: '#775DD0'
    },
    {
      label: gk.activeThisMonth,
      value: activeThisMonth.toLocaleString(),
      sub: gk.activeThisMonthSub,
      icon: 'ri-bar-chart-line',
      color: '#00E396'
    },
    {
      label: gk.modulesOnline,
      value: `${onlineModules}/${totalModules}`,
      sub: gk.modulesOnlineSub,
      icon: 'ri-checkbox-circle-line',
      color: '#008FFB'
    },
    {
      label: gk.overdueItems,
      value: (n(s.task?.overdueCount) + n(s.incident?.overdueTasks)).toLocaleString(),
      sub: gk.overdueItemsSub,
      icon: 'ri-alarm-warning-line',
      color: '#FF4560'
    }
  ]

  return (
    <Grid container spacing={3}>
      {kpis.map(k => (
        <Grid key={k.label} size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2.5, p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  bgcolor: `${k.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i className={k.icon} style={{ fontSize: 24, color: k.color }} />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='h4' fontWeight={800} lineHeight={1.2}>
                  {k.value}
                </Typography>
                <Typography variant='caption' color='text.secondary' fontWeight={600} noWrap>
                  {k.label}
                </Typography>
                <Typography variant='caption' color='text.disabled' sx={{ display: 'block' }}>
                  {k.sub}
                </Typography>
              </Box>
            </CardContent>
            <Box sx={{ position: 'absolute', bottom: -8, right: -8, opacity: 0.05, pointerEvents: 'none' }}>
              <i className={k.icon} style={{ fontSize: 72, color: k.color }} />
            </Box>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default GlobalKpiStrip
