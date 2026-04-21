import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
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
  Snackbar
} from '@mui/material'
import { getControlTypeName } from '@/constants/controlTypes'
import { VerificationStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import RiskControlsForm from './RiskControlsForm'
import { deleteControlAction } from '@/server/actions/controlActions'

type ControlDetailsDialogProps = {
  open: boolean
  onClose: () => void
  control: any
  riskId: string
  onControlDeleted?: () => void
  onControlAdded?: () => void
  onControlUpdated?: () => void
}

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })

// ─── InfoRow ──────────────────────────────────────────────────────────────────

const InfoRow = ({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) => (
  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: 1,
        bgcolor: 'action.hover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        mt: 0.25
      }}
    >
      <i className={icon} style={{ fontSize: 15, color: 'var(--mui-palette-text-secondary)' }} />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography
        variant='caption'
        color='text.disabled'
        sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
      >
        {label}
      </Typography>
      {children}
    </Box>
  </Box>
)

// ─── SubDialog ────────────────────────────────────────────────────────────────

const SubDialog = ({
  open,
  onClose,
  title,
  headerColor = 'primary.main',
  children
}: {
  open: boolean
  onClose: () => void
  title: string
  headerColor?: string
  children: React.ReactNode
}) => (
  <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: 1 } }}>
    <DialogTitle
      sx={{
        bgcolor: headerColor,
        px: 3,
        py: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
    >
      <Typography component='span' variant='h6' fontWeight={700} color='white'>
        {title}
      </Typography>
      <IconButton
        onClick={onClose}
        size='small'
        sx={{ color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.12)' } }}
      >
        <i className='ri-close-line' style={{ fontSize: 18 }} />
      </IconButton>
    </DialogTitle>
    <DialogContent>{children}</DialogContent>
  </Dialog>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const ControlDetailsDialog = ({
  open,
  onClose,
  control,
  riskId,
  onControlDeleted,
  onControlAdded,
  onControlUpdated
}: ControlDetailsDialogProps) => {
  const t = useRiskTranslations()
  const c = t?.controls
  const f = t?.controls?.fields

  const [showAddForm, setShowAddForm] = useState(false)
  const [showEditForm, setShowEditForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  if (!control) return null

  const controlTypeName = control.controlTypeName || getControlTypeName(control.controlType, 'en')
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
        ? 'ri-time-line'
        : 'ri-close-circle-line'

  const handleDeleteControl = async () => {
    if (!control?.id) return
    if (!window.confirm(c?.delete?.confirm)) return
    setLoading(true)
    try {
      const result = await deleteControlAction(control.id)
      if (!result.success) throw new Error(result.error ?? 'Failed to delete control')
      setNotification({ open: true, message: c?.snackbar?.verificationUpdated ?? '...', severity: 'success' })
      onControlDeleted?.()
      setTimeout(() => onClose(), 1500)
    } catch {
      setNotification({ open: true, message: c?.delete?.failed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleControlAdded = () => {
    setShowAddForm(false)
    setNotification({ open: true, message: c?.snackbar?.verificationUpdated ?? '...', severity: 'success' })
    onControlAdded?.()
  }

  const handleControlUpdated = () => {
    setShowEditForm(false)
    setNotification({ open: true, message: c?.snackbar?.verificationUpdated ?? '...', severity: 'success' })
    onControlUpdated?.()
  }

  // Section divider labels
  const sectionLabel = (text: string) => (
    <Typography
      variant='caption'
      color='text.disabled'
      sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, px: 1 }}
    >
      {text}
    </Typography>
  )

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth PaperProps={{ sx: { borderRadius: 1 } }}>
        {/* Header */}
        <DialogTitle
          sx={{
            bgcolor: 'primary.main',
            px: 3,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-shield-check-line' style={{ fontSize: 20, color: '#fff' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography component='span' variant='h6' fontWeight={700} color='white' sx={{ lineHeight: 1.3 }}>
                {c?.editControl}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                <i className='ri-hashtag' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
                <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {control.controlNumber || `CTL-${control.id?.slice(0, 8)}`}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Chip
              label={controlTypeName}
              size='small'
              sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700, fontSize: '0.72rem' }}
            />
            <IconButton
              onClick={onClose}
              size='small'
              sx={{ color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.12)' } }}
            >
              <i className='ri-close-line' style={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={2.5}>
            {/* Description */}
            <Grid size={{ xs: 12 }}>
              <Divider>{sectionLabel(f?.descriptionEn?.replace(' (English)', '') ?? 'Description')}</Divider>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <InfoRow icon='ri-file-text-line' label={f?.descriptionEn ?? ''}>
                <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                  {control.description || t?.common?.notSpecified}
                </Typography>
              </InfoRow>
            </Grid>

            {control.descriptionAr && (
              <Grid size={{ xs: 12, md: 6 }}>
                <InfoRow icon='ri-file-text-line' label={f?.descriptionAr ?? ''}>
                  <Typography variant='body2' dir='rtl' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                    {control.descriptionAr}
                  </Typography>
                </InfoRow>
              </Grid>
            )}

            {(control.verificationMethod || control.verificationMethodAr) && (
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <InfoRow icon='ri-search-eye-line' label={f?.verificationMethodEn ?? ''}>
                    <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                      {control.verificationMethod || t?.common?.notSpecified}
                    </Typography>
                  </InfoRow>
                </Grid>
                {control.verificationMethodAr && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoRow icon='ri-search-eye-line' label={f?.verificationMethodAr ?? ''}>
                      <Typography variant='body2' dir='rtl' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                        {control.verificationMethodAr}
                      </Typography>
                    </InfoRow>
                  </Grid>
                )}
              </>
            )}

            {/* Responsibility */}
            <Grid size={{ xs: 12 }}>
              <Divider>{sectionLabel(f?.responsibleUser?.replace(' User', '') ?? 'Responsibility')}</Divider>
            </Grid>

            {control.responsibleUserName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '0.85rem', fontWeight: 700 }}>
                    {control.responsibleUserName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography
                      variant='caption'
                      color='text.disabled'
                      sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                    >
                      {f?.responsibleUser}
                    </Typography>
                    <Typography variant='body2' fontWeight={600} sx={{ mt: 0.25 }}>
                      {control.responsibleUserName}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

            {control.responsibleDepartmentName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: 'secondary.lighter',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <i
                      className='ri-building-2-line'
                      style={{ fontSize: 17, color: 'var(--mui-palette-secondary-main)' }}
                    />
                  </Box>
                  <Box>
                    <Typography
                      variant='caption'
                      color='text.disabled'
                      sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                    >
                      {f?.responsibleDepartment}
                    </Typography>
                    <Typography variant='body2' fontWeight={600} sx={{ mt: 0.25 }}>
                      {control.responsibleDepartmentName}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

            {/* Timeline & Status */}
            <Grid size={{ xs: 12 }}>
              <Divider>{sectionLabel(`${c?.columns?.startDate} & ${c?.columns?.verificationStatus}`)}</Divider>
            </Grid>

            {control.startDate && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <InfoRow icon='ri-calendar-check-line' label={c?.columns?.startDate ?? ''}>
                  <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                    {formatDate(control.startDate)}
                  </Typography>
                </InfoRow>
              </Grid>
            )}

            {control.dueDate && (
              <Grid size={{ xs: 12, sm: 4 }}>
                <InfoRow icon='ri-calendar-close-line' label={c?.columns?.dueDate ?? ''}>
                  <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                    {formatDate(control.dueDate)}
                  </Typography>
                </InfoRow>
              </Grid>
            )}

            <Grid size={{ xs: 12, sm: 4 }}>
              <InfoRow icon='ri-verified-badge-line' label={c?.columns?.verificationStatus ?? ''}>
                <Box sx={{ mt: 0.5 }}>
                  <Chip
                    icon={<i className={vIcon} style={{ fontSize: 13 }} />}
                    label={vLabel}
                    color={vColor}
                    size='small'
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
              </InfoRow>
            </Grid>

            {/* Meta */}
            <Grid size={{ xs: 12 }}>
              <Divider>{sectionLabel('Meta')}</Divider>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <InfoRow icon='ri-time-line' label={t?.table?.columns?.created ?? ''}>
                <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                  {control.createdAt ? formatDate(control.createdAt) : '—'}
                </Typography>
              </InfoRow>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <InfoRow icon='ri-refresh-line' label={t?.table?.columns?.action ?? ''}>
                <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                  {control.updatedAt ? formatDate(control.updatedAt) : t?.common?.notSpecified}
                </Typography>
              </InfoRow>
            </Grid>

            {/* Attachments */}
            {control.attachments && control.attachments.length > 0 && (
              <>
                <Grid size={{ xs: 12 }}>
                  <Divider>{sectionLabel(`(${control.attachments.length})`)}</Divider>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {control.attachments.map((attachment: any, index: number) => (
                      <Chip
                        key={index}
                        icon={<i className='ri-attachment-2' style={{ fontSize: 13 }} />}
                        label={attachment.fileName || `Document ${index + 1}`}
                        variant='outlined'
                        size='small'
                      />
                    ))}
                  </Box>
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 1, width: '100%', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant='contained'
                startIcon={<i className='ri-add-line' />}
                onClick={() => setShowAddForm(true)}
                disabled={loading}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {c?.addControl}
              </Button>
              <Button
                variant='outlined'
                color='warning'
                startIcon={<i className='ri-edit-line' />}
                onClick={() => setShowEditForm(true)}
                disabled={loading}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {t?.common?.edit}
              </Button>
              <Button
                variant='outlined'
                color='error'
                startIcon={<i className='ri-delete-bin-line' />}
                onClick={handleDeleteControl}
                disabled={loading}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {t?.common?.delete}
              </Button>
            </Box>
            <Button onClick={onClose} variant='outlined' sx={{ textTransform: 'none', fontWeight: 600 }}>
              {t?.common?.close}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Add Control sub-dialog */}
      <SubDialog open={showAddForm} onClose={() => setShowAddForm(false)} title={c?.addControl ?? ''}>
        <RiskControlsForm riskId={riskId} onSuccess={handleControlAdded} onCancel={() => setShowAddForm(false)} />
      </SubDialog>

      {/* Edit Control sub-dialog */}
      <SubDialog
        open={showEditForm}
        onClose={() => setShowEditForm(false)}
        title={c?.editControl ?? ''}
        headerColor='warning.main'
      >
        <RiskControlsForm
          riskId={riskId}
          editControl={control}
          onSuccess={handleControlUpdated}
          onCancel={() => setShowEditForm(false)}
        />
      </SubDialog>

      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification(p => ({ ...p, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity={notification.severity}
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
