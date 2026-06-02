'use client'

import { Box, Typography, Paper, Grid, alpha, useTheme } from '@mui/material'
import { CalendarClock, MapPin, User, ShieldCheck, Building2, UserCog } from 'lucide-react'
import { useWorkPermitDetail } from './WorkPermitDetailContext'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import WorkPermitStatusBadge from '../components/WorkPermitStatusBadge'

interface FieldProps {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
}

const Field = ({ icon, label, value }: FieldProps) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box sx={{ mt: 0.25, color: 'text.secondary', opacity: 0.6 }}>{icon}</Box>
    <Box>
      <Typography variant='caption' color='text.secondary'>{label}</Typography>
      <Typography variant='body2' fontWeight={600}>{value || '-'}</Typography>
    </Box>
  </Box>
)

interface SignatureBadgeProps {
  signed: boolean
  signedAt: string | null
  assigneeName: string | null
  label: string
  signatureImg?: string | null
}

const SignatureBadge = ({ signed, signedAt, assigneeName, label, signatureImg }: SignatureBadgeProps) => {
  const theme = useTheme()
  const fmt = (dateStr: string) => {
    try { return new Date(dateStr).toLocaleString() } catch { return dateStr }
  }
  return (
    <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: signed ? 'success.main' : 'divider', bgcolor: signed ? 'success.lighter' : 'transparent' }}>
      <Typography variant='caption' color='text.secondary'>{label}</Typography>
      <Typography variant='body2' fontWeight={600}>{assigneeName || '-'}</Typography>
      {signed && signedAt ? (
        <Typography variant='caption' color='text.disabled'>{fmt(signedAt)}</Typography>
      ) : (
        <Typography variant='body2' color='text.disabled'>Pending</Typography>
      )}
      {signed && signatureImg && (
        <Box sx={{ mt: 1.5, pt: 1.5, borderTop: `1px solid ${alpha(theme.palette.divider, 0.3)}` }}>
          <Typography variant='caption' sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.6rem', color: 'text.disabled', display: 'block', mb: 0.5 }}>
            Signature
          </Typography>
          <Box sx={{ display: 'inline-block', p: 0.75, borderRadius: 1, bgcolor: '#fff', border: `1px solid ${alpha(theme.palette.divider, 0.5)}`, lineHeight: 0 }}>
            <img src={signatureImg} alt='signature' style={{ maxHeight: 48, maxWidth: 160, display: 'block', objectFit: 'contain' }} />
          </Box>
        </Box>
      )}
    </Box>
  )
}

const WorkPermitOverviewContent = () => {
  const { permit } = useWorkPermitDetail()
  const t = useWorkPermitTranslations()
  const theme = useTheme()

  const fmt = (dateStr: string) => {
    try { return new Date(dateStr).toLocaleString() } catch { return dateStr }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant='h6' fontWeight={700} sx={{ mb: 2 }}>
          {t?.detail?.overview?.title ?? 'Permit Details'}
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field
              icon={<Building2 size={16} />}
              label={t?.detail?.overview?.fields?.permitNumber ?? 'Permit Number'}
              value={permit.permitNumber}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
              <Box sx={{ mt: 0.25, color: 'text.secondary', opacity: 0.6 }}><ShieldCheck size={16} /></Box>
              <Box>
                <Typography variant='caption' color='text.secondary'>{t?.detail?.overview?.fields?.template ?? 'Template'}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant='body2' fontWeight={600}>{permit.templateName}</Typography>
                  <WorkPermitStatusBadge status={permit.status} size='small' />
                </Box>
              </Box>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field
              icon={<MapPin size={16} />}
              label={t?.detail?.overview?.fields?.location ?? 'Location'}
              value={permit.location || permit.locationAr}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field
              icon={<CalendarClock size={16} />}
              label={t?.detail?.overview?.fields?.startDate ?? 'Start Date'}
              value={fmt(permit.startTime)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field
              icon={<CalendarClock size={16} />}
              label={t?.detail?.overview?.fields?.endDate ?? 'End Date'}
              value={fmt(permit.endTime)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Field
              icon={<User size={16} />}
              label={t?.detail?.overview?.fields?.executor ?? 'Executor'}
              value={permit.executorName}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant='h6' fontWeight={700} sx={{ mb: 2 }}>
          {t?.detail?.overview?.fields?.deptHead ?? 'Signatures'}
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SignatureBadge
              signed={permit.isDeptHeadSigned}
              signedAt={permit.deptHeadSignedAt}
              assigneeName={permit.requestedByDeptHeadName}
              label={t?.detail?.overview?.fields?.deptHead ?? 'Department Head'}
              signatureImg={permit.deptHeadSignature}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SignatureBadge
              signed={permit.isGroupSupervisorSigned}
              signedAt={permit.groupSupervisorSignedAt}
              assigneeName={permit.requestedByGroupSupervisorName}
              label={t?.detail?.overview?.fields?.groupSupervisor ?? 'Group Supervisor'}
              signatureImg={permit.groupSupervisorSignature}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SignatureBadge
              signed={permit.isSafetySupervisorSigned}
              signedAt={permit.safetySupervisorSignedAt}
              assigneeName={permit.safetySupervisorName}
              label={t?.detail?.overview?.fields?.safetySupervisor ?? 'Safety Supervisor'}
              signatureImg={permit.safetySupervisorSignature}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SignatureBadge
              signed={permit.isExecutorCompleted}
              signedAt={permit.executorCompletedAt}
              assigneeName={permit.executorName}
              label={t?.detail?.tabs?.overview?.fields?.executor ?? 'Executor Completion'}
              signatureImg={permit.executorSignature}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <SignatureBadge
              signed={permit.isSafetyManagerClosed}
              signedAt={permit.safetyManagerClosedAt}
              assigneeName={null}
              label={t?.detail?.overview?.fields?.safetySupervisor ?? 'Safety Manager'}
              signatureImg={permit.safetyManagerSignature}
            />
          </Grid>
        </Grid>
      </Paper>

      {permit.createdByName && (
        <Typography variant='caption' color='text.disabled' sx={{ textAlign: 'right' }}>
          {t?.detail?.overview?.fields?.createdBy ?? 'Created by'}: {permit.createdByName} | {fmt(permit.createdAt)}
        </Typography>
      )}
    </Box>
  )
}

export default WorkPermitOverviewContent
