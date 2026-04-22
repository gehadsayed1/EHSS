'use client'

import { useEffect, useState } from 'react'

import dynamic from 'next/dynamic'

import { useParams } from 'next/navigation'

import { Box, Card, CardContent, CardHeader, Grid, Skeleton, Typography, useTheme, Button, Dialog, DialogContent, IconButton, CircularProgress, Tooltip, ButtonBase } from '@mui/material'

import type { ApexOptions } from 'apexcharts'

import { createPortal } from 'react-dom'

import Link from '@/components/Link'
import IncidentForm from '@/views/incidents/IncidentForm'

import { getIncidentStatistics } from '@/services/incident/core'
import { getIncidentCauses, type IncidentCause } from '@/services/incident/lookupService'
import type { IncidentStatistics } from '@/types/incidents'
import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdf } from '@/utils/exportToPdf'
import DashboardReportTemplate from '@/components/reports/DashboardReportTemplate'

const AppReactApexCharts = dynamic(() => import('@/libs/styles/AppReactApexCharts'), { ssr: false })

// ─── Stat Card ───────────────────────────────────────────────────────────────

type StatCardProps = {
  label: string
  value: string | number
  icon: string
  color: string
  loading: boolean
  subtitle?: string
}

const StatCard = ({ label, value, icon, color, loading, subtitle }: StatCardProps) => (
  <Card
    elevation={0}
    sx={{ border: '1px solid', borderColor: 'divider', height: '100%', position: 'relative', overflow: 'hidden' }}
  >
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3, '&:last-child': { pb: 3 } }}>
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: '12px',
          bgcolor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 26, color }} />
      </Box>
      <Box sx={{ flex: 1 }}>
        {loading ? (
          <>
            <Skeleton width={60} height={32} />
            <Skeleton width={100} height={18} />
          </>
        ) : (
          <>
            <Typography variant='h4' fontWeight={700} lineHeight={1.2}>
              {value}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5, whiteSpace: 'nowrap' }}>
              {label}
            </Typography>
            {subtitle && (
              <Typography variant='caption' color='text.disabled' sx={{ mt: 0.2, display: 'block' }}>
                {subtitle}
              </Typography>
            )}
          </>
        )}
      </Box>
    </CardContent>
    <Box
      sx={{
        position: 'absolute',
        bottom: -10,
        right: -10,
        opacity: 0.05,
        transform: 'rotate(-15deg)'
      }}
    >
      <i className={icon} style={{ fontSize: 80, color }} />
    </Box>
  </Card>
)

// ─── KPI Metric Card ──────────────────────────────────────────────────────────

