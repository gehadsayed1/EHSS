'use client'

import { useState, useEffect, useRef, useMemo } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Package, AlertTriangle, Users, Activity } from 'lucide-react'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'

import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

import type { FirstAidStatistics } from '@/services/firstAidService'
import { getStatistics } from '@/services/firstAidService'
import { getSites, type Site } from '@/services/sitesService'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import DashboardToolbar from '@/components/shared/DashboardToolbar'
import { buildFirstAidStatisticsExcelSheets } from '@/utils/dashboardExcelSheets'

const StatCard = ({
  label,
  value,
  icon: Icon,
  color
}: {
  label: string
  value: number | string
  icon: React.ElementType
  color: string
}) => (
  <Card sx={{ boxShadow: 0 }}>
    <CardContent className='flex items-center gap-4'>
      <div className={`flex items-center justify-center w-12 h-12 rounded-full ${color}`}>
        <Icon className='w-6 h-6 text-white' />
      </div>
      <div>
        <Typography variant='h5' className='font-bold'>
          {value}
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          {label}
        </Typography>
      </div>
    </CardContent>
  </Card>
)

const FirstAidDashboard = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']

  const [stats, setStats] = useState<FirstAidStatistics | null>(null)
  const [sites, setSites] = useState<Site[]>([])
  const printRef = useRef<DashboardPrintButtonHandle>(null)
  const excelSheets = useMemo(() => buildFirstAidStatisticsExcelSheets(stats), [stats])

  useEffect(() => {
    getStatistics().then(setStats).catch(() => setStats(null))
    getSites().then(setSites).catch(() => setSites([]))
  }, [])

  const locationNameMap = sites.reduce<Record<string, string>>((acc, site) => {
    acc[site.nameAr] = site.name
    acc[site.name] = site.name

    return acc
  }, {})

  const locationNameArMap = sites.reduce<Record<string, string>>((acc, site) => {
    acc[site.name] = site.nameAr
    acc[site.nameAr] = site.nameAr

    return acc
  }, {})

  const s = stats

  if (!hasPermission(PERMISSIONS.FIRST_AID.MANAGE)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.view_dashboard}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <DashboardPrintButton ref={printRef}>
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
            { 'border-ie': settings.skin === 'bordered' }
          )}
        >
          <div className='flex flex-1 flex-col'>
            {/* Toolbar */}
            <DashboardToolbar
              title={t.dashboard.title}
              printRef={printRef}
              excelSheets={excelSheets}
              filename='first-aid-statistics'
              primaryColor='#8C57FF'
            />
  
            <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)] no-print'>
              <div className='flex justify-end items-center gap-2'>
                <Button
                  variant='contained'
                  onClick={() => router.push(`/${locale}/first-aid/boxes`)}
                  startIcon={<HeartPulse size={16} />}
                >
                  {t.boxes.title}
                </Button>
                <Button
                  variant='outlined'
                  color='error'
                  onClick={() => router.push(`/${locale}/first-aid/alerts`)}
                  startIcon={<AlertTriangle size={16} />}
                >
                  {t.alerts.title}
                </Button>
              </div>
            </div>

          <div className='p-6 pt-0 flex flex-col gap-6'>
            {/* Boxes Section */}
            <div>
              <Typography variant='h6' className='mb-3 flex items-center gap-2'>
                <HeartPulse size={20} />
                {t.boxes.title}
              </Typography>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <StatCard
                    label={t.dashboard.total_boxes}
                    value={s?.totalBoxes ?? 0}
                    icon={HeartPulse}
                    color='bg-[var(--mui-palette-primary-main)]'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <StatCard
                    label={t.dashboard.active_boxes}
                    value={s?.activeBoxes ?? 0}
                    icon={Activity}
                    color='bg-[var(--mui-palette-success-main)]'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                  <StatCard
                    label={t.dashboard.inactive_boxes}
                    value={s?.inactiveBoxes ?? 0}
                    icon={HeartPulse}
                    color='bg-[var(--mui-palette-text-disabled)]'
                  />
                </Grid>
              </Grid>
            </div>

            <Divider />

            {/* Items Section */}
            <div>
              <Typography variant='h6' className='mb-3 flex items-center gap-2'>
                <Package size={20} />
                {t.items.title}
              </Typography>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <StatCard
                    label={t.dashboard.total_items}
                    value={s?.totalItems ?? 0}
                    icon={Package}
                    color='bg-[var(--mui-palette-info-main)]'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <StatCard
                    label={t.dashboard.low_stock_items}
                    value={s?.lowStockItems ?? 0}
                    icon={AlertTriangle}
                    color='bg-[var(--mui-palette-warning-main)]'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <StatCard
                    label={t.dashboard.expired_items}
                    value={s?.expiredItems ?? 0}
                    icon={AlertTriangle}
                    color='bg-[var(--mui-palette-error-main)]'
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <StatCard
                    label={t.dashboard.expiring_soon}
                    value={s?.expiringSoonItems ?? 0}
                    icon={AlertTriangle}
                    color='bg-[var(--mui-palette-warning-light)]'
                  />
                </Grid>
              </Grid>
            </div>

            <Divider />

            {/* Usages & Alerts */}
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='h6' className='mb-3 flex items-center gap-2'>
                  <Users size={20} />
                  {t.usage.history_title}
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 6 }}>
                    <StatCard
                      label={t.dashboard.total_usages}
                      value={s?.totalUsages ?? 0}
                      icon={Activity}
                      color='bg-[var(--mui-palette-primary-light)]'
                    />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <StatCard
                      label={t.dashboard.employee_usages}
                      value={s?.employeeUsages ?? 0}
                      icon={Users}
                      color='bg-[var(--mui-palette-info-main)]'
                    />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <StatCard
                      label={t.dashboard.external_usages}
                      value={s?.externalUsages ?? 0}
                      icon={Users}
                      color='bg-[var(--mui-palette-secondary-main)]'
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='h6' className='mb-3 flex items-center gap-2'>
                  <AlertTriangle size={20} />
                  {t.alerts.title}
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 6 }}>
                    <StatCard
                      label={t.dashboard.active_alerts}
                      value={s?.activeAlerts ?? 0}
                      icon={AlertTriangle}
                      color='bg-[var(--mui-palette-error-main)]'
                    />
                  </Grid>
                </Grid>

                {s && (
                  <Card sx={{ boxShadow: 0, mt: 2 }}>
                    <CardHeader title={t.dashboard.alerts_by_type} />
                    <CardContent>
                      {Object.entries(s.alertsByType).map(([type, count]) => {
                        const alertTypeKeyMap: Record<string, 'LowStock' | 'Expiring' | 'Expired'> = {
                          LowStock: 'LowStock', 'نقص في الكمية': 'LowStock', 'Low Stock': 'LowStock',
                          Expiring: 'Expiring', 'على وشك الانتهاء': 'Expiring', 'Expiring Soon': 'Expiring',
                          Expired: 'Expired', 'منتهي الصلاحية': 'Expired'
                        }
                        
                        const key = alertTypeKeyMap[type]
                        const label = key ? t.alerts.types[key] : type

                        return (
                          <div key={type} className='flex justify-between items-center py-1'>
                            <Typography variant='body2'>{label}</Typography>
                            <Typography className='font-medium'>{count}</Typography>
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                )}
              </Grid>
            </Grid>

            {/* Boxes by Location */}
            {s && Object.keys(s.boxesByLocation).length > 0 && (
              <Card sx={{ boxShadow: 0 }}>
                <CardHeader title={t.dashboard.boxes_by_location} />
                <CardContent>
                  <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
                    {Object.entries(s.boxesByLocation).map(([location, count]) => {
                      const label = locale === 'ar'
                        ? (locationNameArMap[location] || location)
                        : (locationNameMap[location] || location)

                      return (
                        <div key={location} className='flex justify-between items-center p-3 border rounded-lg'>
                          <Typography variant='body2'>{label}</Typography>
                          <Typography className='font-bold text-primary'>{count}</Typography>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
    </DashboardPrintButton>
  )
}

export default FirstAidDashboard
