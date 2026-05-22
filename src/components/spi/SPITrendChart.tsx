'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import type { SPIRecord } from '@/types/spi'
import { getColorForLevel } from '@/utils/spi'

interface SPITrendChartProps {
  data: SPIRecord[]
  dictionary: Record<string, any>
}

const SPITrendChart = ({ data, dictionary }: SPITrendChartProps) => {
  if (!data || data.length === 0) {
    return (
      <Box className='flex items-center justify-center h-48 text-textSecondary'>
        <Typography variant='body2'>
          {dictionary?.spi?.noHistory || 'No data available'}
        </Typography>
      </Box>
    )
  }

  const chartData = [...data]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(item => ({
      date: item.date ? new Date(item.date).toLocaleDateString() : '',
      value: item.value,
      color: getColorForLevel(item.level)
    }))

  return (
    <Box className='w-full'>
      <Typography variant='subtitle2' className='mb-2 text-textSecondary'>
        {dictionary?.spi?.trend || 'Trend'}
      </Typography>
      <ResponsiveContainer width='100%' height={250}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray='3 3' className='stroke-gray-200' />
          <XAxis
            dataKey='date'
            tick={{ fontSize: 12 }}
            className='text-textSecondary'
          />
          <YAxis tick={{ fontSize: 12 }} className='text-textSecondary' />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--mui-palette-background-paper)',
              border: '1px solid var(--mui-palette-divider)',
              borderRadius: '8px'
            }}
          />
          <Line
            type='monotone'
            dataKey='value'
            stroke='var(--mui-palette-primary-main)'
            strokeWidth={2}
            dot={{ r: 4, fill: 'var(--mui-palette-primary-main)' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  )
}

export default SPITrendChart