const KPIMetric = ({
  label,
  value,
  loading,
  color
}: {
  label: string
  value: string
  loading: boolean
  color: string
}) => (
  <Box
    sx={{
      textAlign: 'center',
      p: 3,
      bgcolor: 'action.hover',
      borderRadius: 2,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}
  >
    {loading ? (
      <Skeleton variant='text' width='60%' height={40} sx={{ mx: 'auto' }} />
    ) : (
      <>
        <Typography variant='h3' fontWeight={800} sx={{ color }}>
          {value}
        </Typography>
        <Typography variant='body2' color='text.secondary' fontWeight={600}>
          {label}
        </Typography>
      </>
    )}
  </Box>
)

const ChartSkeleton = ({ height = 280 }: { height?: number }) => (
  <Box sx={{ p: 2 }}>
    <Skeleton variant='rectangular' width='100%' height={height} sx={{ borderRadius: 2 }} />
  </Box>
)

// ─── Main View ────────────────────────────────────────────────────────────────

const IncidentDashboardView = () => {
  const dictionary = useDictionary()
  const theme = useTheme()
  const [data, setData] = useState<IncidentStatistics | null>(null)
  const [causes, setCauses] = useState<IncidentCause[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openReportDialog, setOpenReportDialog] = useState(false)
  const [exporting, setExporting] = useState(false)

  const locale = theme.direction === 'rtl' ? 'ar' : 'en'
  const params = useParams()
  const lang = params.lang as string

  const handleExportPdf = async () => {
    if (!data) return

    setExporting(true)

    try {
      // Small delay to ensure template is rendered in portal if needed,
      // though here we trigger it immediately
      setTimeout(async () => {
        const element = document.getElementById('dashboard-report-root')

        if (element) {
          await exportToPdf(element, {
            fileName: `incident-dashboard-${new Date().toISOString().split('T')[0]}.pdf`
          })
        }

        setExporting(false)
      }, 500)
    } catch (error) {
      console.error('Dashboard export failed:', error)
      setExporting(false)
    }
  }

  const fetchData = () => {
    setLoading(true)
    Promise.all([getIncidentStatistics(), getIncidentCauses()])
      .then(([statsData, causesData]) => {
        setData(statsData)
        setCauses(causesData)
      })
      .catch(() => setError('Failed to load incident statistics'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
  }, [])

  // ─── Helpers ───────────────────────────────────────────────────────────────
  const getStatusLabel = (key: string) => {
    // Check for Arabic keys from API or numeric IDs
    const statusKey = String(key)

    if (statusKey === '1' || statusKey === 'قيد التحقيق' || statusKey.toLowerCase() === 'under investigation') {
      return dictionary['module_3']?.incidents?.status?.underInvestigation || (locale === 'ar' ? 'قيد التحقيق' : 'Under Investigation')
    }

    if (statusKey === '2' || statusKey === 'مكتمل' || statusKey.toLowerCase() === 'completed') {
      return dictionary['module_3']?.incidents?.status?.completed || (locale === 'ar' ? 'مكتمل' : 'Completed')
    }

    if (statusKey === 'Open' || statusKey === 'مفتوح' || statusKey.toLowerCase() === 'open') {
      return dictionary['module_3']?.incidents?.status?.open || (locale === 'ar' ? 'مفتوح' : 'Open')
    }

    if (statusKey === 'Closed' || statusKey === 'مغلق' || statusKey.toLowerCase() === 'closed') {
      return dictionary['module_3']?.incidents?.status?.closed || (locale === 'ar' ? 'مغلق' : 'Closed')
    }

    if (statusKey === 'قيد الاستكمال') {
      return locale === 'ar' ? 'قيد الاستكمال' : 'Pending Completion'
    }

    if (statusKey === 'بانتظار التنفيذ') {
      return locale === 'ar' ? 'بانتظار التنفيذ' : 'Awaiting Action'
    }

    return statusKey
  }

  const getTypeLabel = (key: string) => {
    const typeKey = String(key)

    if (typeKey === '0' || typeKey === 'واقعة بدون إصابات' || typeKey.toLowerCase() === 'incident') {
      return dictionary['module_3']?.incidents?.types?.incident || (locale === 'ar' ? 'حادثة' : 'Incident')
    }

    if (typeKey === '1' || typeKey === 'حادث فيه إصابة' || typeKey.toLowerCase() === 'work injury') {
      return dictionary['module_3']?.incidents?.types?.workInjury || (locale === 'ar' ? 'إصابة عمل' : 'Work Injury')
    }

    if (typeKey === '2' || typeKey === 'حادث أوشك الوقوع' || typeKey.toLowerCase() === 'near miss') {
      return dictionary['module_3']?.incidents?.types?.nearMiss || (locale === 'ar' ? 'حادث وشيك' : 'Near Miss')
    }

    if (typeKey === '3' || typeKey.toLowerCase() === 'property damage') {
      return (
        dictionary['module_3']?.incidents?.types?.propertyDamage || (locale === 'ar' ? 'تلف ممتلكات' : 'Property Damage')
      )
    }

    return typeKey
  }

  const getCauseLabel = (key: string) => {
    const causeId = Number(key)

    if (!isNaN(causeId)) {
      const cause = causes.find(c => c.id === causeId)

      if (cause) {
        return locale === 'ar' ? cause.nameAr : cause.nameEn
      }
    }

    return key
  }

  // ── Donut: Incidents by Status ──────────────────────────────────────────────
  const statusItems = data?.incidentsByStatus ? Object.entries(data.incidentsByStatus) : []
  const statusSeries = statusItems.map(item => Number(item?.[1] ?? 0))
  const statusLabels = statusItems.map(item => getStatusLabel(String(item?.[0] ?? '')))

  const statusDonutOptions: ApexOptions = {
    chart: { type: 'donut' },
    labels: statusLabels,
    colors: ['#32475C', '#FEB019', '#00CFE8', '#8C57FF', '#28C76F'],
    legend: { position: 'bottom', fontSize: '13px', labels: { colors: '#32475C' } },
    dataLabels: { enabled: true, formatter: (val: number) => `${Math.round(val || 0)}%` },
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            total: {
              show: true,
              label: locale === 'ar' ? 'الإجمالي' : 'Total',
              formatter: () => String(data?.totalIncidents || 0),
              color: '#32475C'
            },
            name: { color: '#666' },
            value: { color: '#32475C', fontSize: '20px', fontWeight: 600 }
          }
        }
      }
    },
    stroke: { width: 0 },
    tooltip: {
      y: {
        formatter: (val: number) => `${val || 0} ${locale === 'ar' ? 'حادث' : 'incidents'}`
      }
    }
  }

  // ── Bar: Incidents by Type ──────────────────────────────────────────────────
  const typeItems = data?.incidentsByType ? Object.entries(data.incidentsByType) : []
  const typeLabels = typeItems.map(item => getTypeLabel(String(item?.[0] ?? '')))
  const typeSeries = typeItems.map(item => Number(item?.[1] ?? 0))

  const typeBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 8, columnWidth: '45%', distributed: true } },
    colors: ['#FF4C51', '#FF9F43', '#00BAD1', '#8C57FF'],
    xaxis: {
      categories: typeLabels,
      labels: {
        show: true,
        rotate: -45,
        rotateAlways: false,
        hideOverlappingLabels: true,
        trim: true,
        minHeight: 60,
        style: { fontSize: '12px', fontWeight: 500, colors: '#32475C' }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: { labels: { style: { colors: '#32475C' } } },
    legend: { show: false },
    dataLabels: { enabled: true, style: { fontWeight: 600 } },
    grid: {
      show: false,
      padding: {
        bottom: 20
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val || 0}`
      }
    }
  }

  // ── Horizontal Bar: Incidents by Cause ─────────────────────────────────────
  const causeItems = data?.incidentsByCause ? Object.entries(data.incidentsByCause) : []
  const causeLabels = causeItems.map(item => getCauseLabel(String(item?.[0] ?? '')))
  const causeSeries = causeItems.map(item => Number(item?.[1] ?? 0))

  const causeBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false } },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 4,
        barHeight: '70%',
        distributed: true
      }
    },
    colors: ['#8C57FF', '#FF9F43', '#00CFE8', '#28C76F', '#FF4C51'],
    xaxis: {
      categories: causeLabels,
      labels: {
        show: true,
        style: { colors: theme.palette.text.secondary, fontSize: '13px' },
        formatter: (val: string) => String(val)
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        show: true,
        style: {
          colors: theme.palette.text.secondary,
          fontSize: '13px',
          fontWeight: 600
        },
        maxWidth: 250,
        align: 'right'
      }
    },
    dataLabels: {
      enabled: true,
      style: { fontWeight: 700, colors: ['#fff'] },
      offsetX: 10,
      formatter: (val: number) => String(val)
    },
    grid: {
      borderColor: theme.palette.divider,
      xaxis: { lines: { show: true } },
      padding: {
        left: 20,
        right: 20
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val || 0}`
      }
    }
  }

  if (error) {
    return (
      <Box sx={{ p: 6, textAlign: 'center', bgcolor: 'background.paper', borderRadius: 2 }}>
        <i className='ri-error-warning-line' style={{ fontSize: 60, color: theme.palette.error.main }} />
        <Typography color='error' variant='h5' sx={{ mt: 3, fontWeight: 600 }}>
          {error}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ pb: 6 }}>
      {/* Header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4, flexWrap: 'wrap', mb: 6 }}
      >
        <Box>
          <Typography variant='h4' fontWeight={800} sx={{ color: 'text.primary', mb: 1 }}>
            {locale === 'ar' ? 'إحصائيات الحوادث والتحقيق' : 'Incident & Investigation Statistics'}
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            {locale === 'ar'
              ? 'نظرة عامة على مؤشرات الأداء وتوزيع الحوادث'
              : 'Real-time overview of safety metrics and incident distributions'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
          <Tooltip title={locale === 'ar' ? 'تصدير الإحصائيات' : 'Export Reports'}>
            <IconButton
              color='primary'
              onClick={handleExportPdf}
              disabled={exporting}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': { bgcolor: 'primary.dark' },
                '&.Mui-disabled': { bgcolor: 'action.disabledBackground' }
              }}
            >
              {exporting ? <CircularProgress size={20} color='inherit' /> : <i className='ri-file-pdf-line' />}
            </IconButton>
          </Tooltip>

          <ButtonBase
            onClick={() => setOpenReportDialog(true)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
              borderRadius: '16px',
              p: 2.5,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                '& img': {
                  filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.15))',
                  transform: 'scale(1.1)'
                }
              }
            }}
          >
            <Box
              component='img'
              src='/images/smss/incidents/report-header.png'
              sx={{
                width: 100,
                height: 100,
                objectFit: 'contain',
                transition: 'all 0.3s ease'
              }}
            />
            <Typography
              variant='subtitle2'
              sx={{
                fontWeight: 800,
                color: 'primary.main',
                textTransform: 'uppercase',
                letterSpacing: 0.5
              }}
            >
              {dictionary?.['navigation']?.reportIncident || (locale === 'ar' ? 'تسجيل حادث' : 'Report Incident')}
            </Typography>
          </ButtonBase>
        </Box>
      </Box>

      <Dialog
        open={openReportDialog}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return
        }}
        disableEscapeKeyDown
        fullWidth
        maxWidth='md'
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)'
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: '6px',
            boxShadow: '0 20px 60px rgba(2, 6, 23, 0.25)'
          }
        }}
      >
        <DialogContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mb: 4 }}>
            <IconButton onClick={() => setOpenReportDialog(false)} aria-label='close'>
              <i className='tabler-x' />
            </IconButton>
          </Box>

          <IncidentForm
            onCancel={() => setOpenReportDialog(false)}
            onSuccess={() => {
              setOpenReportDialog(false)
              fetchData()
            }}
          />
        </DialogContent>
      </Dialog>

      {/* ── Dashboard Content to Export ── */}
      <Box id='dashboard-export-root' sx={{ bgcolor: 'transparent', borderRadius: 2 }}>
        {/* ── Summary Row 1 ── */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'إجمالي الحوادث' : 'Total Incidents'}
              value={data?.totalIncidents ?? 0}
              icon='ri-alert-line'
              color='#32475C'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'مفتوح' : 'Open'}
              value={data?.openIncidents ?? 0}
              icon='ri-door-open-line'
              color='#FF9F43'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'تحت التحقيق' : 'Under Investigation'}
              value={data?.underInvestigation ?? 0}
              icon='ri-search-eye-line'
              color='#00CFE8'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'مغلق' : 'Closed'}
              value={data?.closedIncidents ?? 0}
              icon='ri-checkbox-circle-line'
              color='#28C76F'
              loading={loading}
            />
          </Grid>
        </Grid>

        {/* ── Summary Row 2 ── */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'حوادث بإصابة' : 'Accidents (Injury)'}
              value={data?.accidents ?? 0}
              icon='ri-heart-pulse-line'
              color='#FF4C51'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'حوادث وشيكة' : 'Near Misses'}
              value={data?.nearMisses ?? 0}
              icon='ri-alarm-warning-line'
              color='#FF9F43'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'التحقيقات النشطة' : 'Open Investigations'}
              value={data?.investigationsOpen ?? 0}
              icon='ri-folders-line'
              color='#8C57FF'
              loading={loading}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard
              label={locale === 'ar' ? 'إجراءات معلقة' : 'Pending Actions'}
              value={data?.correctiveActionsOpen ?? 0}
              icon='ri-task-line'
              color='#00BAD1'
              loading={loading}
            />
          </Grid>
        </Grid>

        {/* ── Charts Row ── */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          {/* Pie: by Status */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <CardHeader title={locale === 'ar' ? 'الحوادث حسب الحالة' : 'Incidents by Status'} sx={{ pb: 0 }} />
              <CardContent>
                {loading ? (
                  <ChartSkeleton />
                ) : statusSeries.length > 0 ? (
                  <AppReactApexCharts
                    type='donut'
                    height={320}
                    width='100%'
                    series={statusSeries}
                    options={statusDonutOptions}
                  />
                ) : (
                  <Box sx={{ textAlign: 'center', py: 10, color: 'text.disabled' }}>
                    {dictionary?.['shared']?.No_data_available || 'No Data'}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Bar: by Type */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <CardHeader title={locale === 'ar' ? 'توزيع أنواع الحوادث' : 'Incident Type Distribution'} sx={{ pb: 0 }} />
              <CardContent>
                {loading ? (
                  <ChartSkeleton />
                ) : typeSeries.length > 0 ? (
                  <AppReactApexCharts
                    type='bar'
                    height={320}
                    width='100%'
                    series={[{ name: locale === 'ar' ? 'الحوادث' : 'Incidents', data: typeSeries }]}
                    options={typeBarOptions}
                  />
                ) : (
                  <Box sx={{ textAlign: 'center', py: 10, color: 'text.disabled' }}>
                    {dictionary?.['shared']?.No_data_available || 'No Data'}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Metrics Column */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, height: '100%' }}>
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
                <CardContent sx={{ height: '100%' }}>
                  <KPIMetric
                    label={locale === 'ar' ? 'معدل التحقيق جاري' : 'Investigation Rate'}
                    value={`${data?.investigationRate?.toFixed(1) ?? 0}%`}
                    loading={loading}
                    color={theme.palette.primary.main}
                  />
                </CardContent>
              </Card>
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
                <CardContent sx={{ height: '100%' }}>
                  <KPIMetric
                    label={locale === 'ar' ? 'متوسط أيام الإغلاق' : 'Avg. Closure Days'}
                    value={String(data?.averageClosureDays?.toFixed(1) ?? 0)}
                    loading={loading}
                    color={theme.palette.success.main}
                  />
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Hidden Container for PDF Capture */}
      {data &&
        createPortal(
          <Box
            id='export-portal-container'
            sx={{
              position: 'absolute',
              top: 0,
              left: '-10000px',
              width: '210mm',
              zIndex: -1,
              bgcolor: '#ffffff',
              pointerEvents: 'none'
            }}
          >
            <DashboardReportTemplate
              data={data}
              locale={lang}
              getStatusLabel={getStatusLabel}
              getTypeLabel={getTypeLabel}
              getCauseLabel={getCauseLabel}
            />
          </Box>,
          document.body
        )}
    </Box>
  )
}

export default IncidentDashboardView
