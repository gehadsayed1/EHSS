'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Grid,
  Divider,
  Avatar,
  IconButton,
  Alert,
  Snackbar,
  Paper,
  CircularProgress
} from '@mui/material'
import { getControlTypeName } from '@/constants/controlTypes'
import { VerificationStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { useRiskDetail } from '../RiskDetailContext'
import ControlModal from '../../controls/ControlModal'
import type { ControlItem } from '@/services/controlService'
import { deleteControlAction } from '@/server/actions/controlActions'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

type ControlDetailsDialogProps = {
  open: boolean
  onClose: () => void
  control: any
  riskId: string
  riskNumber?: string
  riskTitle?: string
  riskTitleAr?: string
  ssrUsers?: User[]
  ssrDepartments?: Department[]
  onControlDeleted?: () => void
  onControlAdded?: () => void
  onControlUpdated?: () => void
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })

const InfoCard = ({
  icon,
  label,
  color = 'primary',
  children
}: {
  icon: string
  label: string
  color?: string
  children: React.ReactNode
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      border: '1.5px solid',
      borderColor: 'divider',
      borderRadius: '14px',
      height: '100%',
      transition: 'border-color 0.2s',
      '&:hover': { borderColor: `${color}.light` }
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: '8px',
          background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 13, color: 'white' }} />
      </Box>
      <Typography
        variant='caption'
        color='text.disabled'
        sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
    </Box>
    {children}
  </Paper>
)

const SectionHeader = ({ icon, color, title }: { icon: string; color: string; title: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      mb: 2,
      pb: 1.5,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '10px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 3px 8px rgba(var(--mui-palette-${color}-mainChannel) / 0.3)`
      }}
    >
      <i className={icon} style={{ fontSize: 15, color: 'white' }} />
    </Box>
    <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ letterSpacing: 0.3 }}>
      {title}
    </Typography>
  </Box>
)

