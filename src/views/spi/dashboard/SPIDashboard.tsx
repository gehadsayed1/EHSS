'use client'

import { useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getColorForLevel, mapAPILevel } from '@/utils/spi'
import SPIHistoryTable from '@/components/spi/SPIHistoryTable'
import SPIStatusBadge from '@/components/spi/SPIStatusBadge'
import SPIErrorAlert from '@/components/spi/SPIErrorAlert'
import { useSPIDashboardData } from '@/hooks/spi'
import type { SPIRecord, KPILevel, SPIType } from '@/types/spi'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildSPIStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

const SPI_MODULES: { type: SPIType; icon: string; route: string }[] = [
  { type: 'accident-rate', icon: 'ri-bar-chart-line', route: '/spi/accident-rate' },
  { type: 'ltir', icon: 'ri-health-book-line', route: '/spi/ltir' },
  { type: 'ltifr', icon: 'ri-line-chart-line', route: '/spi/ltifr' },
  { type: 'accident-cost-rate', icon: 'ri-money-dollar-circle-line', route: '/spi/accident-cost-rate' }
]

const typeToBackendKey: Record<SPIType, string> = {
  'accident-rate': 'AccidentRate',
  ltir: 'LTIR',
  ltifr: 'LTIFR',
  'accident-cost-rate': 'AccidentCostRate'
}

const SPIDashboard = () => {
  const dictionary = useDictionary()
  const router = useRouter()
  const { lang: locale } = useParams()
  const { history, statistics, loading, error } = useSPIDashboardData()

  const recentCalculations = useMemo(() => {
    const arr = Array.isArray(history) ? history : []

    return [...arr]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)
  }, [history])

  const excelSheets = useMemo(() => buildSPIStatisticsExcelSheets(Array.isArray(history) ? history : []), [history])

  const t = (dictionary as any)?.spi || {}

  return (
    <Box>
      <DashboardToolbar
        title={t.title || 'Service Performance Indicators'}
        subtitle={t.dashboard || 'SPI Dashboard'}
        excelSheets={excelSheets}
        filename='spi-statistics'
      />

      {error && <SPIErrorAlert message={error} dictionary={dictionary} onRetry={() => window.location.reload()} />}

      <Grid container spacing={4}>
        {SPI_MODULES.map(mod => {
          const bk = typeToBackendKey[mod.type]
          const latest = statistics?.latestByType?.[bk]
          const lastRecord: SPIRecord | null = latest
            ? { id: 0, name: '', date: '', value: latest.value, level: mapAPILevel(latest.level), type: mod.type }
            : null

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
  )
}

export default SPIDashboard
