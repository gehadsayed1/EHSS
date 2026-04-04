'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import ReactApexChart from 'react-apexcharts'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface AttendanceChartProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const AttendanceChart = ({ statistics, dictionary }: AttendanceChartProps) => {
  const options: any = {
    chart: {
      type: 'pie' as const
    },
    labels: [
      dictionary.training?.attendance?.present || 'Present',
      dictionary.training?.attendance?.absent || 'Absent'
    ],
    colors: ['#10B981', '#EF4444'],
    dataLabels: {
      enabled: true,
      formatter: (val: number, opts: any) => {
        const total = statistics.attendance.present + statistics.attendance.absent
        const percentage = ((val / total) * 100).toFixed(1)
        return `${percentage}%`
      }
    },
    legend: {
      position: 'bottom'
    },
    tooltip: {
      y: {
        formatter: (val: number) => {
          const total = statistics.attendance.present + statistics.attendance.absent
          const percentage = ((val / total) * 100).toFixed(1)
          return `${val} (${percentage}%)`
        }
      }
    }
  }

  const series = [statistics.attendance.present, statistics.attendance.absent]

  return (
    <Card>
      <CardHeader
        title={dictionary.training?.charts?.attendanceOverview || 'Attendance Overview'}
        subheader={dictionary.training?.charts?.attendanceDistribution || 'Present vs Absent distribution'}
      />
      <CardContent>
        <ReactApexChart options={options} series={series} type='pie' height={300} />
      </CardContent>
    </Card>
  )
}

export default AttendanceChart