const SubDialog = ({
  open,
  onClose,
  title,
  icon,
  accentColor = 'primary',
  children
}: {
  open: boolean
  onClose: () => void
  title: string
  icon?: string
  accentColor?: string
  children: React.ReactNode
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth='md'
    fullWidth
    PaperProps={{ sx: { borderRadius: '14px', overflow: 'hidden' } }}
  >
    <Box
      sx={{
        position: 'relative',
        px: 3,
        py: 2.5,
        background: `linear-gradient(135deg, var(--mui-palette-${accentColor}-dark) 0%, var(--mui-palette-${accentColor}-main) 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        '&::before': {
          content: '""',
          position: 'absolute',
          insetInlineStart: 0,
          top: 0,
          bottom: 0,
          width: 5,
          background: 'rgba(255,255,255,0.35)',
          borderRadius: '0 4px 4px 0'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {icon && (
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '14px',
              bgcolor: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: 20, color: '#fff' }} />
          </Box>
        )}
        <Typography variant='h6' fontWeight={700} color='white'>
          {title}
        </Typography>
      </Box>
      <IconButton
        onClick={onClose}
        size='small'
        sx={{
          color: 'rgba(255,255,255,0.75)',
          borderRadius: '10px',
          transition: 'all 0.2s',
          '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)', transform: 'rotate(90deg)' }
        }}
      >
        <i className='ri-close-line' style={{ fontSize: 18 }} />
      </IconButton>
    </Box>
    <DialogContent sx={{ p: 0 }}>{children}</DialogContent>
  </Dialog>
)

const ControlDetailsDialog = ({
  open,
  onClose,
  control,
  riskId,
  riskNumber,
  riskTitle,
  riskTitleAr,
  ssrUsers = [],
  ssrDepartments = [],
  onControlDeleted,
  onControlAdded,
  onControlUpdated
}: ControlDetailsDialogProps) => {
  const t = useRiskTranslations()
  const c = t?.controls
  const f = t?.controls?.fields
  const locale = useLocale()
  const isAr = locale === 'ar'
  const { departments, users } = useRiskDetail()

  const resolveUser = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const u = users.find(u => u.id === id)
      if (u) return isAr ? u.fullNameAr || u.fullName : u.fullName
    }
    return fallback ?? null
  }
  const resolveDept = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const d = departments.find(d => d.id === id)
      if (d) return isAr ? (d as any).nameAr || d.name : d.name
    }
    return fallback ?? null
  }

  const [showAddForm, setShowAddForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  if (!control) return null

  const controlTypeName = control.controlTypeName || getControlTypeName(control.controlType, isAr ? 'ar' : 'en')
  const vStatus = control.verificationStatus ?? VerificationStatus.NotVerified
  const vLabel = t?.enums?.verificationStatus?.[String(vStatus)] ?? ''
  const vColor: 'success' | 'warning' | 'error' =
    vStatus === VerificationStatus.Verified
      ? 'success'
      : vStatus === VerificationStatus.InProgress
        ? 'warning'
        : 'error'
  const vIcon =
    vStatus === VerificationStatus.Verified
      ? 'ri-checkbox-circle-line'
      : vStatus === VerificationStatus.InProgress
        ? 'ri-loader-4-line'
        : 'ri-close-circle-line'

  const handleDeleteControl = async () => {
    setLoading(true)
    try {
      const result = await deleteControlAction(control.id)
      if (!result.success) throw new Error(result.error ?? 'Failed to delete control')
      setConfirmOpen(false)
      setNotification({ open: true, message: c?.snackbar?.deleted ?? 'Control deleted.', severity: 'success' })
      onControlDeleted?.()
      setTimeout(() => onClose(), 1500)
    } catch {
      setNotification({ open: true, message: c?.delete?.failed ?? 'Failed to delete.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleControlAdded = () => {
    setShowAddForm(false)
    setNotification({ open: true, message: c?.snackbar?.created ?? 'Control added.', severity: 'success' })
    onControlAdded?.()
  }

  const handleControlUpdated = () => {
    setShowEditForm(false)
    setNotification({ open: true, message: c?.snackbar?.updated ?? 'Control updated.', severity: 'success' })
    onControlUpdated?.()
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: { borderRadius: '14px', overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }
        }}
      >
        {/* Gradient Header */}
        <Box
          sx={{
            position: 'relative',
            px: 3,
            py: 2.5,
            background:
              'linear-gradient(135deg, var(--mui-palette-success-dark) 0%, var(--mui-palette-success-main) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            '&::before': {
              content: '""',
              position: 'absolute',
              insetInlineStart: 0,
              top: 0,
              bottom: 0,
              width: 5,
              background: 'rgba(255,255,255,0.35)',
              borderRadius: '0 4px 4px 0'
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              insetInlineEnd: 60,
              top: -20,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
              pointerEvents: 'none'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                bgcolor: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              <i className='ri-shield-check-line' style={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant='h6' fontWeight={700} color='white' sx={{ lineHeight: 1.3 }}>
                  {c?.viewControl ?? 'Control Details'}
                </Typography>
                <Chip
                  label={controlTypeName}
                  size='small'
                  sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 700, fontSize: '0.72rem' }}
                />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                <i className='ri-hashtag' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
                <Typography
                  variant='caption'
                  sx={{ color: 'rgba(255,255,255,0.85)', fontFamily: 'monospace', fontWeight: 700 }}
                >
                  {control.controlNumber || `CTL-${control.id?.slice(0, 8)}`}
                </Typography>
                <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.4)', mx: 0.5 }} />
                <Chip
                  icon={<i className={vIcon} style={{ fontSize: 11, marginLeft: 4 }} />}
                  label={vLabel}
                  color={vColor}
                  size='small'
                  sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
                />
              </Box>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            size='small'
            sx={{
              color: 'rgba(255,255,255,0.75)',
              borderRadius: '10px',
              flexShrink: 0,
              transition: 'all 0.2s',
              '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)', transform: 'rotate(90deg)' }
            }}
          >
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* Content */}
        <DialogContent sx={{ p: 3, overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <Grid container spacing={2.5}>
            {/* Description */}
            <Grid size={{ xs: 12 }}>
              <SectionHeader
                icon='ri-file-text-line'
                color='primary'
                title={f?.descriptionEn?.replace(' (English)', '') ?? 'Description'}
              />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: control.descriptionAr ? 6 : 12 }}>
                  <InfoCard icon='ri-translate-2' label={f?.descriptionEn ?? 'Description (EN)'} color='primary'>
                    <Typography variant='body2' sx={{ lineHeight: 1.8 }}>
                      {control.description || (
                        <Typography component='span' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </Typography>
                  </InfoCard>
                </Grid>
                {control.descriptionAr && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoCard icon='ri-translate-2' label={f?.descriptionAr ?? 'Description (AR)'} color='primary'>
                      <Typography variant='body2' dir='rtl' sx={{ lineHeight: 1.8 }}>
                        {control.descriptionAr}
                      </Typography>
                    </InfoCard>
                  </Grid>
                )}
              </Grid>
            </Grid>

            {/* Verification Method */}
            {(control.verificationMethod || control.verificationMethodAr) && (
              <Grid size={{ xs: 12 }}>
                <SectionHeader
                  icon='ri-search-eye-line'
                  color='info'
                  title={f?.verificationMethodEn?.replace(' (English)', '') ?? 'Verification Method'}
                />
                <Grid container spacing={2}>
                  {control.verificationMethod && (
                    <Grid size={{ xs: 12, md: control.verificationMethodAr ? 6 : 12 }}>
                      <InfoCard icon='ri-search-eye-line' label={f?.verificationMethodEn ?? 'Method (EN)'} color='info'>
                        <Typography variant='body2' sx={{ lineHeight: 1.8 }}>
                          {control.verificationMethod}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                  {control.verificationMethodAr && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <InfoCard icon='ri-search-eye-line' label={f?.verificationMethodAr ?? 'Method (AR)'} color='info'>
                        <Typography variant='body2' dir='rtl' sx={{ lineHeight: 1.8 }}>
                          {control.verificationMethodAr}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            )}

            {/* Responsibility */}
            <Grid size={{ xs: 12 }}>
              <SectionHeader
                icon='ri-team-line'
                color='warning'
                title={f?.responsibleUser?.replace(' User', '') ?? 'Responsibility'}
              />
              <Grid container spacing={2}>
                {control.responsibleUserName && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        border: '1.5px solid',
                        borderColor: 'divider',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        transition: 'border-color 0.2s',
                        '&:hover': { borderColor: 'warning.light' }
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: 'warning.main',
                          width: 40,
                          height: 40,
                          fontSize: '1rem',
                          fontWeight: 700,
                          flexShrink: 0
                        }}
                      >
                        {control.responsibleUserName.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography
                          variant='caption'
                          color='text.disabled'
                          sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                        >
                          {f?.responsibleUser ?? 'Responsible User'}
                        </Typography>
                        <Typography variant='body2' fontWeight={600}>
                          {resolveUser(control.responsibleUserId, control.responsibleUserName)}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                )}
                {control.responsibleDepartmentName && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        border: '1.5px solid',
                        borderColor: 'divider',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        transition: 'border-color 0.2s',
                        '&:hover': { borderColor: 'secondary.light' }
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '14px',
                          background:
                            'linear-gradient(135deg, var(--mui-palette-secondary-light), var(--mui-palette-secondary-dark))',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <i className='ri-building-2-line' style={{ fontSize: 18, color: 'white' }} />
                      </Box>
                      <Box>
                        <Typography
                          variant='caption'
                          color='text.disabled'
                          sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                        >
                          {f?.responsibleDepartment ?? 'Department'}
                        </Typography>
                        <Typography variant='body2' fontWeight={600}>
                          {resolveDept(control.responsibleDepartmentId, control.responsibleDepartmentName)}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </Grid>

            {/* Timeline & Status */}
            <Grid size={{ xs: 12 }}>
              <SectionHeader
                icon='ri-calendar-check-line'
                color='success'
                title={`${c?.columns?.startDate ?? 'Timeline'} & ${c?.columns?.verificationStatus ?? 'Status'}`}
              />
              <Grid container spacing={2}>
                {control.startDate && (
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoCard
                      icon='ri-calendar-check-line'
                      label={c?.columns?.startDate ?? 'Start Date'}
                      color='success'
                    >
                      <Typography variant='body2' fontWeight={600}>
                        {formatDate(control.startDate)}
                      </Typography>
                    </InfoCard>
                  </Grid>
                )}
                {control.dueDate && (
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <InfoCard icon='ri-calendar-close-line' label={c?.columns?.dueDate ?? 'Due Date'} color='error'>
                      <Typography variant='body2' fontWeight={600}>
                        {formatDate(control.dueDate)}
                      </Typography>
                    </InfoCard>
                  </Grid>
                )}
                <Grid
                  size={{
                    xs: 12,
                    sm: control.startDate && control.dueDate ? 4 : control.startDate || control.dueDate ? 8 : 12
                  }}
                >
                  <InfoCard
                    icon='ri-verified-badge-line'
                    label={c?.columns?.verificationStatus ?? 'Verification'}
                    color={vColor}
                  >
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        icon={<i className={vIcon} style={{ fontSize: 13, marginLeft: 4 }} />}
                        label={vLabel}
                        color={vColor}
                        variant='tonal'
                        size='small'
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>
                  </InfoCard>
                </Grid>
              </Grid>
            </Grid>

            {/* Attachments */}
            {control.attachments && control.attachments.length > 0 && (
              <Grid size={{ xs: 12 }}>
                <SectionHeader
                  icon='ri-attachment-2'
                  color='primary'
                  title={`Attachments (${control.attachments.length})`}
                />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {control.attachments.map((attachment: any, index: number) => (
                    <Chip
                      key={index}
                      icon={<i className='ri-file-line' style={{ fontSize: 13 }} />}
                      label={attachment.fileName || `Document ${index + 1}`}
                      variant='outlined'
                      size='small'
                      sx={{ borderRadius: '8px', fontWeight: 500 }}
                    />
                  ))}
                </Box>
              </Grid>
            )}

            {/* Meta */}
            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 0.5 }} />
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i
                      className='ri-calendar-line'
                      style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='caption' color='text.disabled'>
                      {t?.table?.columns?.created ?? 'Created'}:{' '}
                      <Typography component='span' variant='caption' color='text.secondary' fontWeight={600}>
                        {control.createdAt ? formatDate(control.createdAt) : '—'}
                      </Typography>
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i
                      className='ri-refresh-line'
                      style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='caption' color='text.disabled'>
                      {t?.common?.updated ?? 'Updated'}:{' '}
                      <Typography component='span' variant='caption' color='text.secondary' fontWeight={600}>
                        {control.updatedAt ? formatDate(control.updatedAt) : (t?.common?.notSpecified ?? '—')}
                      </Typography>
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>

        {/* Footer */}
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: '1.5px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover',
            flexShrink: 0,
            gap: 1
          }}
        >
          <Button
            variant='outlined'
            color='error'
            startIcon={<i className='ri-delete-bin-line' />}
            onClick={() => setConfirmOpen(true)}
            disabled={loading}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.delete}
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowAddForm(true)}
            disabled={loading}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '6px',
              background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
            }}
          >
            {c?.addControl ?? 'Add Control'}
          </Button>
          <Button
            variant='outlined'
            color='warning'
            startIcon={<i className='ri-edit-line' />}
            onClick={() => setShowEditForm(true)}
            disabled={loading}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.edit}
          </Button>
          <Button
            onClick={onClose}
            variant='outlined'
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.close}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={confirmOpen}
        onClose={() => !loading && setConfirmOpen(false)}
        maxWidth='xs'
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px' } }}
      >
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '14px',
              bgcolor: 'error.lighter',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2
            }}
          >
            <i className='ri-delete-bin-line' style={{ fontSize: 26, color: 'var(--mui-palette-error-main)' }} />
          </Box>
          <Typography variant='h6' fontWeight={700} gutterBottom>
            {t?.common?.confirmDeleteTitle ?? 'Delete Control?'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7, mb: 3 }}>
            {t?.common?.confirmDeleteMessage ?? 'This action cannot be undone.'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
            <Button
              variant='outlined'
              onClick={() => setConfirmOpen(false)}
              disabled={loading}
              sx={{ textTransform: 'none', borderRadius: '6px', minWidth: 100 }}
            >
              {t?.common?.cancel}
            </Button>
            <Button
              variant='contained'
              color='error'
              onClick={handleDeleteControl}
              disabled={loading}
              startIcon={
                loading ? (
                  <CircularProgress size={14} color='inherit' />
                ) : (
                  <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                )
              }
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', minWidth: 100 }}
            >
              {loading ? (t?.common?.deleting ?? 'Deleting…') : t?.common?.delete}
            </Button>
          </Box>
        </Box>
      </Dialog>

      {/* Add Control sub-dialog */}
      <ControlModal
        open={showAddForm}
        lockedRisk={{ id: riskId, riskNumber, title: riskTitle, titleAr: riskTitleAr }}
        ssrUsers={ssrUsers}
        ssrDepartments={ssrDepartments}
        onClose={() => setShowAddForm(false)}
        onSuccess={(_item: ControlItem) => handleControlAdded()}
      />

      {/* Edit Control sub-dialog */}
      <ControlModal
        open={showEditForm}
        lockedRisk={{ id: riskId, riskNumber, title: riskTitle, titleAr: riskTitleAr }}
        editItem={control as ControlItem}
        ssrUsers={ssrUsers}
        ssrDepartments={ssrDepartments}
        onClose={() => setShowEditForm(false)}
        onSuccess={(_item: ControlItem) => handleControlUpdated()}
      />

      {/* Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={3500}
        onClose={() => setNotification(p => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={notification.severity}
          variant='filled'
          onClose={() => setNotification(p => ({ ...p, open: false }))}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </>
  )
}

export default ControlDetailsDialog
