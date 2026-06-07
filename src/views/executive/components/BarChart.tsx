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

const BarChart = ({ series = [], categories = [], colors = [], height = 220, horizontal = true }: BarChartProps) => {
  const theme = useTheme()

  const safeSeries = series
    .filter(s => s && Array.isArray(s.data))
    .map(s => ({
      ...s,
      data: s.data.map(v => (typeof v === 'number' && !Number.isNaN(v) ? v : 0))
    }))

  const hasData = safeSeries.length > 0 && safeSeries.some(s => s.data.some(v => v > 0))
  const safeCategories = categories.slice(0, Math.max(...safeSeries.map(s => s.data.length), 0))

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
    colors,
    plotOptions: {
      bar: {
        horizontal,
        borderRadius: 6,
        borderRadiusApplication: 'end',
        columnWidth: '50%',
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
      formatter: (val: number) => (val > 0 ? String(val) : '')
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
        formatter: (val: number) => (Number.isInteger(val) ? String(val) : '')
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        gradientToColors: colors.map(c => c),
        stops: [0, 100],
        opacityFrom: 0.9,
        opacityTo: 0.6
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
