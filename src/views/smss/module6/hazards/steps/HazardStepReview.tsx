'use client'

import { useEffect, useState } from 'react'
import { Box, Typography, Paper, Chip } from '@mui/material'
import type { HazardFormState } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { getHazardAttachments } from '@/services/attachmentService'
import type { Attachment } from '@/services/attachmentService'
import { getFileIcon, formatFileSize } from '@/services/attachmentService'

type Props = {
  form: HazardFormState
  /** ID of the already-saved hazard — used to show attachment count in the review */
  savedHazardId?: string | null
  /** Sites list for resolving locationId → location name */
  sites?: import('@/services/sitesService').Site[]
}

const ReviewField = ({ label, value, dir }: { label: string; value?: string | null; dir?: 'rtl' }) => (
  <Box>
    <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
      {label}
    </Typography>
    <Typography variant='body2' fontWeight={600} dir={dir}>
      {value || <span style={{ opacity: 0.35, fontWeight: 400 }}>—</span>}
    </Typography>
  </Box>
)

const ReviewSection = ({
  icon,
  title,
  color,
  children
}: {
  icon: string
  title: string
  color: string
  children: React.ReactNode
}) => (
  <Paper elevation={0} sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}>
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        bgcolor: `${color}.lighter`,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        gap: 1
      }}
    >
      <i className={icon} style={{ fontSize: 15, color: `var(--mui-palette-${color}-main)` }} />
      <Typography variant='subtitle2' fontWeight={700} color={`${color}.dark`}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: 3 }}>{children}</Box>
  </Paper>
)

const HazardStepReview = ({ form, savedHazardId, sites = [] }: Props) => {
  const t = useRiskTranslations()
  const rv = t?.hazard?.review
  const rf = rv?.fields
  const rs = rv?.sections
  const at = t?.attachments

  // Resolve location name from sites list
  const locationName = form.locationId ? (sites.find(s => s.id === form.locationId)?.name ?? null) : null

  // Fetch attachment list so the review can show what was uploaded
  const [attachments, setAttachments] = useState<Attachment[]>([])
  useEffect(() => {
    if (!savedHazardId) return
    getHazardAttachments(savedHazardId)
      .then(setAttachments)
      .catch(() => {})
  }, [savedHazardId])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Page heading */}
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: 'success.lighter',
            mb: 2
          }}
        >
          <i className='ri-checkbox-circle-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {rv?.title ?? 'Review & Submit'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {rv?.subtitle ?? 'Confirm all details before saving'}
        </Typography>
      </Box>

      {/* Identity */}
      <ReviewSection icon='ri-alert-line' title={rs?.hazardIdentity ?? 'Hazard Identity'} color='warning'>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
          <ReviewField label={rf?.hazardTypeEn ?? 'Hazard Type (EN)'} value={form.hazardType} />
          <ReviewField label={rf?.hazardTypeAr ?? 'Hazard Type (AR)'} value={form.hazardTypeAr} dir='rtl' />
          <ReviewField label={rf?.descriptionEn ?? 'Description (EN)'} value={form.description} />
          <ReviewField label={rf?.descriptionAr ?? 'Description (AR)'} value={form.descriptionAr} dir='rtl' />
          {form.taskOrProcess && (
            <ReviewField label={rf?.taskProcessEn ?? 'Task / Process (EN)'} value={form.taskOrProcess} />
          )}
          {form.taskOrProcessAr && (
            <ReviewField label={rf?.taskProcessAr ?? 'Task / Process (AR)'} value={form.taskOrProcessAr} dir='rtl' />
          )}
          {form.potentialConsequence && (
            <ReviewField
              label={rf?.potentialConsequenceEn ?? 'Potential Consequence (EN)'}
              value={form.potentialConsequence}
            />
          )}
          {form.potentialConsequenceAr && (
            <ReviewField
              label={rf?.potentialConsequenceAr ?? 'Potential Consequence (AR)'}
              value={form.potentialConsequenceAr}
              dir='rtl'
            />
          )}
        </Box>
      </ReviewSection>

      {/* Classification — only shown when at least one field has a value */}
      {(locationName || form.source || form.sourceId) && (
        <ReviewSection icon='ri-map-pin-2-line' title={rs?.classification ?? 'Classification'} color='primary'>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2.5 }}>
            {locationName && <ReviewField label={rf?.location ?? 'Location'} value={locationName} />}
            {form.source && <ReviewField label={rf?.source ?? 'Source'} value={form.source} />}
            {form.sourceId && <ReviewField label={rf?.sourceId ?? 'Source Reference ID'} value={form.sourceId} />}
          </Box>
        </ReviewSection>
      )}

      {/* Risk Link */}
      {form.linkedRisk && (
        <ReviewSection icon='ri-links-line' title={rs?.linkedRisk ?? 'Linked Risk'} color='info'>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Chip
              label={form.linkedRisk.riskNumber}
              size='small'
              color='info'
              variant='tonal'
              sx={{ fontFamily: 'monospace', fontWeight: 700 }}
            />
            <Box>
              <Typography variant='body2' fontWeight={600}>
                {form.linkedRisk.title}
              </Typography>
              {form.linkedRisk.titleAr && (
                <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                  {form.linkedRisk.titleAr}
                </Typography>
              )}
            </Box>
          </Box>
        </ReviewSection>
      )}

      {/* Attachments summary */}
      <ReviewSection icon='ri-attachment-2' title={at?.sectionTitle ?? 'Attachments'} color='primary'>
        {attachments.length === 0 ? (
          <Typography variant='body2' color='text.disabled'>
            {at?.empty ?? 'No attachments uploaded.'}
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {attachments.map(a => (
              <Box
                key={a.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  p: 1,
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '7px',
                    bgcolor: 'primary.lighter',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <i
                    className={getFileIcon(a.fileName, a.fileType)}
                    style={{ fontSize: 14, color: 'var(--mui-palette-primary-main)' }}
                  />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='body2' fontWeight={600} noWrap>
                    {a.fileName}
                  </Typography>
                  <Typography variant='caption' color='text.disabled'>
                    {formatFileSize(a.fileSize)}
                  </Typography>
                </Box>
                {a.description && (
                  <Typography variant='caption' color='text.secondary' noWrap sx={{ maxWidth: 160 }}>
                    {a.description}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        )}
      </ReviewSection>
    </Box>
  )
}

export default HazardStepReview
