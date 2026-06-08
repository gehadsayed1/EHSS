'use client'

import dynamic from 'next/dynamic'

import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface RadialKpiChartProps {
  /** Percentage 0–100 */
  percentage: number
  color: string
  height?: number
}

const RadialKpiChart = ({ percentage, color, height = 60 }: RadialKpiChartProps) => {
  const theme = useTheme()
  const pct = Math.max(0, Math.min(100, Math.round(percentage)))

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'radialBar',
      sparkline: { enabled: true },
      background: 'transparent',
      animations: { enabled: true, easing: 'easeinout', speed: 600 }
    },
    colors: [color],
    plotOptions: {
      radialBar: {
        startAngle: -135,
        endAngle: 135,
        hollow: { size: '50%', background: 'transparent' },
        track: {
          background: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
          strokeWidth: '100%'
        },
        dataLabels: {
          show: true,
          value: {
            show: true,
            offsetY: 4,
            fontSize: '11px',
            fontWeight: 800,
            fontFamily: 'inherit',
            color: color,
            formatter: () => `${pct}%`
          },
          name: { show: false }
        }
      }
    },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'horizontal',
        shadeIntensity: 0.3,
        gradientToColors: [`${color}AA`],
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

  return <AppReactApexCharts type='radialBar' height={height} width={height} series={[pct]} options={options} />
}

export default RadialKpiChart
