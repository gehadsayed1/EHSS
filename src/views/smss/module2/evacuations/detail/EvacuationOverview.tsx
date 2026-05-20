'use client'

import { Box, Typography, Grid, Divider, Chip } from '@mui/material'
import { useParams } from 'next/navigation'
import { useEvacuationDetail } from './EvacuationDetailContext'
import EvacuationStatusBadge from '../components/EvacuationStatusBadge'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

const InfoRow = ({ label, value, icon }: { label: string; value: React.ReactNode; icon?: string }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
    <Typography
      variant='caption'
      fontWeight={600}
      color='text.secondary'
      sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
    >
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      {icon && <i className={icon} style={{ fontSize: 14, opacity: 0.5 }} />}
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant='body2' fontWeight={500} color='text.primary'>
          {value || '—'}
        </Typography>
      ) : (
        value
      )}
    </Box>
  </Box>
)

const EvacuationOverview = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { evacuation } = useEvacuationDetail()
  const t = useEvacuationTranslations()
  const ov = t.detail.overview

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Core details */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.evacuationNumber}
            icon='ri-hashtag'
            value={
              <Typography variant='body2' fontWeight={700} sx={{ fontFamily: 'monospace', color: 'warning.dark' }}>
                {evacuation.evacuationNumber}
              </Typography>
            }
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.type}
            icon='ri-flag-line'
            value={
              <Chip
                size='small'
                label={evacuation.type === 0 ? t.type.drill : t.type.actual}
                sx={{
                  height: 22,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  ...(evacuation.type === 0
                    ? { color: 'info.dark', bgcolor: 'info.lighter' }
                    : { color: 'error.dark', bgcolor: 'error.lighter' })
                }}
              />
            }
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow
            label={ov.status}
            value={<EvacuationStatusBadge status={evacuation.status} statusName={evacuation.statusName} size='small' />}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.location} icon='ri-map-pin-line' value={evacuation.location} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.scheduledDate} icon='ri-calendar-line' value={formatDate(evacuation.triggeredAt)} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.createdBy} icon='ri-user-line' value={evacuation.createdByName} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.startTime} icon='ri-play-circle-line' value={formatDate(evacuation.startTime)} />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <InfoRow label={ov.endTime} icon='ri-stop-circle-line' value={formatDate(evacuation.endTime)} />
        </Grid>

        {evacuation.actualTimeMinutes !== null && (
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <InfoRow
              label={ov.actualTime}
              icon='ri-timer-line'
              value={`${evacuation.actualTimeMinutes} ${t.common.minutes}`}
            />
          </Grid>
        )}

        {evacuation.targetTimeMinutes !== undefined && evacuation.targetTimeMinutes !== null && (
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <InfoRow
              label={ov.targetTime}
              icon='ri-timer-flash-line'
              value={`${evacuation.targetTimeMinutes} ${t.common.minutes}`}
            />
          </Grid>
        )}
      </Grid>

      <Divider />

      {/* Description */}
      <Box>
        <Typography
          variant='caption'
          fontWeight={600}
          color='text.secondary'
          sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1 }}
        >
          {ov.description}
        </Typography>
        <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
          {evacuation.description || '—'}
        </Typography>
      </Box>

      {/* Findings */}
      {evacuation.findings && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1 }}
            >
              {ov.findings}
            </Typography>
            <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
              {evacuation.findings}
            </Typography>
          </Box>
        </>
      )}

      {/* Injuries */}
      {evacuation.hasInjuries && (
        <>
          <Divider />
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <i className='ri-first-aid-kit-line' style={{ fontSize: 16, color: 'var(--mui-palette-error-main)' }} />
              <Typography
                variant='caption'
                fontWeight={700}
                color='error.main'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem' }}
              >
                {ov.hasInjuries}
              </Typography>
            </Box>
            {evacuation.injuryDetails && (
              <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.7 }}>
                {evacuation.injuryDetails}
              </Typography>
            )}
          </Box>
        </>
      )}

      {/* General Procedures */}
      {evacuation.generalProcedures && evacuation.generalProcedures.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.procedures.title}
              <Chip
                size='small'
                label={evacuation.generalProcedures.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {evacuation.generalProcedures
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((proc, idx) => (
                  <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        bgcolor: 'primary.lighter',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        mt: 0.25
                      }}
                    >
                      <Typography variant='caption' fontWeight={700} color='primary.main' sx={{ fontSize: '0.7rem' }}>
                        {proc.order ?? idx + 1}
                      </Typography>
                    </Box>
                    <Typography variant='body2' color='text.primary' sx={{ lineHeight: 1.6 }}>
                      {isAr ? proc.stepAr || proc.step || `—` : proc.step || proc.stepAr || `—`}
                    </Typography>
                  </Box>
                ))}
            </Box>
          </Box>
        </>
      )}

      {/* Assembly Points */}
      {evacuation.assemblyPoints && evacuation.assemblyPoints.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.assemblyPoints.title}
              <Chip
                size='small'
                label={evacuation.assemblyPoints.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {evacuation.assemblyPoints.map((ap, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover'
                  }}
                >
                  <i
                    className='ri-map-pin-2-line'
                    style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                  />
                  <Box>
                    <Typography variant='body2' fontWeight={600}>
                      {isAr ? ap.nameAr || ap.name || `—` : ap.name || ap.nameAr || `—`}
                    </Typography>
                    {ap.location && (
                      <Typography variant='caption' color='text.secondary'>
                        {ap.location}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </>
      )}

      {/* Communication Channels */}
      {evacuation.communicationChannels && evacuation.communicationChannels.length > 0 && (
        <>
          <Divider />
          <Box>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.7rem', display: 'block', mb: 1.5 }}
            >
              {t.form.channels.title}
              <Chip
                size='small'
                label={evacuation.communicationChannels.length}
                sx={{ ml: 1, height: 20, fontSize: '0.65rem', fontWeight: 700 }}
              />
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {evacuation.communicationChannels.map((ch, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '8px',
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'action.hover'
                  }}
                >
                  <i
                    className='ri-community-line'
                    style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                  />
                  <Box>
                    <Typography variant='body2' fontWeight={600}>
                      {isAr ? ch.channelAr || ch.channel || `—` : ch.channel || ch.channelAr || `—`}
                    </Typography>
                    {ch.contact && (
                      <Typography variant='caption' color='text.secondary'>
                        {ch.contact}
                      </Typography>
                    )}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </>
      )}
    </Box>
  )
}

export default EvacuationOverview
