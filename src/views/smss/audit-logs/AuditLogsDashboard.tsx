'use client'

/**
 * AuditLogsDashboard — statistics dashboard for the Audit Logs module.
 *
 * Features:
 *   - Full Arabic/English translation via DictionaryContext
 *   - Real-time auto-refresh every 30 seconds
 *   - Improved Action Distribution UI with sorted bars + percentage labels
 *   - Activity Summary with success/fail ratio ring
 *   - Period range display
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import LinearProgress from '@mui/material/LinearProgress'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import { useDictionary } from '@/contexts/DictionaryContext'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ActionStat {
  action: string
  count: number
  successCount: number
  failedCount: number
}

interface AuditLogStatsResponse {
  totalLogs: number
  periodFrom: string
  periodTo: string
  statistics: ActionStat[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

const fmtTime = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })

const REFRESH_INTERVAL = 30_000 // 30 seconds

// ─── Component ────────────────────────────────────────────────────────────────

const AuditLogsDashboard = () => {
  const dictionary = useDictionary()
  const d = (dictionary as any)?.auditLogs?.dashboard ?? {}

  // Translation helper with fallback
  const t = {
    title: d.title ?? 'Audit Logs',
    subtitle: d.subtitle ?? 'System activity tracking, user actions, and audit trail',
    totalLogs: d.totalLogs ?? 'Total Logs',
    successfulActions: d.successfulActions ?? 'Successful Actions',
    failedActions: d.failedActions ?? 'Failed Actions',
    successRate: d.successRate ?? '{rate}% success rate',
    actionDistribution: d.actionDistribution ?? 'Action Distribution',
    activitySummary: d.activitySummary ?? 'Activity Summary',
    totalSystemLogs: d.totalSystemLogs ?? 'Total System Logs',
    trackingPeriod: d.trackingPeriod ?? 'Tracking Period',
    period: d.period ?? 'Period',
    lastUpdated: d.lastUpdated ?? 'Last updated',
    autoRefresh: d.autoRefresh ?? 'Auto-refreshing every 30s',
    refreshNow: d.refreshNow ?? 'Refresh now'
  }

  const [data, setData] = useState<AuditLogStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true)
    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const res = await axiosInstance.get('/AuditLogs/statistics')
      setData(res.data)
      setLastUpdated(new Date())
    } catch {
      // silent — keep showing previous data
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // Initial fetch + auto-refresh every 30s
  useEffect(() => {
    fetchData()
    intervalRef.current = setInterval(() => fetchData(), REFRESH_INTERVAL)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [fetchData])

  // Derived totals
  const totalSuccess = data?.statistics?.reduce((sum, s) => sum + s.successCount, 0) ?? 0
  const totalFailed = data?.statistics?.reduce((sum, s) => sum + s.failedCount, 0) ?? 0
  const successRate =
    totalSuccess + totalFailed > 0 ? Math.round((totalSuccess / (totalSuccess + totalFailed)) * 100) : null

  // Sort statistics by count descending for better visual hierarchy
  const sortedStats = data?.statistics ? [...data.statistics].sort((a, b) => b.count - a.count) : []

  const maxCount = sortedStats[0]?.count ?? 1

  return (
    <Box sx={{ pb: 6 }}>
      {/* ── Header ── */}
      <Box
        sx={{
          mb: 5,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2,
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-file-list-3-line' style={{ fontSize: 28, color: '#775DD0' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={800}>
              {t.title}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t.subtitle}
            </Typography>
            {lastUpdated && (
              <Typography variant='caption' color='text.disabled'>
                {t.lastUpdated}: {fmtTime(lastUpdated)}
                {' · '}
                <span style={{ color: '#775DD0' }}>{t.autoRefresh}</span>
              </Typography>
            )}
          </Box>
        </Box>

        {/* Manual refresh button */}
        <Tooltip title={t.refreshNow}>
          <IconButton
            onClick={() => fetchData(true)}
            disabled={refreshing}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px', width: 40, height: 40 }}
          >
            <i
              className='ri-refresh-line'
              style={{
                fontSize: 18,
                color: '#775DD0',
                animation: refreshing ? 'spin 1s linear infinite' : 'none'
              }}
            />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Refresh progress bar */}
      {refreshing && <LinearProgress sx={{ mb: 3, borderRadius: 1 }} />}

      {/* ── KPI cards ── */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label={t.totalLogs}
            value={data?.totalLogs ?? 0}
            icon='ri-file-list-3-line'
            color='#775DD0'
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label={t.successfulActions}
            value={totalSuccess}
            icon='ri-checkbox-circle-line'
            color='#00E396'
            loading={loading}
            subtitle={successRate !== null ? t.successRate.replace('{rate}', String(successRate)) : undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <ModuleStatCard
            label={t.failedActions}
            value={totalFailed}
            icon='ri-error-warning-line'
            color='#FF4560'
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* ── Action Distribution + Activity Summary ── */}
      <Grid container spacing={4}>
        {/* ── Action Distribution ── */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', height: '100%' }}
          >
            <CardHeader
              title={
                <Typography variant='h6' fontWeight={700}>
                  {t.actionDistribution}
                </Typography>
              }
              subheader={
                !loading && data ? (
                  <Typography variant='caption' color='text.disabled'>
                    {t.period}: {fmtDate(data.periodFrom)} → {fmtDate(data.periodTo)}
                  </Typography>
                ) : null
              }
            />
            <CardContent sx={{ pt: 0 }}>
              {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <Box key={i}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                        <Skeleton width={80} height={16} />
                        <Skeleton width={60} height={16} />
                      </Box>
                      <Skeleton width='100%' height={10} sx={{ borderRadius: 5 }} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {sortedStats.map(stat => {
                    const successPct = stat.count > 0 ? Math.round((stat.successCount / stat.count) * 100) : 0
                    const barWidth = Math.round((stat.count / maxCount) * 100)
                    return (
                      <Box key={stat.action}>
                        {/* Row header */}
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant='body2' fontWeight={700} fontFamily='monospace' sx={{ minWidth: 70 }}>
                              {stat.action}
                            </Typography>
                            <Chip
                              label={stat.count.toLocaleString()}
                              size='small'
                              sx={{
                                height: 20,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                bgcolor: '#775DD015',
                                color: '#775DD0'
                              }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Typography variant='caption' color='success.main' fontWeight={700}>
                              ✓ {stat.successCount.toLocaleString()}
                            </Typography>
                            {stat.failedCount > 0 && (
                              <Typography variant='caption' color='error.main' fontWeight={700}>
                                ✗ {stat.failedCount.toLocaleString()}
                              </Typography>
                            )}
                            <Typography
                              variant='caption'
                              color='text.disabled'
                              sx={{ minWidth: 36, textAlign: 'right' }}
                            >
                              {successPct}%
                            </Typography>
                          </Box>
                        </Box>

                        {/* Two-layer bar: relative width (volume) + success fill */}
                        <Box sx={{ position: 'relative', height: 10, bgcolor: 'action.hover', borderRadius: 5 }}>
                          {/* Volume bar (grey) */}
                          <Box
                            sx={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              height: '100%',
                              width: `${barWidth}%`,
                              bgcolor: 'divider',
                              borderRadius: 5
                            }}
                          />
                          {/* Success fill (green) */}
                          <Box
                            sx={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              height: '100%',
                              width: `${(successPct / 100) * barWidth}%`,
                              bgcolor: stat.failedCount > 0 ? 'success.main' : '#00E396',
                              borderRadius: 5,
                              transition: 'width 0.5s ease'
                            }}
                          />
                          {/* Failed fill (red) — right side of volume bar */}
                          {stat.failedCount > 0 && (
                            <Box
                              sx={{
                                position: 'absolute',
                                left: `${(successPct / 100) * barWidth}%`,
                                top: 0,
                                height: '100%',
                                width: `${(stat.failedCount / stat.count) * barWidth}%`,
                                bgcolor: 'error.main',
                                borderRadius: 5,
                                transition: 'width 0.5s ease'
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                    )
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* ── Activity Summary ── */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', height: '100%' }}
          >
            <CardHeader
              title={
                <Typography variant='h6' fontWeight={700}>
                  {t.activitySummary}
                </Typography>
              }
            />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Success/Fail ratio ring */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    p: 2.5,
                    bgcolor: 'action.hover',
                    borderRadius: 3
                  }}
                >
                  {/* SVG donut */}
                  <Box sx={{ flexShrink: 0 }}>
                    {loading ? (
                      <Skeleton variant='circular' width={80} height={80} />
                    ) : (
                      <svg width={80} height={80} viewBox='0 0 80 80'>
                        <circle
                          cx={40}
                          cy={40}
                          r={32}
                          fill='none'
                          stroke='var(--mui-palette-error-lighter, #fde8e8)'
                          strokeWidth={12}
                        />
                        <circle
                          cx={40}
                          cy={40}
                          r={32}
                          fill='none'
                          stroke='#00E396'
                          strokeWidth={12}
                          strokeDasharray={`${(successRate ?? 0) * 2.01} 201`}
                          strokeLinecap='round'
                          transform='rotate(-90 40 40)'
                          style={{ transition: 'stroke-dasharray 0.6s ease' }}
                        />
                        <text x={40} y={44} textAnchor='middle' fontSize={14} fontWeight={700} fill='currentColor'>
                          {successRate ?? 0}%
                        </text>
                      </svg>
                    )}
                  </Box>
                  <Box>
                    <Typography variant='body2' color='text.secondary' mb={0.5}>
                      {t.successfulActions}
                    </Typography>
                    {loading ? (
                      <Skeleton width={80} height={28} />
                    ) : (
                      <Typography variant='h5' fontWeight={700} color='success.main'>
                        {totalSuccess.toLocaleString()}
                      </Typography>
                    )}
                    <Typography variant='body2' color='text.secondary' mt={1} mb={0.5}>
                      {t.failedActions}
                    </Typography>
                    {loading ? (
                      <Skeleton width={60} height={28} />
                    ) : (
                      <Typography variant='h5' fontWeight={700} color='error.main'>
                        {totalFailed.toLocaleString()}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {/* Total logs row */}
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      bgcolor: '#775DD015',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <i className='ri-file-list-3-line' style={{ fontSize: 20, color: '#775DD0' }} />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant='body2' color='text.secondary'>
                      {t.totalSystemLogs}
                    </Typography>
                  </Box>
                  {loading ? (
                    <Skeleton width={60} height={28} />
                  ) : (
                    <Typography variant='h5' fontWeight={700} color='#775DD0'>
                      {(data?.totalLogs ?? 0).toLocaleString()}
                    </Typography>
                  )}
                </Box>

                {/* Tracking period */}
                {!loading && data && (
                  <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant='caption' color='text.secondary' fontWeight={700} display='block' mb={0.75}>
                      {t.trackingPeriod}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Chip
                        label={fmtDate(data.periodFrom)}
                        size='small'
                        variant='outlined'
                        sx={{ fontSize: '0.72rem' }}
                      />
                      <Typography variant='caption' color='text.disabled'>
                        →
                      </Typography>
                      <Chip
                        label={fmtDate(data.periodTo)}
                        size='small'
                        variant='outlined'
                        sx={{ fontSize: '0.72rem' }}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Spin animation for refresh icon */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </Box>
  )
}

export default AuditLogsDashboard
