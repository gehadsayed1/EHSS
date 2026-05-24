'use client'

import { useParams } from 'next/navigation'

import { Box, Typography, Card, CardContent, Grid } from '@mui/material'

import { usePermitDetail } from './PermitDetailContext'
import PermitStatusBadge from '../components/PermitStatusBadge'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

const DetailItem = ({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <i className={icon} style={{ fontSize: 15, opacity: 0.6 }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem' }}>
        {label}
      </Typography>
      <Typography variant='body2' color='text.primary' fontWeight={600} sx={{ mt: 0.25 }}>
        {value || '\u2014'}
      </Typography>
    </Box>
  </Box>
)

const PermitOverviewContent = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { permit: p } = usePermitDetail()
  const t = useConfinedSpaceTranslations()

  if (!p) return null

  const ov = t?.detail?.overview
  const f = ov?.fields

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
      <CardContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Box>
            <Typography variant='h4' fontWeight={700} sx={{ fontFamily: 'monospace', color: 'warning.main', mb: 0.5 }}>
              {p.permitNumber}
            </Typography>
            <Typography variant='body1' color='text.secondary' sx={{ mb: 1 }}>
              {p.templateName}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <PermitStatusBadge status={p.status} statusName={p.statusName} size='small' />
              <Typography variant='caption' color='text.secondary'>
                {f?.created ?? 'Created'}: {new Date(p.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-map-pin-line' label={f?.location ?? 'Location'} value={isAr ? p.locationAr || p.location : p.location} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-flag-2-line' label={f?.status ?? 'Status'} value={<PermitStatusBadge status={p.status} statusName={p.statusName} size='small' />} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-user-star-line' label={f?.supervisor ?? 'Supervisor'} value={p.supervisorName ?? '\u2014'} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-shield-user-line' label={f?.safetySupervisor ?? 'Safety Supervisor'} value={p.safetySupervisorName ?? '\u2014'} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-calendar-event-line' label={f?.startDate ?? 'Start Date'} value={new Date(p.startDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <DetailItem icon='ri-calendar-close-line' label={f?.endDate ?? 'End Date'} value={new Date(p.endDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <DetailItem icon='ri-map-pin-2-line' label={f?.boundaries ?? 'Boundaries'} value={isAr ? p.boundariesAr || p.boundaries : p.boundaries ?? '\u2014'} />
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  )
}

export default PermitOverviewContent
