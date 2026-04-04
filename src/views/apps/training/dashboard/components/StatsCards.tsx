// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import CardStatVertical from '@components/card-statistics/Vertical'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface StatsCardsProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const StatsCards = ({ statistics, dictionary }: StatsCardsProps) => {
  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={statistics.totalPrograms.toString()}
          title={dictionary.training?.stats?.totalPrograms || 'Total Programs'}
          avatarIcon='ri-book-2-line'
          avatarColor='primary'
          subtitle=''
          trendNumber=''
        />
      </Grid>
      
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={statistics.activePrograms.toString()}
          title={dictionary.training?.stats?.activePrograms || 'Active Programs'}
          avatarIcon='ri-play-circle-line'
          avatarColor='success'
          subtitle=''
          trendNumber=''
        />
      </Grid>
      
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={statistics.totalSessions.toString()}
          title={dictionary.training?.stats?.totalSessions || 'Total Sessions'}
          avatarIcon='ri-calendar-event-line'
          avatarColor='info'
          subtitle=''
          trendNumber=''
        />
      </Grid>
      
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={`${statistics.attendanceRate}%`}
          title={dictionary.training?.stats?.attendanceRate || 'Attendance Rate'}
          avatarIcon='ri-user-follow-line'
          avatarColor='warning'
          subtitle=''
          trendNumber=''
        />
      </Grid>
      
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={statistics.totalCertificates.toString()}
          title={dictionary.training?.stats?.totalCertificates || 'Total Certificates'}
          avatarIcon='ri-award-line'
          avatarColor='secondary'
          subtitle=''
          trendNumber=''
        />
      </Grid>
      
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <CardStatVertical
          stats={statistics.expiringCertificates.toString()}
          title={dictionary.training?.stats?.expiringCertificates || 'Expiring Certificates'}
          avatarIcon='ri-alert-line'
          avatarColor='error'
          subtitle=''
          trendNumber=''
        />
      </Grid>
    </Grid>
  )
}

export default StatsCards
