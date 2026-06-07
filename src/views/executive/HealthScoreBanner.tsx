'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import Chip from '@mui/material/Chip'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { AllDashboardStatistics } from '@/server/queries/dashboardStatisticsQueries'

interface HealthScoreBannerProps {
  stats: AllDashboardStatistics
}

const n = (v: unknown): number => (typeof v === 'number' ? v : 0)

const computeHealthScore = (stats: AllDashboardStatistics) => {
  const s = stats
  const incidentHealth = Math.max(0, 100 - n(s.incident?.openIncidents) * 5)
  const taskHealth = Math.max(0, 100 - n(s.task?.overdueCount) * 8)
  const riskHealth = Math.max(0, 100 - (n(s.risk?.highRisks) + n(s.risk?.veryHighRisks)) * 10)
  const trainingHealth = n(s.training?.completionRate) || 70
  const inspectionHealth = n(s.inspection?.complianceRate) || 70

  const score = Math.round(
    incidentHealth * 0.25 +
    taskHealth * 0.25 +
    riskHealth * 0.20 +
    trainingHealth * 0.15 +
    inspectionHealth * 0.15
  )

  return Math.max(0, Math.min(100, score))
}

const HealthScoreBanner = ({ stats }: HealthScoreBannerProps) => {
  const d = useDictionary()
  const ed = d['executiveDashboard']
  const hs = ed?.healthScore ?? {}
  const s = stats
  const score = computeHealthScore(stats)
  const color = score >= 80 ? '#00E396' : score >= 60 ? '#FEB019' : '#FF4560'
  const label = score >= 80 ? hs.excellent : score >= 60 ? hs.good : hs.needsImprovement

  const chipData = [
    {
      count: n(s.incident?.openIncidents),
      label: hs.openIncidents,
      color: n(s.incident?.openIncidents) > 5 ? '#FF4560' : '#00E396'
    },
    {
      count: n(s.task?.overdueCount),
      label: hs.overdueTasks,
      color: n(s.task?.overdueCount) > 5 ? '#FF4560' : n(s.task?.overdueCount) > 2 ? '#FEB019' : '#00E396'
    },
    {
      count: n(s.risk?.highRisks) + n(s.risk?.veryHighRisks),
      label: hs.highRisks,
      color: n(s.risk?.highRisks) + n(s.risk?.veryHighRisks) > 3 ? '#FF4560' : '#00E396'
    },
    {
      count: n(s.inspection?.totalFindings),
      label: hs.openFindings,
      color: n(s.inspection?.openFindings) > 10 ? '#FEB019' : '#00E396'
    }
  ]

  return (
    <Box
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: `${color}30`,
        bgcolor: `${color}08`,
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 2, md: 4 },
        flexWrap: 'wrap'
      }}
    >
      <Box sx={{ textAlign: 'center', flexShrink: 0, minWidth: 100 }}>
        <Typography variant='h2' fontWeight={900} color={color} lineHeight={1}>
          {score}
        </Typography>
        <Box sx={{ mt: 0.5, mb: 0.5, width: 80, mx: 'auto' }}>
          <LinearProgress
            variant='determinate'
            value={score}
            sx={{
              height: 5,
              borderRadius: 3,
              bgcolor: 'action.hover',
              '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
            }}
          />
        </Box>
        <Typography variant='caption' fontWeight={700} color={color}>
          {hs.score}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, minWidth: 150 }}>
        <Typography variant='h6' fontWeight={700} color={color}>
          {hs.systemStatus?.replace?.('{label}', label) ?? `System Status: ${label}`}
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          {hs.subtitle}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {chipData.map(chip => (
          <Chip
            key={chip.label}
            label={`${chip.count} ${chip.label}`}
            size='small'
            sx={{
              bgcolor: `${chip.color}18`,
              color: chip.color,
              fontWeight: 700,
              fontSize: '0.72rem',
              height: 24
            }}
          />
        ))}
      </Box>
    </Box>
  )
}

export default HealthScoreBanner
