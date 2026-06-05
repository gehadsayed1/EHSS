'use client'

import { useParams } from 'next/navigation'

import { useSession } from 'next-auth/react'

import { Box, Typography, Grid, Chip, Divider } from '@mui/material'

import type { ObservationListItemDTO } from '@/server/queries/observationQueries'
import ObservationStatusBadge from '../list/ObservationStatusBadge'
import ObservationTypeBadge from '../list/ObservationTypeBadge'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import { OBSERVATION_URGENCY_LABELS } from '../constants/observationConstants'

interface Props {
  observation: ObservationListItemDTO
}

const FieldRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Typography variant='caption' component='div' color='text.secondary' fontWeight={600} sx={{ display: 'block', mb: 0.25 }}>
      {label}
    </Typography>
    <Typography variant='body2' component='div' fontWeight={500}>
      {value ?? '\u2014'}
    </Typography>
  </Grid>
)

const SectionTitle = ({ title }: { title: string }) => (
  <Typography variant='subtitle2' fontWeight={700} color='primary.main' sx={{ mb: 2, mt: 1 }}>
    {title}
  </Typography>
)

const ObservationOverviewContent = ({ observation }: Props) => {
  const { data: session } = useSession()
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useObservationTranslations()
  const f = t?.detail?.overview?.fields
  const sessionName = isAr ? session?.user?.fullNameAr || session?.user?.fullName : session?.user?.fullName

  const reporterName = isAr
    ? observation.reporterNameAr || observation.reporterName || sessionName
    : observation.reporterName || sessionName

  const urgency = observation.urgency != null
    ? OBSERVATION_URGENCY_LABELS.find(u => u.value === observation.urgency)
    : null

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant='h6' fontWeight={700} sx={{ mb: 2 }}>
          {t?.detail?.overview?.title ?? 'Observation Details'}
        </Typography>
        <Grid container spacing={2}>
          <FieldRow label={f?.observationNumber ?? 'Observation #'} value={
            <Typography variant='body2' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
              {observation.observationNumber}
            </Typography>
          } />
          <FieldRow label={f?.type ?? 'Type'} value={<ObservationTypeBadge type={observation.type} size='small' />} />
          <FieldRow label={f?.status ?? 'Status'} value={<ObservationStatusBadge status={observation.status} statusName={observation.statusName} size='small' />} />
          <FieldRow label={f?.location ?? 'Location'} value={isAr ? observation.locationAr || observation.location : observation.location} />
          <FieldRow label={f?.reporter ?? 'Reported by'} value={reporterName} />
          <FieldRow label={f?.createdDate ?? 'Submitted on'} value={observation.createdAt ? new Date(observation.createdAt).toLocaleDateString() : '\u2014'} />
        </Grid>
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box sx={{ mb: 3 }}>
        <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
          {f?.description ?? 'Description'}
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ whiteSpace: 'pre-wrap' }}>
          {isAr ? observation.descriptionAr || observation.description : observation.description}
        </Typography>
      </Box>

      {observation.assignedToUserId && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.reviewSection ?? 'Review & Assignment'} />
          <Grid container spacing={2}>
            {observation.assignedToUserName && (
              <FieldRow label={t?.detail?.overview?.assignedTo ?? 'Assigned To'} value={observation.assignedToUserName} />
            )}
            {observation.assignedToDepartmentName && (
              <FieldRow label={t?.detail?.overview?.assignedDepartment ?? 'Assigned Department'} value={
                isAr ? observation.assignedToDepartmentNameAr || observation.assignedToDepartmentName : observation.assignedToDepartmentName
              } />
            )}
            {urgency && (
              <FieldRow label={t?.review?.fields?.urgency ?? 'Urgency'} value={
                <Chip size='small' label={isAr ? urgency.labelAr : urgency.labelEn}
                  sx={{ fontWeight: 600, color: urgency.color, bgcolor: `${urgency.color}15`, borderRadius: '6px' }} />
              } />
            )}
            {observation.dueDate && (
              <FieldRow label={t?.detail?.overview?.dueDate ?? 'Due Date'} value={new Date(observation.dueDate).toLocaleDateString()} />
            )}
            {observation.correctiveAction && (
              <FieldRow label={t?.detail?.overview?.correctiveAction ?? 'Corrective Action'} value={
                isAr ? observation.correctiveActionAr || observation.correctiveAction : observation.correctiveAction
              } />
            )}
            {observation.reviewerNotes && (
              <FieldRow label={t?.detail?.overview?.reviewerNotes ?? 'Reviewer Notes'} value={observation.reviewerNotes} />
            )}
            {observation.reviewedByName && (
              <FieldRow label='Reviewed By' value={observation.reviewedByName} />
            )}
          </Grid>
        </>
      )}

      {observation.completedAt && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.completionSection ?? 'Completion'} />
          <Grid container spacing={2}>
            {observation.completedByName && (
              <FieldRow label={t?.detail?.overview?.completedBy ?? 'Completed By'} value={observation.completedByName} />
            )}
            <FieldRow label={t?.detail?.overview?.completedAt ?? 'Completed At'} value={new Date(observation.completedAt).toLocaleDateString()} />
          </Grid>
        </>
      )}

      {observation.closedAt && (
        <>
          <Divider sx={{ my: 3 }} />
          <SectionTitle title={t?.detail?.overview?.closeSection ?? 'Closure'} />
          <Grid container spacing={2}>
            {observation.closedByName && (
              <FieldRow label={t?.detail?.overview?.closedBy ?? 'Closed By'} value={observation.closedByName} />
            )}
            <FieldRow label={t?.detail?.overview?.closedAt ?? 'Closed At'} value={new Date(observation.closedAt).toLocaleDateString()} />
          </Grid>
        </>
      )}
    </Box>
  )
}

export default ObservationOverviewContent
