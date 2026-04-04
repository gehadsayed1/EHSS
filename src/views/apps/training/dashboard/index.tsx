'use client'

// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import StatsCards from './components/StatsCards'
import RatingsSection from './components/RatingsSection'

// Dynamic imports for chart components to avoid SSR issues
import dynamic from 'next/dynamic'

const SessionsChart = dynamic(() => import('./components/SessionsChart'), { ssr: false })
const ProgramsChart = dynamic(() => import('./components/ProgramsChart'), { ssr: false })
const CertificatesChart = dynamic(() => import('./components/CertificatesChart'), { ssr: false })
const AttendanceChart = dynamic(() => import('./components/AttendanceChart'), { ssr: false })

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface TrainingDashboardProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const TrainingDashboard = ({ statistics, dictionary }: TrainingDashboardProps) => {
  return (
    <Grid container spacing={6}>
      {/* Stats Cards */}
      <Grid size={{ xs: 12 }}>
        <StatsCards statistics={statistics} dictionary={dictionary} />
      </Grid>

      {/* Charts Row 1 */}
      <Grid size={{ xs: 12, md: 6 }}>
        <SessionsChart statistics={statistics} dictionary={dictionary} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <ProgramsChart statistics={statistics} dictionary={dictionary} />
      </Grid>

      {/* Charts Row 2 */}
      <Grid size={{ xs: 12, md: 6 }}>
        <CertificatesChart statistics={statistics} dictionary={dictionary} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <AttendanceChart statistics={statistics} dictionary={dictionary} />
      </Grid>

      {/* Ratings Section */}
      <Grid size={{ xs: 12 }}>
        <RatingsSection statistics={statistics} dictionary={dictionary} />
      </Grid>
    </Grid>
  )
}

export default TrainingDashboard
