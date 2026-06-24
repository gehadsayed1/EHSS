'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'

interface StatLabels {
  total?: string
  open?: string
  inProgress?: string
  completed?: string
  overdue?: string
}

interface Props {
  taskSummary: UnifiedTaskSummary | null
  title?: string
  subtitle?: string
  labels?: StatLabels
  icon?: string
  gradient?: string
}

const DEFAULT_LABELS: StatLabels = {
  total: 'Total',
  open: 'Open',
  inProgress: 'In Progress',
  completed: 'Completed',
  overdue: 'Overdue'
}

const CARDS_CONFIG = [
  { key: 'total' as const, icon: 'ri-list-check', color: '#1E88E5' },
  { key: 'open' as const, icon: 'ri-folder-open-line', color: '#775DD0' },
  { key: 'inProgress' as const, icon: 'ri-time-line', color: '#FEB019' },
  { key: 'completed' as const, icon: 'ri-check-double-line', color: '#00E396' },
  { key: 'overdue' as const, icon: 'ri-alarm-warning-line', color: '#FF4560' }
]

export default function TaskSummaryWidget({
  taskSummary,
  title = 'Quick Overview',
  subtitle = 'My Tasks',
  labels,
  icon = 'ri-radar-line',
  gradient = 'linear-gradient(90deg, #1E88E5, #8C57FF, #FEB019)'
}: Props) {
  if (!taskSummary) return null

  const mergedLabels = { ...DEFAULT_LABELS, ...labels }

  const values: Record<string, number> = {
    total: taskSummary.total ?? 0,
    open: taskSummary.open ?? 0,
    inProgress: taskSummary.inProgress ?? 0,
    completed: taskSummary.completed ?? 0,
    overdue: taskSummary.overdue ?? 0
  }

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '20px',
        overflow: 'hidden',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: gradient
        }
      }}
    >
      <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 }, '&:last-child': { pb: { xs: 3, sm: 4, md: 5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #1E88E5, #005CB8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px #1E88E540'
            }}
          >
            <i className={icon} style={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {title}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {subtitle}
            </Typography>
          </Box>
        </Box>
        <Grid container spacing={2}>
          {CARDS_CONFIG.map(({ key, icon: cardIcon, color }) => (
            <Grid key={key} size={{ xs: 12, sm: 6, md: 2.4 }}>
              <ModuleStatCard
                label={mergedLabels[key] ?? key}
                value={values[key]}
                icon={cardIcon}
                color={color}
                loading={false}
              />
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}
