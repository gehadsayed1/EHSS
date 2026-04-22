'use client'

import { Box, Typography, Paper, Chip } from '@mui/material'
import type { HazardFormState } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = { form: HazardFormState }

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

const HazardStepReview = ({ form }: Props) => {
  const t = useRiskTranslations()
  const rv = t?.hazard?.review
  const rf = rv?.fields
  const rs = rv?.sections
  const cs = t?.hazard?.controlsStep

  const statusLabels = t?.hazard?.form?.statusOptions
  const statusLabel = [
    statusLabels?.open ?? 'Open',
    statusLabels?.inProgress ?? 'In Progress',
    statusLabels?.monitored ?? 'Monitored',
    statusLabels?.closed ?? 'Closed'
  ][form.status]

  const controlTypeLabel = (type: number) =>
    cs?.types?.[String(type)] ?? t?.enums?.controlType?.[String(type)] ?? `${type}`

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

      {/* Classification */}
      <ReviewSection icon='ri-map-pin-2-line' title={rs?.classification ?? 'Classification'} color='primary'>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2.5 }}>
          <ReviewField
            label={rf?.location ?? 'Location'}
            value={form.locationId ? (rf?.locationSelected ?? 'Selected') : null}
          />
          <ReviewField label={rf?.source ?? 'Source'} value={form.source} />
          <ReviewField label={rf?.status ?? 'Status'} value={statusLabel} />
        </Box>
      </ReviewSection>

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

      {/* Controls */}
      <ReviewSection icon='ri-shield-check-line' title={rs?.controls ?? 'Controls'} color='success'>
        {form.controls.length === 0 ? (
          <Typography variant='body2' color='text.disabled'>
            {rv?.noControls ?? 'No controls defined.'}
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {form.controls.map((ctrl, ci) => (
              <Box key={ctrl._key} sx={{ pl: 2, borderLeft: '3px solid', borderLeftColor: 'success.main' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                  <Typography variant='caption' color='text.disabled' fontWeight={600}>
                    #{ci + 1}
                  </Typography>
                  <Chip
                    label={controlTypeLabel(ctrl.controlType)}
                    size='small'
                    color='success'
                    variant='tonal'
                    sx={{ fontSize: '0.7rem', fontWeight: 700 }}
                  />
                  {ctrl.requiredPPE.map(p => (
                    <Chip key={p} label={p} size='small' variant='outlined' sx={{ fontSize: '0.68rem' }} />
                  ))}
                </Box>
                <Typography variant='body2'>{ctrl.description || '—'}</Typography>
                {ctrl.descriptionAr && (
                  <Typography variant='caption' color='text.secondary' dir='rtl' display='block' sx={{ mt: 0.25 }}>
                    {ctrl.descriptionAr}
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
