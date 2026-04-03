'use client'

import { Card, CardHeader, CardContent } from '@mui/material'

import AppReactApexCharts from '@/libs/styles/AppReactApexCharts'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  incidents: number
  investigations: number
  inspections: number
}

export const SafetyStatsChart = ({ incidents, investigations, inspections }: Props) => {
  let dictionary = useDictionary()

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      animations: { enabled: true },
      toolbar: {
        show: false
      }
    },
    plotOptions: {
      bar: {
        borderRadius: 1,
        borderRadiusApplication: 'end',
        columnWidth: '50%'
      }
    },
    grid: {
      show: true,
      borderColor: 'var(--mui-palette-divider)',
      xaxis: {
        lines: {
          show: false
        }
      },
      yaxis: {
        lines: {
          show: true
        }
      }
    },
    colors: [
      'var(--mui-palette-primary-main)',
      'rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
      'rgba(var(--mui-palette-primary-mainChannel) / 0.1)'
    ],

    xaxis: {
      categories: dictionary['dashboard'].tasksStatus.categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          colors: Array(dictionary['dashboard'].tasksStatus.categories.length).fill(
            'var(--mui-palette-text-secondary)'
          ),
          fontSize: '15px'
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: ['var(--mui-palette-text-secondary)'],
          fontSize: '15px'
        }
      }
    }
  }

  return (
    <Card>
      <CardHeader title={dictionary['dashboard'].safetyStatistics.title} className='pbe-0' />
      <CardContent>
        <AppReactApexCharts
          type='bar'
          height={280}
          options={options}
          series={[
            {
              name: dictionary['dashboard'].safetyStatistics.title,
              data: [incidents, investigations, inspections]
            }
          ]}
        />
      </CardContent>
    </Card>
  )
}
