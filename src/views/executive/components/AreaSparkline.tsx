'use client'

import dynamic from 'next/dynamic'

import { useTheme } from '@mui/material/styles'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

interface AreaSparklineProps {
  /** Array of numeric data points */
  data: number[]
  color: string
  height?: number
}

/**
 * A minimal area sparkline — used as a background trend accent in KPI cards.
 */
const AreaSparkline = ({ data = [], color, height = 50 }: AreaSparklineProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const safeData = data.filter(v => typeof v === 'number' && !Number.isNaN(v))
  if (safeData.length < 2) return null

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: 'area',
      sparkline: { enabled: true },
      background: 'transparent',
      animations: { enabled: true, easing: 'easeinout', speed: 700 }
    },
    colors: [color],
    fill: {
      type: 'gradient',
      gradient: {
        shade: isDark ? 'dark' : 'light',
        type: 'vertical',
        shadeIntensity: 0.4,
        gradientToColors: [color],
        opacityFrom: 0.45,
        opacityTo: 0.02,
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: 2 },
    tooltip: { enabled: false },
    yaxis: { min: 0 }
  }

  return <AppReactApexCharts type='area' height={height} width='100%' series={[{ data: safeData }]} options={options} />
}

export default AreaSparkline
