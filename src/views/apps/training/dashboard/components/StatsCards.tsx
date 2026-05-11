'use client'

import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'

import type { TrainingStatisticsUI } from '@/services/trainingService'

interface Props {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0)

interface StatCardProps {
  title: string
  value: number | string
  icon: string
  color: string
  gradient: string
  sub?: string
  progress?: { value: number; total: number }
}

const StatCard = ({ title, value, icon, color, gradient, sub, progress }: StatCardProps) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid',
      borderColor: 'divider',
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.15s',
      '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
    }}
  >
    <Box sx={{ height: 4, background: gradient }} />
    <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
      <i className={icon} style={{ fontSize: 80, color }} />
    </Box>
    <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 2.5 } }}>
      <Box sx={{ flex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: progress ? 1.5 : 0 }}>
          <Avatar
            sx={{
              width: 46,
              height: 46,
              borderRadius: '12px',
              background: gradient,
              boxShadow: `0 6px 16px ${color}35`,
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: 22, color: '#fff' }} />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='h4' fontWeight={900} lineHeight={1.1}>
              {value}
            </Typography>
            <Typography variant='caption' color='text.secondary' fontWeight={500} noWrap>
              {title}
            </Typography>
            {sub && (
              <Typography variant='caption' fontWeight={700} sx={{ display: 'block', color }}>
                {sub}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
      {progress && (
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
            <Typography variant='caption' color='text.secondary'>
              {title}
            </Typography>
            <Typography variant='caption' fontWeight={700} color={color}>
              {pct(progress.value, progress.total)}%
            </Typography>
          </Box>
          <LinearProgress
            variant='determinate'
            value={pct(progress.value, progress.total)}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: 'action.hover',
              '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
            }}
          />
        </Box>
      )}
    </CardContent>
  </Card>
)

const StatsCards = ({ statistics, dictionary }: Props) => {
  const t = dictionary.training?.stats ?? {}

  const cards: StatCardProps[] = [
    {
      title: t.totalPrograms ?? 'Total Programs',
      value: statistics.totalPrograms,
      icon: 'ri-book-2-line',
      color: '#8C57FF',
      gradient: 'linear-gradient(135deg,#8C57FF,#A379FF)',
      sub: `${statistics.activePrograms} ${t.activePrograms ?? 'active'}`
    },
    {
      title: t.totalSessions ?? 'Total Sessions',
      value: statistics.totalSessions,
      icon: 'ri-calendar-event-line',
      color: '#008FFB',
      gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)',
      sub: `${statistics.sessionsStatus.completed} ${t.completedSessions ?? 'completed'}`
    },
    {
      title: t.attendanceRate ?? 'Attendance Rate',
      value: `${Math.round(statistics.attendanceRate)}%`,
      icon: 'ri-user-follow-line',
      color: '#00E396',
      gradient: 'linear-gradient(135deg,#00E396,#34D399)',
      progress: { value: statistics.attendanceRate, total: 100 }
    },
    {
      title: t.totalCertificates ?? 'Total Certificates',
      value: statistics.totalCertificates,
      icon: 'ri-award-line',
      color: '#FEB019',
      gradient: 'linear-gradient(135deg,#FEB019,#FFD166)'
    },
    {
      title: t.expiringCertificates ?? 'Expiring Certificates',
      value: statistics.expiringCertificates,
      icon: 'ri-alert-line',
      color: '#FF4560',
      gradient: 'linear-gradient(135deg,#FF4560,#FF7B8A)'
    },
    {
      title: t.activePrograms ?? 'Active Programs',
      value: statistics.activePrograms,
      icon: 'ri-play-circle-line',
      color: '#00B8A9',
      gradient: 'linear-gradient(135deg,#00B8A9,#2DD4BF)',
      progress: { value: statistics.activePrograms, total: statistics.totalPrograms }
    }
  ]

  return (
    <Grid container spacing={3}>
      {cards.map(c => (
        <Grid key={c.title} size={{ xs: 12, sm: 6, md: 4, lg: 2 }} sx={{ display: 'flex' }}>
          <StatCard {...c} />
        </Grid>
      ))}
    </Grid>
  )
}

export default StatsCards
