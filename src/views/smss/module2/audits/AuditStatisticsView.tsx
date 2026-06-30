'use client'

import { useEffect, useState } from 'react'

import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Box,
  Avatar,
  TextField,
  Button,
  Divider,
  useTheme,
  Skeleton,
  Stack,
  Tooltip,
  Alert,
  CircularProgress
} from '@mui/material'
import { alpha } from '@mui/material/styles'

import {
  Clipboard,
  AlertCircle,
  Activity,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Award,
  Search,
  Users,
  Calendar
} from 'lucide-react'

import { getAuditStatistics } from '@/services/operations-safety-services/audits'
import type {
  AuditStatisticsResponse,
  AuditStatisticsParams
} from '@/services/operations-safety-services/audits/types'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { PieChart, Pie, Cell, ResponsiveContainer } from '@/libs/Recharts'

const DONUT_COLORS = ['#1E88E5', '#FEB019', '#00E396', '#FF4560', '#775DD0', '#00B8A9', '#FF6B35', '#8C57FF', '#2CD9C5', '#F06292']

type Props = {
  initialData?: AuditStatisticsResponse
}

const AuditStatisticsView = ({ initialData }: Props) => {
  const theme = useTheme()
  const t = useAuditTranslations()

  const [params, setParams] = useState<AuditStatisticsParams>({
    from: '',
    to: ''
  })
  const [data, setData] = useState<AuditStatisticsResponse | null>(initialData ?? null)
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await getAuditStatistics(params)
      setData(res)
    } catch {
      setError('حدث خطأ أثناء جلب البيانات. يرجى المحاولة مرة أخرى.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialData) return
    fetchStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) {
    return (
      <Alert severity='error' sx={{ m: 5 }}>
        {error}
      </Alert>
    )
  }

  return (
    <Box sx={{ px: 4, py: 1 }}>
      <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
        <div className='flex justify-start items-center gap-[8px]'>
          <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <BarChart3 className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
              {t?.statistics?.title || 'Audit Statistics'}
            </h1>
          </div>
        </div>
      </div>

      <Card sx={{ mb: 8, boxShadow: theme.shadows[2], border: `1px solid ${theme.palette.divider}` }}>
        <CardContent sx={{ p: '1.25rem !important' }}>
          <Grid container spacing={4} sx={{ display: 'flex', alignItems: 'center' }}>
            <Grid>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
                <Search size={20} />
                <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                  {t?.statistics?.subtitle || 'Monitor and analyze audit performance metrics'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                fullWidth
                type='date'
                label={t?.statistics?.filters?.from || 'From Date'}
                size='small'
                variant='outlined'
                value={params.from}
                onChange={e => setParams({ ...params, from: e.target.value })}
                slotProps={{
                  inputLabel: { shrink: true, sx: { px: 1, bgcolor: 'inherit', ml: -1 } }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                fullWidth
                type='date'
                label={t?.statistics?.filters?.to || 'To Date'}
                size='small'
                variant='outlined'
                value={params.to}
                onChange={e => setParams({ ...params, to: e.target.value })}
                slotProps={{
                  inputLabel: { shrink: true, sx: { px: 1, bgcolor: 'inherit', ml: -1 } }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 'auto' }}>
              <Button
                variant='contained'
                onClick={fetchStats}
                disabled={loading}
                sx={{ px: 8, height: 40 }}
              >
                {t?.statistics?.actions?.apply || 'Apply Filters'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <Grid container spacing={6}>
          {/* KPI Cards */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.total || 'Total Audits'}
              value={data?.totalAudits ?? 0}
              subValue={`${t?.statistics?.cards?.audits || 'Audits'}`}
              icon={<Clipboard />}
              color='primary'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.open || 'Open Audits'}
              value={data?.openAudits ?? 0}
              subValue={`${data?.inProgressAudits ?? 0} ${t?.statistics?.cards?.inProgress || 'In Progress'}`}
              icon={<Activity />}
              color='warning'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.findings || 'Total Findings'}
              value={data?.totalFindings ?? 0}
              subValue={`${data?.openFindings ?? 0} ${t?.statistics?.cards?.open || 'Open'}`}
              icon={<AlertCircle />}
              color='error'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.closed || 'Closed Audits'}
              value={`${Math.round(data?.closureRate ?? 0)}%`}
              subValue={`${Math.round(data?.closedAudits ?? 0)} ${t?.statistics?.cards?.audits || 'Audits'}`}
              icon={<CheckCircle2 />}
              color='success'
            />
          </Grid>

          {/* Audit Status & Findings Breakdown */}
          <Grid container spacing={6} sx={{ mt: 0, width: '100%', ml: 0 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardHeader
                  title={t?.statistics?.statusBreakdown || 'Audit Status Breakdown'}
                  avatar={<Activity size={20} color={theme.palette.info.main} />}
                  slotProps={{ title: { variant: 'subtitle1', fontWeight: 700 } }}
                />
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', px: 6, pb: 8 }}>
                  {(() => {
                    const statusItems = [
                      { label: t?.statistics?.statuses?.open || 'Open', value: data?.openAudits ?? 0, color: theme.palette.warning.main },
                      { label: t?.statistics?.statuses?.inProgress || 'In Progress', value: data?.inProgressAudits ?? 0, color: theme.palette.info.main },
                      { label: t?.statistics?.statuses?.closed || 'Closed', value: data?.closedAudits ?? 0, color: theme.palette.success.main }
                    ].filter(item => item.value > 0)

                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ResponsiveContainer width={180} height={180}>
                          <PieChart>
                            <Pie
                              data={statusItems.map(({ label, value }) => ({ name: label, value }))}
                              dataKey='value'
                              nameKey='name'
                              innerRadius={55}
                              outerRadius={80}
                              paddingAngle={3}
                            >
                              {statusItems.map(entry => (
                                <Cell key={entry.label} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <Stack spacing={1.5} sx={{ flex: 1 }}>
                          {statusItems.map(item => (
                            <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
                                <Typography variant='body2' fontWeight={500}>{item.label}</Typography>
                              </Box>
                              <Typography variant='subtitle2' fontWeight={700}>
                                {item.value}
                                <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                  ({data?.totalAudits ? Math.round((item.value / data.totalAudits) * 100) : 0}%)
                                </Typography>
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )
                  })()}
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardHeader
                  title={t?.statistics?.findingsOverview || 'Findings Overview'}
                  avatar={<Award size={20} color={theme.palette.success.main} />}
                  slotProps={{ title: { variant: 'subtitle1', fontWeight: 700 } }}
                />
                <CardContent sx={{ px: 6, pb: 8 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                        {t?.statistics?.findings?.approved || 'Approved'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.5, display: 'block' }}>
                        {t?.statistics?.findings?.approvedText || 'Approved findings'}{' '}
                        <strong>{data?.approvedFindings ?? 0}</strong>{' '}
                        {t?.statistics?.findings?.totalText || 'out of'}{' '}
                        <strong>{data?.totalFindings ?? 0}</strong>{' '}
                        {t?.statistics?.findings?.total || 'total findings'}
                      </Typography>
                    </Box>
                    <Box sx={{ position: 'relative', display: 'flex', flexShrink: 0 }}>
                      <CircularProgress
                        variant='determinate'
                        value={data?.totalFindings ? ((data.approvedFindings ?? 0) / data.totalFindings) * 100 : 0}
                        size={85}
                        thickness={4.5}
                        color='success'
                      />
                      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography variant='caption' fontWeight={800} color='success.main' sx={{ fontSize: '0.75rem' }}>
                          {data?.totalFindings ? Math.round(((data.approvedFindings ?? 0) / data.totalFindings) * 100) : 0}%
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Rates Section */}
          <Grid container spacing={6} sx={{ width: '100%', ml: 0 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardContent sx={{ textAlign: 'center', py: 6 }}>
                  <CircularProgress
                    variant='determinate'
                    value={data?.completionRate ?? 0}
                    size={100}
                    thickness={5}
                    color='info'
                  />
                  <Box sx={{ mt: 3 }}>
                    <Typography variant='h5' fontWeight={700}>
                      {data?.completionRate ?? 0}%
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {t?.statistics?.rates?.completion || 'Completion Rate'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardContent sx={{ textAlign: 'center', py: 6 }}>
                  <CircularProgress
                    variant='determinate'
                    value={Math.round(data?.closureRate ?? 0)}
                    size={100}
                    thickness={5}
                    color='success'
                  />
                  <Box sx={{ mt: 3 }}>
                    <Typography variant='h5' fontWeight={700}>
                      {Math.round(data?.closureRate ?? 0)}%
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {t?.statistics?.rates?.closure || 'Closure Rate'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardContent sx={{ textAlign: 'center', py: 6 }}>
                  <CircularProgress
                    variant='determinate'
                    value={100 - (data?.overdueRate ?? 0)}
                    size={100}
                    thickness={5}
                    color={data?.overdueRate && data.overdueRate > 20 ? 'error' : 'warning'}
                  />
                  <Box sx={{ mt: 3 }}>
                    <Typography variant='h5' fontWeight={700}>
                      {data?.averageClosureDays?.toFixed(1) ?? '0.0'}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {t?.statistics?.rates?.avgClosureDays || 'Avg Closure Days'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Monthly Trends */}
          <Grid size={{ xs: 12 }}>
            <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.monthlyTrends || 'Monthly Trends'}
                subheader={t?.statistics?.subtitle || 'Audits and findings distribution per month'}
                avatar={<TrendingUp color={theme.palette.primary.main} />}
              />
              <Divider />
              <CardContent>
                <Box sx={{ height: 250, display: 'flex', alignItems: 'flex-end', gap: { xs: 1, md: 4 }, pt: 10, px: 2 }}>
                  {Object.entries(data?.monthlyAudits ?? {}).map(([month, count]) => {
                    const total = Math.max(data?.totalAudits ?? 1, 1)
                    const heightPct = Math.max((count / total) * 100, 5)

                    return (
                      <Tooltip
                        key={month}
                        arrow
                        title={
                          <Box>
                            <Typography variant='subtitle2' sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                              {month}
                            </Typography>
                            <Stack spacing={1}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                                <Typography variant='caption' color='text.secondary'>{t?.statistics?.cards?.audits || 'Audits'}</Typography>
                                <Typography variant='caption' sx={{ fontWeight: 700 }}>{count}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant='caption' color='text.secondary'>{t?.statistics?.cards?.findings || 'Findings'}</Typography>
                                <Typography variant='caption' sx={{ fontWeight: 700 }}>
                                  {data?.monthlyFindings?.[month] ?? 0}
                                </Typography>
                              </Box>
                            </Stack>
                          </Box>
                        }
                      >
                        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, cursor: 'pointer' }}>
                          <Box sx={{ width: '100%', maxWidth: 40, height: 150, bgcolor: alpha(theme.palette.divider, 0.5), borderRadius: 1, display: 'flex', alignItems: 'flex-end' }}>
                            <Box
                              sx={{
                                width: '100%',
                                height: `${heightPct}%`,
                                bgcolor: 'primary.main',
                                transition: 'all 0.3s ease',
                                borderRadius: '2px 2px 0 0',
                                '&:hover': { filter: 'brightness(0.8)' }
                              }}
                            />
                          </Box>
                          <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.65rem' }}>
                            {month}
                          </Typography>
                        </Box>
                      </Tooltip>
                    )
                  })}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Audits by Status & Findings by Status */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.auditsByStatus || 'Audits by Status'}
                avatar={<BarChart3 size={20} color={theme.palette.info.main} />}
              />
              <Divider />
              <CardContent>
                {(() => {
                  const statusData = Object.entries(data?.auditsByStatus ?? {}).filter(([, v]) => v > 0)

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={statusData.map(([name, value]) => ({ name, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {statusData.map(([name], i) => (
                              <Cell key={name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Stack spacing={1.5} sx={{ flex: 1 }}>
                        {statusData.map(([status, count], i) => (
                          <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length], flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500}>{status}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700}>
                              {count}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((count / Math.max(data?.totalAudits ?? 1, 1)) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )
                })()}
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.findingsByStatus || 'Findings by Status'}
                avatar={<Award size={20} color={theme.palette.success.main} />}
              />
              <Divider />
              <CardContent>
                {(() => {
                  const statusData = Object.entries(data?.findingsByStatus ?? {}).filter(([, v]) => v > 0)

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={statusData.map(([name, value]) => ({ name, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {statusData.map(([name], i) => (
                              <Cell key={name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Stack spacing={1.5} sx={{ flex: 1 }}>
                        {statusData.map(([status, count], i) => (
                          <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length], flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500}>{status}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700}>
                              {count}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((count / Math.max(data?.totalFindings ?? 1, 1)) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )
                })()}
              </CardContent>
            </Card>
          </Grid>

          {/* Findings by Type & Audit by Type */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.auditsByType || 'Audits by Type'}
                avatar={<Clipboard size={20} color={theme.palette.primary.main} />}
              />
              <Divider />
              <CardContent>
                {(() => {
                  const typeData = Object.entries(data?.auditsByType ?? {}).filter(([, v]) => v > 0)

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={typeData.map(([name, value]) => ({ name, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {typeData.map(([name], i) => (
                              <Cell key={name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Stack spacing={1.5} sx={{ flex: 1 }}>
                        {typeData.map(([type, count], i) => (
                          <Box key={type} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length], flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500}>{type}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700}>
                              {count}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((count / Math.max(data?.totalAudits ?? 1, 1)) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )
                })()}
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.findingsByType || 'Findings by Type'}
                avatar={<AlertCircle size={20} color={theme.palette.warning.main} />}
              />
              <Divider />
              <CardContent>
                {(() => {
                  const typeData = Object.entries(data?.findingsByType ?? {}).filter(([, v]) => v > 0)

                  return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={typeData.map(([name, value]) => ({ name, value }))}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {typeData.map(([name], i) => (
                              <Cell key={name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <Stack spacing={1.5} sx={{ flex: 1 }}>
                        {typeData.map(([type, count], i) => (
                          <Box key={type} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length], flexShrink: 0 }} />
                              <Typography variant='body2' fontWeight={500}>{type}</Typography>
                            </Box>
                            <Typography variant='subtitle2' fontWeight={700}>
                              {count}
                              <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                ({Math.round((count / Math.max(data?.totalFindings ?? 1, 1)) * 100)}%)
                              </Typography>
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Box>
                  )
                })()}
              </CardContent>
            </Card>
          </Grid>

          {/* Findings by Department */}
          {Object.keys(data?.findingsByDepartment ?? {}).length > 0 && (
            <Grid size={{ xs: 12 }}>
              <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
                <CardHeader
                  title={t?.statistics?.charts?.findingsByDepartment || 'Findings by Department'}
                  avatar={<Users size={20} color={theme.palette.warning.main} />}
                />
                <Divider />
                <CardContent>
                  {(() => {
                    const deptData = Object.entries(data?.findingsByDepartment ?? {}).filter(([, v]) => v > 0)

                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                        <ResponsiveContainer width={220} height={220}>
                          <PieChart>
                            <Pie
                              data={deptData.map(([name, value]) => ({ name, value }))}
                              dataKey='value'
                              nameKey='name'
                              innerRadius={60}
                              outerRadius={90}
                              paddingAngle={2}
                            >
                              {deptData.map(([name], i) => (
                                <Cell key={name} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <Stack spacing={1.5} sx={{ flex: 1, minWidth: 200 }}>
                          {deptData.map(([dept, count], i) => (
                            <Box key={dept} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DONUT_COLORS[i % DONUT_COLORS.length], flexShrink: 0 }} />
                                <Typography variant='body2' fontWeight={500} noWrap>{dept}</Typography>
                              </Box>
                              <Typography variant='subtitle2' fontWeight={700}>
                                {count}
                                <Typography component='span' variant='caption' color='text.secondary' sx={{ ml: 0.5 }}>
                                  ({Math.round((count / Math.max(data?.totalFindings ?? 1, 1)) * 100)}%)
                                </Typography>
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )
                  })()}
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  )
}

const StatsCard = ({ title, value, subValue, icon, color }: any) => {
  const theme = useTheme()

  return (
    <Card sx={{ boxShadow: theme.shadows[2], border: `1px solid ${theme.palette.divider}` }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', py: '24px !important' }}>
        <Avatar
          variant='rounded'
          sx={{
            mr: 4,
            width: 48,
            height: 48,
            // @ts-expect-error
            bgcolor: alpha(theme.palette[color].main, 0.1),
            color: `${color}.main`
          }}
        >
          {icon}
        </Avatar>
        <Box>
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600, display: 'block' }}>
            {title}
          </Typography>
          <Typography variant='h5' sx={{ fontWeight: 800, my: 0.5 }}>
            {value}
          </Typography>
          <Typography variant='caption' sx={{ color: color === 'error' ? 'error.main' : 'text.disabled' }}>
            {subValue}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}

const LoadingSkeleton = () => (
  <Grid container spacing={6}>
    {[1, 2, 3, 4].map(i => (
      <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
        <Skeleton variant='rounded' height={100} />
      </Grid>
    ))}
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={250} />
    </Grid>
    <Grid size={{ xs: 12, md: 6 }}>
      <Skeleton variant='rounded' height={250} />
    </Grid>
    <Grid size={{ xs: 12 }}>
      <Skeleton variant='rounded' height={200} />
    </Grid>
  </Grid>
)

export default AuditStatisticsView
