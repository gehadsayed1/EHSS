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

const safe = (v: unknown, d = 0): number => (typeof v === 'number' && !Number.isNaN(v) ? v : d)

const DonutChart = ({ series = [], labels = [], colors = [], height = 220 }: DonutChartProps) => {
  const theme = useTheme()
  const hasData = series.some(v => safe(v) > 0)

  if (!hasData) {
    return (
      <Box sx={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant='body2' color='text.disabled'>
          No data available
        </Typography>
      </Box>
    )
  }

  const safeLabels = labels.slice(0, series.length).filter(Boolean)
  const safeColors = colors.filter(Boolean).slice(0, series.length)
  const total = series.reduce((a, b) => a + safe(b), 0)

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
      formatter: (val: number) => (typeof val === 'number' && !Number.isNaN(val) ? `${val.toFixed(1)}%` : ''),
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
        const val = idx >= 0 && idx < series.length ? safe(series[idx]) : 0

        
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
              formatter: (v: string) => (v != null ? String(v) : '0')
            }
          }
        }
      }
    },
    stroke: {
      width: 3,
      colors: [theme.palette.background.paper]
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
        formatter: (val: number) => {
          const v = safe(val)
          const pct = total > 0 ? ((v / total) * 100).toFixed(1) : '0.0'

          
return `${v} (${pct}%)`
        }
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
      series={series}
      options={options}
    />
  )
}

export default DonutChart
