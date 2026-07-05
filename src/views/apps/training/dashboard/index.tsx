'use client'

import { useRef, useMemo } from 'react'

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
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildTrainingStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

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
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildTrainingStatisticsExcelSheets(statistics), [statistics])

  return (
    <DashboardPrintButton ref={printRef}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 5, pb: 6 }}>
        <DashboardToolbar
          title={t.sections?.dashboardTitle ?? 'Training Dashboard'}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='training-statistics'
        />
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
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
            <SessionsChart statistics={statistics} dictionary={dictionary} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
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
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
            <CertificatesChart statistics={statistics} dictionary={dictionary} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex' }}>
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
    </DashboardPrintButton>
  )
}

export default TrainingDashboard
