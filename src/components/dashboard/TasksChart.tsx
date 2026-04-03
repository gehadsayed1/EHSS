'use client'

import { Card, CardHeader, CardContent, useTheme } from '@mui/material'

import AppReactApexCharts from '@/libs/styles/AppReactApexCharts'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: number
  inProgress: number
  closed: number
}

export const TasksChart = ({ open, inProgress, closed }: Props) => {
  let dictionary = useDictionary()
  const theme = useTheme()

  const options: ApexCharts.ApexOptions = {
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
    legend: {
      show: true,
      position: 'bottom',
      offsetY: 6,
      fontSize: '15px',
      markers: {
        radius: 15,
        height: 10,
        width: 10,
        offsetX: theme.direction === 'rtl' ? 7 : -4
      },
      itemMargin: { horizontal: 9 },
      labels: { colors: 'var(--mui-palette-primary-main)' }
    },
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
      <CardHeader title={dictionary['dashboard'].tasksStatus.title} className='pbe-0' />
      <CardContent>
        <AppReactApexCharts
          type='bar'
          height={280}
          options={options}
          series={[
            {
              name: dictionary['dashboard'].tasksStatus.name,
              data: [open, inProgress, closed]
            }
          ]}
        />
      </CardContent>
    </Card>
  )
}
