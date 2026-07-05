'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getColorForLevel } from '@/utils/spi'
import SPIHistoryTable from '@/components/spi/SPIHistoryTable'
import SPIStatusBadge from '@/components/spi/SPIStatusBadge'
import type { SPIRecord, KPILevel, SPIType } from '@/types/spi'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildSPIStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

const SPI_MODULES: { type: SPIType; icon: string; route: string }[] = [
  { type: 'accident-rate', icon: 'ri-bar-chart-line', route: '/spi/accident-rate' },
  { type: 'ltir', icon: 'ri-health-book-line', route: '/spi/ltir' },
  { type: 'ltifr', icon: 'ri-line-chart-line', route: '/spi/ltifr' },
  { type: 'accident-cost-rate', icon: 'ri-money-dollar-circle-line', route: '/spi/accident-cost-rate' }
]

const getStoredHistory = (): SPIRecord[] => {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem('spiHistory')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

const SPIDashboard = () => {
  const dictionary = useDictionary()
  const router = useRouter()
  const { lang: locale } = useParams()
  const [history, setHistory] = useState<SPIRecord[]>([])
  const [loading, setLoading] = useState(true)
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildSPIStatisticsExcelSheets(null), [])

  useEffect(() => {
    setHistory(getStoredHistory())
    setLoading(false)
  }, [])

  const recentCalculations = [...history]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  const t = (dictionary as any)?.spi || {}

  return (
    <DashboardPrintButton ref={printRef}>
      <Box>
        <DashboardToolbar
          title={t.title || 'Service Performance Indicators'}
          subtitle={t.dashboard || 'SPI Dashboard'}
          printRef={printRef}
          excelSheets={excelSheets}
          filename='spi-statistics'
        />

      <Grid container spacing={4}>
        {SPI_MODULES.map(mod => {
          const lastRecord = history
            .filter(r => r.type === mod.type)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]

          return (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={mod.type}>
              <Card
                className='cursor-pointer hover:shadow-lg transition-shadow'
                onClick={() => router.push(`/${locale}${mod.route}`)}
              >
                <CardContent>
                  <Box className='flex items-center justify-between mb-3'>
                    <i className={`${mod.icon} text-2xl text-primary`} />
                    {lastRecord && (
                      <SPIStatusBadge level={lastRecord.level} dictionary={dictionary} />
                    )}
                  </Box>
                  <Typography variant='h5' className='mb-1 font-semibold'>
                    {t[mod.type.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] || mod.type}
                  </Typography>
                  {loading ? (
                    <Skeleton width={80} height={32} />
                  ) : lastRecord ? (
                    <Box className='flex items-baseline gap-1'>
                      <Typography
                        variant='h6'
                        className='font-bold'
                        sx={{ color: getColorForLevel(lastRecord.level) }}
                      >
                        {lastRecord.value.toFixed(2)}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant='body2' className='text-textSecondary'>
                      {t.noHistory || 'No data'}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )
        })}

        <Grid size={{ xs: 12 }}>
          <Card>
            <CardContent>
              <Typography variant='subtitle2' className='mb-3 text-textSecondary'>
                {t.history || 'History'}
              </Typography>
              <SPIHistoryTable records={recentCalculations} dictionary={dictionary} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
    </DashboardPrintButton>
  )
}

export default SPIDashboard
