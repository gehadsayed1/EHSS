'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import ReactApexChart from 'react-apexcharts'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface CertificatesChartProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const CertificatesChart = ({ statistics, dictionary }: CertificatesChartProps) => {
  const categories = statistics.certificatesByProgram.map(item => item.programName)
  const data = statistics.certificatesByProgram.map(item => item.count)

  const options: any = {
    chart: {
      type: 'bar' as const,
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        borderRadius: 4,
        horizontal: true,
        barHeight: '60%'
      }
    },
    xaxis: {
      categories,
      title: {
        text: dictionary.training?.charts?.numberOfCertificates || 'Number of Certificates'
      }
    },
    yaxis: {
      labels: {
        style: {
          fontSize: '12px'
        }
      }
    },
    colors: ['#10B981'],
    dataLabels: {
      enabled: false
    },
    tooltip: {
      x: {
        formatter: (val: string) => val
      },
      y: {
        formatter: (val: number) => val.toString()
      }
    }
  }

  const series = [
    {
      name: dictionary.training?.charts?.certificates || 'Certificates',
      data
    }
  ]

  return (
    <Card>
      <CardHeader
        title={dictionary.training?.charts?.certificatesByProgram || 'Certificates by Program'}
        subheader={dictionary.training?.charts?.certificatesDistribution || 'Distribution of certificates by program'}
      />
      <CardContent>
        <ReactApexChart options={options} series={series} type='bar' height={300} />
      </CardContent>
    </Card>
  )
}

export default CertificatesChart
