'use client'

import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface GaugeChartProps {
  value: number
  total: number
  label: string
  color: string
  height?: number
}

const GaugeChart = ({ value, total, label, color, height = 220 }: GaugeChartProps) => {
  const theme = useTheme()
  const safeValue = typeof value === 'number' && !Number.isNaN(value) ? value : 0
  const safeTotal = typeof total === 'number' && !Number.isNaN(total) && total > 0 ? total : 1
  const percentage = Math.min(100, Math.round((safeValue / safeTotal) * 100))

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'radialBar',
      sparkline: { enabled: true },
      foreColor: theme.palette.text.disabled,
      animations: {
        enabled: true,
        easing: 'easeinout',
        speed: 1000,
        animateGradually: { enabled: true, delay: 150 },
        dynamicAnimation: { enabled: true, speed: 350 }
      }
    },
    colors: [color],
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 135,
        hollow: {
          size: '55%',
          background: theme.palette.background.paper
        },
        track: {
          background: `${color}18`,
          strokeWidth: '100%',
          margin: 0
        },
        dataLabels: {
          show: true,
          name: {
            show: true,
            fontSize: '13px',
            fontWeight: 600,
            color: theme.palette.text.secondary,
            offsetY: 32,
            fontFamily: 'inherit'
          },
          value: {
            show: true,
            fontSize: '32px',
            fontWeight: 900,
            color: theme.palette.text.primary,
            offsetY: -16,
            fontFamily: 'inherit',
            formatter: () => `${percentage}%`
          }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.5,
        gradientToColors: [color],
        inverseColors: false,
        opacityFrom: 1,
        opacityTo: 0.85,
        stops: [0, 100]
      }
    },
    stroke: { lineCap: 'round' },
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } }
    }
  }

  return (
    <Box sx={{ textAlign: 'center', position: 'relative' }}>
      <AppReactApexCharts
        type='radialBar'
        height={height}
        width='100%'
        series={[percentage]}
        options={options}
      />
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ display: 'block', mt: -2, fontWeight: 500, fontSize: '0.72rem' }}
      >
        {label} — {safeValue}/{safeTotal}
      </Typography>
    </Box>
  )
}

export default GaugeChart
