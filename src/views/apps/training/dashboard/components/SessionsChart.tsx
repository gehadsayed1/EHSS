'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import ReactApexChart from 'react-apexcharts'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface SessionsChartProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const SessionsChart = ({ statistics, dictionary }: SessionsChartProps) => {
  const options: any = {
    chart: {
      type: 'donut' as const
    },
    labels: [
      dictionary.training?.sessions?.completed || 'Completed',
      dictionary.training?.sessions?.inProgress || 'In Progress',
      dictionary.training?.sessions?.scheduled || 'Scheduled',
      dictionary.training?.sessions?.cancelled || 'Cancelled'
    ],
    colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
    dataLabels: {
      enabled: true
    },
    legend: {
      position: 'bottom'
    },
    plotOptions: {
      pie: {
        donut: {
          size: '70%'
        }
      }
    }
  }

  const series = [
    statistics.sessionsStatus.completed,
    statistics.sessionsStatus.inProgress,
    statistics.sessionsStatus.scheduled,
    statistics.sessionsStatus.cancelled
  ]

  return (
    <Card>
      <CardHeader
        title={dictionary.training?.charts?.sessionsStatus || 'Sessions Status'}
        subheader={dictionary.training?.charts?.sessionsByStatus || 'Sessions by status'}
      />
      <CardContent>
        <ReactApexChart options={options} series={series} type='donut' height={300} />
      </CardContent>
    </Card>
  )
}

export default SessionsChart
