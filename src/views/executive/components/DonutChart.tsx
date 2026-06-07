'use client'

import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface DonutChartProps {
  series: number[]
  labels: string[]
  colors: string[]
  height?: number
}

const DonutChart = ({ series = [], labels = [], colors = [], height = 220 }: DonutChartProps) => {
  const theme = useTheme()
  const safeSeries = series.filter(v => typeof v === 'number' && !Number.isNaN(v))
  const hasData = safeSeries.length > 0 && safeSeries.some(v => v > 0)

  if (!hasData) {
    return (
      <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant='body2' color='text.disabled'>
          No data available
        </Typography>
      </Box>
    )
  }

  const safeLabels = labels.slice(0, safeSeries.length)
  const safeColors = colors.length >= safeSeries.length ? colors.slice(0, safeSeries.length) : colors
  const total = safeSeries.reduce((a, b) => a + b, 0)

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'donut',
      sparkline: { enabled: false },
      foreColor: theme.palette.text.disabled,
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 800,
        animateGradually: { enabled: true, delay: 150 }
      }
    },
    colors: safeColors,
    labels: safeLabels,
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${val.toFixed(1)}%`,
      dropShadow: { enabled: true, top: 1, left: 1, blur: 2, color: '#000', opacity: 0.15 },
      style: { fontSize: '11px', fontWeight: 700, fontFamily: 'inherit' }
    },
    legend: {
      position: 'bottom',
      horizontalAlign: 'center',
      fontSize: '11px',
      fontWeight: 500,
      labels: { colors: theme.palette.text.secondary },
      itemMargin: { horizontal: 8, vertical: 3 },
      markers: { width: 10, height: 10, radius: 5, offsetX: 0 },
      formatter: (legendName: string) => {
        const idx = safeLabels.indexOf(legendName)
        const val = idx >= 0 && idx < safeSeries.length ? safeSeries[idx] : 0

        
return `${legendName}: <strong>${val}</strong>`
      }
    },
    plotOptions: {
      pie: {
        expandOnClick: true,
        donut: {
          size: '58%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '13px',
              fontWeight: 600,
              color: theme.palette.text.secondary,
              offsetY: 4
            },
            value: {
              show: true,
              fontSize: '22px',
              fontWeight: 900,
              color: theme.palette.text.primary,
              offsetY: -18,
              formatter: (v: string) => v
            }
          }
        }
      }
    },
    stroke: {
      width: 3,
      colors: [theme.palette.background.paper]
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        gradientToColors: safeColors.map(c => c),
        stops: [0, 100]
      }
    },
    states: {
      hover: { filter: { type: 'darken', value: 0.1 } },
      active: { filter: { type: 'none' } }
    },
    tooltip: {
      enabled: true,
      theme: theme.palette.mode,
      style: { fontSize: '12px', fontFamily: 'inherit' },
      y: {
        formatter: (val: number) => `${val} (${total > 0 ? ((val / total) * 100).toFixed(1) : 0}%)`
      }
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          legend: { position: 'bottom', fontSize: '10px', itemMargin: { horizontal: 5, vertical: 2 } },
          plotOptions: { pie: { donut: { labels: { value: { fontSize: '18px' }, name: { fontSize: '11px' } } } } }
        }
      }
    ]
  }

  return (
    <AppReactApexCharts
      type='donut'
      height={height}
      width='100%'
      series={safeSeries}
      options={options}
    />
  )
}

export default DonutChart
