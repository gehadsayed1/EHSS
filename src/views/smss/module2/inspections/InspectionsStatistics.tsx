'use client'

import React, { useState, useEffect } from 'react'

// MUI Imports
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
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Chip,
  Alert,
  Skeleton,
  Stack,
  Tooltip
} from '@mui/material'
import { alpha } from '@mui/material/styles'

// Icons
import {
  Clipboard,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Search,
  Target,
  Calendar,
  Users,
  ShieldCheck,
  Activity,
  Award,
  BarChart3
} from 'lucide-react'

import type {
  InspectionsStatisticsParams,
  InspectionStatsData
} from '@/services/operations-safety-services/inspections'
import { getInspectionsStatistics } from '@/services/operations-safety-services/inspections'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'

const InspectionStatistics = () => {
  const theme = useTheme()
  const t = useInspectionTranslations()

  // State for filters
  const [params, setParams] = useState<InspectionsStatisticsParams>({
    from: '',
    to: ''
  })

  // State for data and loading
  const [data, setData] = useState<InspectionStatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await getInspectionsStatistics(params)

      setData(res)

      // محاكاة للبيانات (لغرض العرض فقط)
      setTimeout(() => {
        setLoading(false)
      }, 1000)
    } catch (err) {
      setError('حدث خطأ أثناء جلب البيانات. يرجى المحاولة مرة أخرى.')
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [params])

  if (error)
    return (
      <Alert severity='error' sx={{ m: 5 }}>
        {error}
      </Alert>
    )

  return (
    <Box sx={{ px: 4, py: 1 }}>
      {/* 1. Page Header - بسيط وواضح */}
      <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
        <div className='flex justify-start items-center gap-[8px]'>
          {/* ✅ التعديل هنا: تم تغيير items-start إلى items-center لجعل الأيقونة في الوسط */}
          <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <BarChart3 className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
              {' '}
              {t?.statistics?.title || 'Inspections Statistics'}
            </h1>
          </div>
        </div>
      </div>

      {/* 2. Filters Card - منفصل ومرتب */}
      <Card sx={{ mb: 8, boxShadow: theme.shadows[2], border: `1px solid ${theme.palette.divider}` }}>
        <CardContent sx={{ p: '1.25rem !important' }}>
          <Grid container spacing={4} sx={{ display: 'flex', alignItems: 'center' }}>
            <Grid>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, color: 'text.secondary' }}>
                <Search size={20} />
                <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                  {t?.statistics?.subtitle || 'Monitor and analyze inspection performance metrics'}
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                fullWidth
                type='date'
                label={t?.statistics?.filters?.from || 'From Date'}
                size='small'
                variant='outlined' // التأكد من نوع الـ Outlined
                value={params.from}
                onChange={e => setParams({ ...params, from: e.target.value })}
                id="inspections-stats-from-date"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                    sx: {
                      px: 1,
                      bgcolor: 'inherit',
                      ml: -1 // لضبط الإزاحة مع الـ Border
                    }
                  }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 3 }}>
              <TextField
                fullWidth
                type='date'
                label={t?.statistics?.filters?.to || 'To Date'}
                size='small'
                variant='outlined' // التأكد من نوع الـ Outlined
                value={params.to}
                onChange={e => setParams({ ...params, to: e.target.value })}
                id="inspections-stats-to-date"
                slotProps={{
                  inputLabel: {
                    shrink: true,
                    sx: {
                      px: 1,
                      bgcolor: 'inherit',
                      ml: -1 // لضبط الإزاحة مع الـ Border
                    }
                  }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 'auto' }}>
              <Button
                variant='contained'
                onClick={fetchStats}
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} color='inherit' />}
                sx={{ px: 8, height: 40 }}
              >
                {t?.statistics?.actions?.apply || 'Apply Filters'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingSkeleton /> // مكون التحميل أسفل الكود
      ) : (
        <Grid container spacing={6}>
          {/* 3. Main KPIs Cards */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.today || 'Today'}
              value={data?.totalInspections}
              subValue={`${data?.todayInspections} ${t?.statistics?.cards?.inspections || 'Inspections'}`}
              icon={<Clipboard />}
              color='primary'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.compliant || 'Compliant Results'}
              value={`${data?.complianceRate}%`}
              subValue={`${data?.compliantResults}  ${t?.statistics?.cards?.results || 'Results'}`}
              icon={<ShieldCheck />}
              color='success'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.totalFindings || 'Total Findings'}
              value={data?.openFindings}
              subValue={`${t?.statistics?.cards?.total || 'Total'} ${data?.totalFindings}`}
              icon={<AlertCircle />}
              color='error'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatsCard
              title={t?.statistics?.cards?.closed || 'Closed Inspections'}
              value={`${data?.completionRate}%`}
              subValue={`${data?.closedInspections} ${t?.statistics?.cards?.inspections || 'Inspections'}`}
              icon={<CheckCircle2 />}
              color='info'
            />
          </Grid>

          <Grid container spacing={6} sx={{ mt: 0, width: '100%', ml: 0 }}>
            {/* كرت حالة التنفيذ الميداني */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: `1px solid ${theme.palette.divider}`
                }}
              >
                <CardHeader
                  title={t?.statistics?.title || 'Inspection Statistics'}
                  avatar={<Activity size={20} color={theme.palette.info.main} />}
                  slotProps={{ title: { variant: 'subtitle1', fontWeight: 700 } }}
                />
                <CardContent
                  sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', px: 6, pb: 8 }}
                >
                  <Stack spacing={6}>
                    {/* Open Operations */}
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant='body2' fontWeight={500}>
                          {t?.statistics?.cards?.openFindings || 'Open Findings'}{' '}
                        </Typography>
                        <Typography
                          variant='caption'
                          fontWeight={700}
                          sx={{
                            color: 'warning.main',
                            bgcolor: alpha(theme.palette.warning.main, 0.1),
                            px: 2,
                            borderRadius: 1
                          }}
                        >
                          {data?.openInspections ?? 0}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant='determinate'
                        value={data?.totalInspections ? ((data.openInspections ?? 0) / data.totalInspections) * 100 : 0}
                        color='warning'
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {/* قيد التنفيذ */}
                    <Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant='body2' fontWeight={500}>
                          {t?.statistics?.status?.inProgress || 'In Progress'} ({data?.inProgressInspections ?? 0} {''}
                          {t?.statistics?.cards?.inspections || 'Inspections'})
                        </Typography>
                        <Typography
                          variant='caption'
                          fontWeight={700}
                          sx={{
                            color: 'info.main',
                            bgcolor: alpha(theme.palette.info.main, 0.1),
                            px: 2,
                            borderRadius: 1
                          }}
                        >
                          {data?.totalInspections
                            ? Math.round(((data.inProgressInspections ?? 0) / data.totalInspections) * 100)
                            : 0}
                          %
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant='determinate'
                        value={
                          data?.totalInspections ? ((data.inProgressInspections ?? 0) / data.totalInspections) * 100 : 0
                        }
                        color='info'
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* كرت جودة معالجة المخالفات */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
                <CardHeader
                  title={t?.statistics?.findings?.title || 'Findings Overview'}
                  avatar={<Award size={20} color={theme.palette.success.main} />}
                  slotProps={{ title: { variant: 'subtitle1', fontWeight: 700 } }}
                />
                <CardContent sx={{ px: 6, pb: 8 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {/* النصوص - يسار */}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                        {t?.statistics?.findings?.approved || 'Approved'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.5, display: 'block' }}>
                        {t?.statistics?.findings?.approvedText || 'Approved findings'} <strong>{data?.approvedFindings ?? 0}</strong>{' '}
                        {t?.statistics?.findings?.totalText || 'out of'} <strong>{data?.totalFindings ?? 0}</strong>{' '}
                        {t?.statistics?.findings?.totalFindings || 'total findings'}
                      </Typography>
                    </Box>

                    {/* الدائرة - يمين */}
                    <Box sx={{ position: 'relative', display: 'flex', flexShrink: 0 }}>
                      <CircularProgress
                        variant='determinate'
                        value={data?.findingsApprovalRate ?? 0}
                        size={85}
                        thickness={4.5}
                        color='success'
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Typography
                          variant='caption'
                          fontWeight={800}
                          color='success.main'
                          sx={{ fontSize: '0.75rem' }}
                        >
                          {data?.findingsApprovalRate ?? 0}%
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* 4. Monthly Trends - مع خاصية الـ Hover */}
          <Grid size={{ xs: 12 }}>
            <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.charts?.inspectionsByStatus || 'Inspections by Status'}
                subheader={t?.statistics?.subtitle || 'Distribution of inspections across different status categories'}
                avatar={<TrendingUp color={theme.palette.primary.main} />}
              />
              <Divider />
              <CardContent>
                <Box
                  sx={{ height: 250, display: 'flex', alignItems: 'flex-end', gap: { xs: 1, md: 4 }, pt: 10, px: 2 }}
                >
                  {data?.monthlyStats.map(stat => (
                    <Tooltip
                      key={stat.month}
                      arrow
                      slotProps={{
                        tooltip: {
                          sx: {
                            // ألوان من وحي الماتيريو
                            bgcolor: alpha(theme.palette.background.paper, 0.95),
                            color: theme.palette.text.primary,
                            boxShadow: theme.shadows[4],
                            border: `1px solid ${theme.palette.divider}`,
                            backdropFilter: 'blur(8px)', // تأثير زجاجي
                            borderRadius: '8px',
                            padding: '12px',
                            maxWidth: 200,
                            '& .MuiTooltip-arrow': {
                              color: theme.palette.background.paper, // لون السهم نفس لون الخلفية
                              '&::before': {
                                border: `1px solid ${theme.palette.divider}` // إطار للسهم ليتماشى مع البوكس
                              }
                            }
                          }
                        }
                      }}
                      title={
                        <Box>
                          <Typography variant='subtitle2' sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                            {stat.monthName}
                          </Typography>

                          <Stack spacing={1.5}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                              <Typography variant='caption' color='text.secondary'>
                                {t?.statistics?.monthly?.open || 'Open'}{' '}
                              </Typography>
                              <Typography variant='caption' sx={{ fontWeight: 700 }}>
                                {stat.total}
                              </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant='caption' color='text.secondary'>
                                {t?.statistics?.monthly?.inProgress || 'In Progress'}{' '}
                              </Typography>
                              <Typography variant='caption' sx={{ fontWeight: 700 }}>
                                {stat.closed}
                              </Typography>
                            </Box>

                            <Divider sx={{ my: 1 }} />

                            <Box
                              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                            >
                              <Typography variant='caption' color='text.secondary'>
                                {t?.statistics?.cards?.compliant || 'Compliant'}{' '}
                              </Typography>
                              <Chip
                                label={`${stat.complianceRate}%`}
                                size='small'
                                // eslint-disable-next-line lines-around-comment
                                // @ts-expect-error
                                variant='soft' // أو استخدم bgcolor بلون شفاف
                                color={
                                  stat.complianceRate > 50
                                    ? stat.complianceRate > 70
                                      ? 'success'
                                      : 'warning'
                                    : 'error'
                                }
                                sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }}
                              />
                            </Box>
                          </Stack>
                        </Box>
                      }
                    >
                      <Box
                        sx={{
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 2,
                          cursor: 'pointer', // ليعرف المستخدم أنه قابل للتفاعل
                          '&:hover .bar-inner': { filter: 'brightness(0.8)' } // تأثير بصري عند الـ Hover
                        }}
                      >
                        {/* بار يعبر عن نسبة الامتثال */}
                        <Box
                          sx={{
                            width: '100%',
                            maxWidth: 40,
                            height: 150,
                            bgcolor: alpha(theme.palette.divider, 0.5),
                            borderRadius: 1,
                            display: 'flex',
                            alignItems: 'flex-end'
                          }}
                        >
                          <Box
                            className='bar-inner'
                            sx={{
                              width: '100%',
                              height: `${stat.complianceRate || 5}%`, // نعطي 5% كحد أدنى ليظهر البار حتى لو النسبة 0
                              bgcolor:
                                stat.complianceRate > 70
                                  ? 'success.main'
                                  : stat.complianceRate > 0
                                    ? 'warning.main'
                                    : 'action.disabled',
                              transition: 'all 0.3s ease',
                              borderRadius: '2px 2px 0 0'
                            }}
                          />
                        </Box>

                        <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.65rem' }}>
                          {stat.monthName.split(' ')[0]}
                        </Typography>
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* 4. Departments & Severity */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader title={t?.statistics?.findingsTable?.title || 'Findings by Department'} subheader={t?.statistics?.findingsTable?.subtitle || 'Detailed breakdown of findings across departments'} />
              <Divider />
              <TableContainer>
                <Table size='small'>
                  <TableHead sx={{ bgcolor: 'action.hover' }}>
                    <TableRow>
                      <TableCell sx={{ py: 3 }}> {t?.statistics?.findingsTable?.department || 'Department'}</TableCell>
                      <TableCell align='center'> {t?.statistics?.findingsTable?.total || 'Total'}</TableCell>
                      <TableCell align='center'> {t?.statistics?.findingsTable?.approved || 'Approved'}</TableCell>
                      <TableCell align='center'> {t?.statistics?.findingsTable?.pending || 'Pending'}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data?.departmentStats.map(dept => (
                      <TableRow key={dept.departmentId} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{dept.departmentName}</TableCell>
                        <TableCell align='center'>{dept.inspectionsCount}</TableCell>
                        <TableCell align='center'>
                          <Chip
                            label={dept.findingsCount}
                            size='small'
                            color={dept.findingsCount > 0 ? 'error' : 'default'}
                            variant='outlined'
                          />
                        </TableCell>
                        <TableCell align='center'>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant='body2'>{dept.complianceRate}%</Typography>
                            <LinearProgress
                              variant='determinate'
                              value={dept.complianceRate}
                              sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                              color={dept.complianceRate > 70 ? 'success' : 'warning'}
                            />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>

          {/* Severity Chart (Manual Donut) */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ height: '100%', border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader title={t?.statistics.severityDistribution?.title || 'Severity Distribution'} />
              <Divider />
              <CardContent sx={{ textAlign: 'center', pt: 10 }}>
                <Box sx={{ position: 'relative', display: 'inline-flex', mb: 8 }}>
                  <CircularProgress
                    variant='determinate'
                    value={100}
                    size={150}
                    thickness={5}
                    sx={{ color: 'action.hover' }}
                  />
                  <CircularProgress
                    variant='determinate'
                    value={((data?.findingsBySeverity.عالي || 0) / (data?.totalFindings || 1)) * 100}
                    size={150}
                    thickness={5}
                    sx={{ position: 'absolute', left: 0, color: 'error.main', strokeLinecap: 'round' }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Typography variant='h4' sx={{ fontWeight: 700 }}>
                      {data?.totalFindings}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {t?.statistics?.severityDistribution?.high || 'High'}{' '}
                    </Typography>
                  </Box>
                </Box>
                <Stack spacing={3}>
                  {[
                    t?.statistics?.severityDistribution?.high || 'High',
                    t?.statistics?.severityDistribution?.medium || 'Medium',
                    t?.statistics?.severityDistribution?.low || 'Low'
                  ].map(sev => (
                    <Box key={sev} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            bgcolor:
                              sev === t?.statistics?.severityDistribution?.high || 'High'
                                ? 'error.main'
                                : sev === t?.statistics?.severityDistribution?.medium || 'Medium'
                                  ? 'warning.main'
                                  : 'info.main'
                          }}
                        />
                        <Typography variant='body2'>{sev}</Typography>
                      </Box>
                      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                        {data?.findingsBySeverity[sev as keyof typeof data.findingsBySeverity] || 0}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Card sx={{ border: `1px solid ${theme.palette.divider}` }}>
              <CardHeader
                title={t?.statistics?.topInspectors?.title || 'Top Inspectors'}
                avatar={<Award color={theme.palette.warning.main} />}
                titleTypographyProps={{ sx: { fontWeight: 700 } }}
              />
              <CardContent sx={{ pt: 0 }}>
                <Stack divider={<Divider flexItem sx={{ borderStyle: 'dashed' }} />} spacing={0}>
                  {data?.topInspectors.map((inspector, index) => (
                    <Box
                      key={inspector.inspectorId}
                      sx={{
                        py: 4,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.2s',
                        '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.05) }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            fontSize: '0.875rem',
                            fontWeight: 700,
                            bgcolor:
                              index === 0
                                ? alpha(theme.palette.warning.main, 0.15)
                                : alpha(theme.palette.primary.main, 0.1),
                            color: index === 0 ? 'warning.main' : 'primary.main'
                          }}
                        >
                          {index + 1}
                        </Avatar>
                        <Box>
                          <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
                            {inspector.inspectorName}
                          </Typography>
                          {/* <Typography variant='caption' color='text.disabled'>
                            ID: #{inspector.inspectorId.toString().slice(-10)}
                          </Typography> */}
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: { xs: 4, sm: 10 }, textAlign: 'right' }}>
                        <Box>
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            {inspector.inspectionsCount}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {t?.statistics?.topInspectors?.completed || 'Completed'}{' '}
                          </Typography>
                        </Box>
                        <Box sx={{ minWidth: 80 }}>
                          <Typography variant='body2' sx={{ fontWeight: 700 }}>
                            {inspector.closedCount}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {t?.statistics?.topInspectors?.inspections || 'Inspections'}{' '}
                          </Typography>
                        </Box>
                        <Box sx={{ minWidth: 80 }}>
                          <Typography variant='body2' sx={{ fontWeight: 700, color: 'success.main' }}>
                            {inspector.averageComplianceRate}%
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {t?.statistics?.topInspectors?.complianceRate || 'Compliance Rate'}{' '}                         </Typography>
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  )
}

// --- Sub Components ---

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
    <Grid size={{ xs: 12, md: 8 }}>
      <Skeleton variant='rounded' height={300} />
    </Grid>
    <Grid size={{ xs: 12, md: 4 }}>
      <Skeleton variant='rounded' height={300} />
    </Grid>
  </Grid>
)

export default InspectionStatistics
