'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import ReactApexChart from 'react-apexcharts'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface ProgramsChartProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const ProgramsChart = ({ statistics, dictionary }: ProgramsChartProps) => {
  const categories = statistics.programsByCategory.map(item => item.category)
  const data = statistics.programsByCategory.map(item => item.count)

  const options: any = {
    chart: {
      type: 'bar' as const,
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        borderRadius: 8,
        columnWidth: '60%'
      }
    },
    xaxis: {
      categories,
      labels: {
        style: {
          fontSize: '12px'
        }
      }
    },
    yaxis: {
      title: {
        text: dictionary.training?.charts?.numberOfPrograms || 'Number of Programs'
      }
    },
    colors: ['#3B82F6'],
    dataLabels: {
      enabled: false
    },
    tooltip: {
      y: {
        formatter: (val: number) => val.toString()
      }
    }
  }

  const series = [
    {
      name: dictionary.training?.charts?.programs || 'Programs',
      data
    }
  ]

  return (
    <Card>
      <CardHeader
        title={dictionary.training?.charts?.programsByCategory || 'Programs by Category'}
        subheader={dictionary.training?.charts?.programsDistribution || 'Distribution of programs across categories'}
      />
      <CardContent>
        <ReactApexChart options={options} series={series} type='bar' height={300} />
      </CardContent>
    </Card>
  )
}

export default ProgramsChart
