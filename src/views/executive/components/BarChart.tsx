'use client'

import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface BarChartProps {
  series: { name: string; data: number[] }[]
  categories: string[]
  colors: string[]
  height?: number
  horizontal?: boolean
}

const safe = (v: unknown, d = 0): number => (typeof v === 'number' && !Number.isNaN(v) ? v : d)

const BarChart = ({ series = [], categories = [], colors = [], height = 220, horizontal = true }: BarChartProps) => {
  const theme = useTheme()
  const safeCategories = categories.filter(Boolean)
  const safeColors = colors.filter(Boolean)

  const safeSeries = series
    .filter(s => s && Array.isArray(s.data))
    .map(s => ({
      name: s.name ?? '',
      data: s.data.map(v => safe(v))
    }))

  const hasData = safeSeries.length > 0 && safeSeries.some(s => s.data.some(v => v > 0))

  if (!hasData) {
    return (
      <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant='body2' color='text.disabled'>
          No data available
        </Typography>
      </Box>
    )
  }

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
      foreColor: theme.palette.text.disabled,
      sparkline: { enabled: false },
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: { enabled: true, delay: 100 }
      }
    },
    colors: safeColors,
    plotOptions: {
      bar: {
        horizontal,
        borderRadius: 4,
        columnWidth: '55%',
        barHeight: '65%',
        distributed: safeSeries.length <= 1,
        dataLabels: { position: horizontal ? 'center' : 'top' }
      }
    },
    dataLabels: {
      enabled: true,
      offsetY: horizontal ? 0 : -8,
      offsetX: horizontal ? 6 : 0,
      style: { fontSize: '10px', fontWeight: 700, colors: [theme.palette.text.secondary], fontFamily: 'inherit' },
      formatter: (val: number) => (safe(val) > 0 ? String(safe(val)) : '')
    },
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 4,
      padding: { top: 6, right: 4, bottom: 0, left: 4 }
    },
    xaxis: {
      categories: safeCategories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { fontSize: '10px', fontWeight: 500, colors: theme.palette.text.secondary, fontFamily: 'inherit' } }
    },
    yaxis: {
      labels: {
        style: { fontSize: '10px', fontWeight: 500, colors: theme.palette.text.secondary, fontFamily: 'inherit' },
        formatter: (val: number) => (Number.isInteger(safe(val)) ? String(safe(val)) : '')
      }
    },
    tooltip: {
      enabled: true,
      theme: theme.palette.mode,
      style: { fontSize: '11px', fontFamily: 'inherit' },
      marker: { show: true }
    },
    states: {
      hover: { filter: { type: 'darken', value: 0.12 } },
      active: { filter: { type: 'none' } }
    }
  }

  return (
    <AppReactApexCharts
      type='bar'
      height={height}
      width='100%'
      series={safeSeries}
      options={options}
    />
  )
}

export default BarChart
