'use client'

/**
 * ControlStepReview
 *
 * Final wizard step for the Control modal — shows a read-only summary of
 * everything the user entered, plus the attachments they uploaded.
 *
 * Mirrors the pattern used in HazardStepReview:
 * - ReviewSection cards with coloured headers
 * - ReviewField for individual values
 * - Live attachment fetch using savedControlId
 */

import { useEffect, useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Chip from '@mui/material/Chip'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { getControlAttachments } from '@/services/attachmentService'
import type { Attachment } from '@/services/attachmentService'
import { getFileIcon, formatFileSize } from '@/services/attachmentService'
import type { ControlFormState } from './ControlModal'
import type { LockedRisk } from './ControlModal'
import type { RiskListItemDTO } from '@/services/riskService'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

// ─── Sub-components ───────────────────────────────────────────────────────────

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

// ─── Props ────────────────────────────────────────────────────────────────────

type TranslatedControlType = {
  index: number
  displayName: string
  displayNameAr: string
}

type Props = {
  form: ControlFormState
  savedControlId: string | null
  risks: RiskListItemDTO[]
  lockedRisk: LockedRisk | null
  users: User[]
  departments: Department[]
  translatedControlTypes: TranslatedControlType[]
  /** m = t?.controls?.modal — passed in to avoid re-calling the hook */
  m: any
}

// ─── Component ────────────────────────────────────────────────────────────────

const ControlStepReview = ({
  form,
  savedControlId,
  risks,
  lockedRisk,
  users,
  departments,
  translatedControlTypes,
  m
}: Props) => {
  const t = useRiskTranslations()
  const rv = m?.review
  const rs = rv?.sections
  const rf = rv?.fields
  const at = t?.attachments

  // Fetch attachments uploaded in the previous step
  const [attachments, setAttachments] = useState<Attachment[]>([])
  useEffect(() => {
    if (!savedControlId) return
    getControlAttachments(savedControlId)
      .then(setAttachments)
      .catch(() => {})
  }, [savedControlId])

  // Resolve display values
  const riskItem = lockedRisk
    ? { riskNumber: lockedRisk.riskNumber, title: lockedRisk.title, titleAr: lockedRisk.titleAr }
    : risks.find(r => r.id === form.riskRegisterId)

  const controlTypeName =
    translatedControlTypes.find(ct => ct.index === form.controlType)?.displayName ?? String(form.controlType)

  const responsibleUser = users.find(u => u.id === form.responsibleUserId)
  const responsibleUserName = responsibleUser
    ? ((responsibleUser as any).fullName ?? (responsibleUser as any).userName ?? responsibleUser.id)
    : null

  const responsibleDept = departments.find(d => d.id === form.responsibleDepartmentId)
  const responsibleDeptName = responsibleDept?.name ?? null

  const formatDate = (iso: string) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : null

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
          {rv?.subtitle ?? 'Confirm all details before closing'}
        </Typography>
      </Box>

      {/* Classification */}
      <ReviewSection icon='ri-links-line' title={rs?.classification ?? 'Classification'} color='primary'>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
          {riskItem && (
            <Box>
              <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
                {rf?.riskRegister ?? 'Risk Register'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {riskItem.riskNumber && (
                  <Chip
                    label={riskItem.riskNumber}
                    size='small'
                    color='primary'
                    variant='tonal'
                    sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.72rem' }}
                  />
                )}
                <Typography variant='body2' fontWeight={600}>
                  {riskItem.title}
                </Typography>
              </Box>
              {riskItem.titleAr && (
                <Typography variant='caption' color='text.secondary' dir='rtl' display='block' sx={{ mt: 0.25 }}>
                  {riskItem.titleAr}
                </Typography>
              )}
            </Box>
          )}
          <ReviewField label={rf?.controlType ?? 'Control Type'} value={controlTypeName} />
        </Box>
      </ReviewSection>

      {/* Description */}
      <ReviewSection icon='ri-file-text-line' title={rs?.description ?? 'Description'} color='warning'>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
          <ReviewField label={rf?.descriptionEn ?? 'Description (EN)'} value={form.description} />
          {form.descriptionAr && (
            <ReviewField label={rf?.descriptionAr ?? 'Description (AR)'} value={form.descriptionAr} dir='rtl' />
          )}
        </Box>
      </ReviewSection>

      {/* Responsibility & Timeline */}
      {(responsibleUserName || responsibleDeptName || form.startDate || form.dueDate) && (
        <ReviewSection
          icon='ri-user-settings-line'
          title={rs?.responsibility ?? 'Responsibility & Timeline'}
          color='info'
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2.5 }}>
            {responsibleUserName && (
              <ReviewField label={rf?.responsibleUser ?? 'Responsible User'} value={responsibleUserName} />
            )}
            {responsibleDeptName && (
              <ReviewField label={rf?.responsibleDepartment ?? 'Responsible Department'} value={responsibleDeptName} />
            )}
            {form.startDate && <ReviewField label={rf?.startDate ?? 'Start Date'} value={formatDate(form.startDate)} />}
            {form.dueDate && <ReviewField label={rf?.dueDate ?? 'Due Date'} value={formatDate(form.dueDate)} />}
          </Box>
        </ReviewSection>
      )}

      {/* Verification Method */}
      {(form.verificationMethod || form.verificationMethodAr) && (
        <ReviewSection icon='ri-search-eye-line' title={rs?.verification ?? 'Verification Method'} color='success'>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
            {form.verificationMethod && (
              <ReviewField
                label={rf?.verificationMethodEn ?? 'Verification Method (EN)'}
                value={form.verificationMethod}
              />
            )}
            {form.verificationMethodAr && (
              <ReviewField
                label={rf?.verificationMethodAr ?? 'Verification Method (AR)'}
                value={form.verificationMethodAr}
                dir='rtl'
              />
            )}
          </Box>
        </ReviewSection>
      )}

      {/* Attachments */}
      <ReviewSection
        icon='ri-attachment-2'
        title={rs?.attachments ?? at?.sectionTitle ?? 'Attachments'}
        color='primary'
      >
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

export default ControlStepReview
