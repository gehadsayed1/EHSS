'use client'

/**
 * AuditLogStats — statistics panel.
 *
 * Renders KPI cards + per-action breakdown from /AuditLogs/statistics.
 *
 * Real API response shape (verified 2026-04-29):
 *   { totalLogs, periodFrom, periodTo, statistics: [{ action, count, successCount, failedCount }] }
 */

import { Box, Card, CardContent, CardHeader, Grid, Typography, Skeleton, Alert, Chip } from '@mui/material'
import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import { useAuditLogStats } from '../hooks/useAuditLogStats'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'

type Props = {
  from?: string
  to?: string
}

const ACCENT = '#775DD0'

// Format an ISO datetime string to a readable local date
const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return iso
  }
}

const AuditLogStats = ({ from, to }: Props) => {
  const t = useAuditLogTranslations()
  const { data, isLoading, isError } = useAuditLogStats({ from, to })

  if (isError) {
    return (
      <Alert severity='warning' sx={{ borderRadius: '10px' }}>
        {t.stats.errorLoading}
      </Alert>
    )
  }

  // Derive totals from the statistics array
  const totalSuccess = data?.statistics?.reduce((sum, s) => sum + s.successCount, 0) ?? 0
  const totalFailed = data?.statistics?.reduce((sum, s) => sum + s.failedCount, 0) ?? 0
  const successRate =
    totalSuccess + totalFailed > 0 ? Math.round((totalSuccess / (totalSuccess + totalFailed)) * 100) : null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* ── KPI cards ── */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <ModuleStatCard
            label={t.stats.totalLogs}
            value={data?.totalLogs ?? 0}
            icon='ri-file-list-3-line'
            color={ACCENT}
            loading={isLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <ModuleStatCard
            label={t.stats.success}
            value={totalSuccess}
            icon='ri-checkbox-circle-line'
            color='#00E396'
            loading={isLoading}
            subtitle={successRate !== null ? t.stats.successRate.replace('{rate}', String(successRate)) : undefined}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <ModuleStatCard
            label={t.stats.failed}
            value={totalFailed}
            icon='ri-error-warning-line'
            color='#FF4560'
            loading={isLoading}
          />
        </Grid>
        {/* Period range card */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              {isLoading ? (
                <>
                  <Skeleton width={80} height={20} sx={{ mb: 1 }} />
                  <Skeleton width={120} height={16} />
                  <Skeleton width={120} height={16} />
                </>
              ) : (
                <>
                  <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
                    Period
                  </Typography>
                  <Typography variant='body2' fontWeight={600}>
                    {data?.periodFrom ? fmtDate(data.periodFrom) : '—'}
                  </Typography>
                  <Typography variant='caption' color='text.disabled'>
                    →
                  </Typography>
                  <Typography variant='body2' fontWeight={600}>
                    {data?.periodTo ? fmtDate(data.periodTo) : '—'}
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ── Action distribution ── */}
      {(isLoading || (data?.statistics && data.statistics.length > 0)) && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardHeader
            title={
              <Typography variant='h6' fontWeight={700}>
                {t.stats.actionDistribution}
              </Typography>
            }
          />
          <CardContent sx={{ pt: 0 }}>
            {isLoading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[1, 2, 3, 4].map(i => (
                  <Box key={i}>
                    <Skeleton width={120} height={16} sx={{ mb: 0.5 }} />
                    <Skeleton width='100%' height={8} sx={{ borderRadius: 4 }} />
                  </Box>
                ))}
              </Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {data?.statistics?.map(stat => {
                  const total = stat.count || 1
                  const successPct = Math.round((stat.successCount / total) * 100)
                  return (
                    <Box key={stat.action}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant='body2' fontWeight={700} fontFamily='monospace'>
                            {stat.action}
                          </Typography>
                          <Chip
                            label={stat.count.toLocaleString()}
                            size='small'
                            sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                          />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                          <Typography variant='caption' color='success.main' fontWeight={600}>
                            ✓ {stat.successCount.toLocaleString()}
                          </Typography>
                          {stat.failedCount > 0 && (
                            <Typography variant='caption' color='error.main' fontWeight={600}>
                              ✗ {stat.failedCount.toLocaleString()}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                      {/* Success bar */}
                      <Box sx={{ position: 'relative', height: 6, bgcolor: 'error.lighter', borderRadius: 3 }}>
                        <Box
                          sx={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            height: '100%',
                            width: `${successPct}%`,
                            bgcolor: 'success.main',
                            borderRadius: 3,
                            transition: 'width 0.4s ease'
                          }}
                        />
                      </Box>
                    </Box>
                  )
                })}
              </Box>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

export default AuditLogStats
