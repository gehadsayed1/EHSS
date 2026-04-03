'use client'

import { Card, CardHeader, CardContent, useTheme } from '@mui/material'

import AppReactApexCharts from '@/libs/styles/AppReactApexCharts'

type Props = {
  labels: string[]
  title: string
  series: number[]
  colors?: string[]
}

let defaultColors = [
  'var(--mui-palette-primary-main)',
  'rgba(var(--mui-palette-primary-mainChannel) / 0.4)',
  'rgba(var(--mui-palette-primary-mainChannel) / 0.1)'
]

export const DonutChart = ({ labels, title, series, colors = defaultColors }: Props) => {
  const theme = useTheme()

  const options: ApexCharts.ApexOptions = {
    chart: { type: 'donut', animations: { enabled: true } },
    colors: colors,
    labels: labels,

    stroke: { width: 0 },
    legend: {
      position: 'bottom',
      offsetY: 6,
      fontSize: '15px',
      markers: { radius: 15, height: 10, width: 10, offsetX: theme.direction === 'rtl' ? 7 : -4 },
      itemMargin: { horizontal: 9 },
      labels: { colors: 'var(--mui-palette-text-secondary)' }
    }
  }

  return (
    <Card>
      <CardHeader title={title} className='pbe-0' />
      <CardContent>
        <AppReactApexCharts type='donut' height={320} options={options} series={series} />
      </CardContent>
    </Card>
  )
}
