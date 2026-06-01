'use client'

import { Box, Typography, Paper, Grid, Chip, Divider } from '@mui/material'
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

const WorkPermitOverviewContent = () => {
  const { permit } = useWorkPermitDetail()
  const t = useWorkPermitTranslations()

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
              value={permit.executor?.fullName ?? permit.executor?.fullNameAr}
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
            <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: permit.signatures.deptHead ? 'success.main' : 'divider', bgcolor: permit.signatures.deptHead ? 'success.lighter' : 'transparent' }}>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.overview?.fields?.deptHead ?? 'Department Head'}</Typography>
              {permit.signatures.deptHead ? (
                <>
                  <Typography variant='body2' fontWeight={600}>{permit.signatures.deptHead.signedByName}</Typography>
                  <Typography variant='caption' color='text.disabled'>{fmt(permit.signatures.deptHead.signedAt)}</Typography>
                </>
              ) : (
                <Typography variant='body2' color='text.disabled'>Pending</Typography>
              )}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: permit.signatures.groupSupervisor ? 'success.main' : 'divider', bgcolor: permit.signatures.groupSupervisor ? 'success.lighter' : 'transparent' }}>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.overview?.fields?.groupSupervisor ?? 'Group Supervisor'}</Typography>
              {permit.signatures.groupSupervisor ? (
                <>
                  <Typography variant='body2' fontWeight={600}>{permit.signatures.groupSupervisor.signedByName}</Typography>
                  <Typography variant='caption' color='text.disabled'>{fmt(permit.signatures.groupSupervisor.signedAt)}</Typography>
                </>
              ) : (
                <Typography variant='body2' color='text.disabled'>Pending</Typography>
              )}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: permit.signatures.safetySupervisor ? 'success.main' : 'divider', bgcolor: permit.signatures.safetySupervisor ? 'success.lighter' : 'transparent' }}>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.overview?.fields?.safetySupervisor ?? 'Safety Supervisor'}</Typography>
              {permit.signatures.safetySupervisor ? (
                <>
                  <Typography variant='body2' fontWeight={600}>{permit.signatures.safetySupervisor.signedByName}</Typography>
                  <Typography variant='caption' color='text.disabled'>{fmt(permit.signatures.safetySupervisor.signedAt)}</Typography>
                </>
              ) : (
                <Typography variant='body2' color='text.disabled'>Pending</Typography>
              )}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: permit.signatures.executorCompletion ? 'success.main' : 'divider', bgcolor: permit.signatures.executorCompletion ? 'success.lighter' : 'transparent' }}>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.tabs?.overview?.fields?.executor ?? 'Executor Completion'}</Typography>
              {permit.signatures.executorCompletion ? (
                <>
                  <Typography variant='body2' fontWeight={600}>{permit.signatures.executorCompletion.signedByName}</Typography>
                  <Typography variant='caption' color='text.disabled'>{fmt(permit.signatures.executorCompletion.signedAt)}</Typography>
                </>
              ) : (
                <Typography variant='body2' color='text.disabled'>Pending</Typography>
              )}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Box sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: permit.signatures.safetyManager ? 'success.main' : 'divider', bgcolor: permit.signatures.safetyManager ? 'success.lighter' : 'transparent' }}>
              <Typography variant='caption' color='text.secondary'>{t?.detail?.overview?.fields?.safetySupervisor ?? 'Safety Manager'}</Typography>
              {permit.signatures.safetyManager ? (
                <>
                  <Typography variant='body2' fontWeight={600}>{permit.signatures.safetyManager.signedByName}</Typography>
                  <Typography variant='caption' color='text.disabled'>{fmt(permit.signatures.safetyManager.signedAt)}</Typography>
                </>
              ) : (
                <Typography variant='body2' color='text.disabled'>Pending</Typography>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {permit.createdBy && (
        <Typography variant='caption' color='text.disabled' sx={{ textAlign: 'right' }}>
          {t?.detail?.overview?.fields?.createdBy ?? 'Created by'}: {permit.createdBy.fullName ?? permit.createdBy.fullNameAr} | {fmt(permit.createdAt)}
        </Typography>
      )}
    </Box>
  )
}

export default WorkPermitOverviewContent
