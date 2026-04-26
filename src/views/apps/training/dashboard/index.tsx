'use client'

import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

import StatsCards from './components/StatsCards'
import SessionsChart from './components/SessionsChart'
import ProgramsChart from './components/ProgramsChart'
import CertificatesChart from './components/CertificatesChart'
import AttendanceChart from './components/AttendanceChart'
import RatingsSection from './components/RatingsSection'

import type { TrainingStatisticsUI } from '@/services/trainingService'

interface Props {
  statistics: TrainingStatisticsUI
  dictionary: any
}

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

const TrainingDashboard = ({ statistics, dictionary }: Props) => {
  const t = dictionary.training ?? {}

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, pb: 6 }}>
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
        <Box sx={{ position: 'absolute', top: 0, right: 0, opacity: 0.07, pointerEvents: 'none' }}>
          <i className='ri-book-open-line' style={{ fontSize: 180, color: '#fff' }} />
        </Box>
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 3,
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-book-open-line' style={{ fontSize: 32, color: '#fff' }} />
          </Box>
          <Box>
            <Typography
              variant='overline'
              sx={{ color: 'rgba(255,255,255,0.65)', letterSpacing: 3, fontSize: '0.7rem' }}
            >
              {t.hero?.overline ?? 'Human Capability & Culture'}
            </Typography>
            <Typography variant='h3' fontWeight={800} sx={{ color: '#fff', lineHeight: 1.2 }}>
              {t.hero?.title ?? 'Training Management'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5 }}>
              {t.hero?.subtitle ?? 'Programs, sessions, attendance & certifications overview'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── KPI Strip ── */}
      <StatsCards statistics={statistics} dictionary={dictionary} />

      <Divider />

      {/* ── Sessions & Programs ── */}
      <Box>
        <SectionHeader
          icon='ri-calendar-event-line'
          title={t.sections?.sessionsPrograms ?? 'Sessions & Programs'}
          subtitle={t.sections?.sessionsProgramsSub ?? 'Status breakdown and category distribution'}
          color='#008FFB'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <SessionsChart statistics={statistics} dictionary={dictionary} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ProgramsChart statistics={statistics} dictionary={dictionary} />
          </Grid>
        </Grid>
      </Box>

      {/* ── Certificates & Attendance ── */}
      <Box>
        <SectionHeader
          icon='ri-award-line'
          title={t.sections?.certificatesAttendance ?? 'Certificates & Attendance'}
          subtitle={t.sections?.certificatesAttendanceSub ?? 'Certificate distribution and attendance tracking'}
          color='#FEB019'
        />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <CertificatesChart statistics={statistics} dictionary={dictionary} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <AttendanceChart statistics={statistics} dictionary={dictionary} />
          </Grid>
        </Grid>
      </Box>

      {/* ── Ratings ── */}
      <Box>
        <SectionHeader
          icon='ri-star-line'
          title={t.ratings?.title ?? 'Training Ratings'}
          subtitle={t.ratings?.subtitle ?? 'Average ratings from participant feedback'}
          color='#00E396'
        />
        <RatingsSection statistics={statistics} dictionary={dictionary} />
      </Box>
    </Box>
  )
}

export default TrainingDashboard
