'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Box,
  Typography,
  Button,
  Breadcrumbs,
  Chip,
  Link as MuiLink,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
  Snackbar,
  Stack
} from '@mui/material'
import Link from '@/components/Link'
import { getHazardById, deleteHazard } from '@/services/hazardService'
import type { HazardListItem } from '@/services/hazardService'
import HazardModal from './HazardModal'
import JSADeleteConfirmDialog from '@/views/smss/module6/jsa/components/JSADeleteConfirmDialog'

type Props = { id: string }

const getStatusColor = (status?: number): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 0) return 'success'
  if (status === 1) return 'warning'
  if (status === 2) return 'warning'
  if (status === 3) return 'error'
  return 'default'
}

const CONTROL_LABELS: Record<number, string> = {
  0: 'Elimination',
  1: 'Substitution',
  2: 'Engineering',
  3: 'Administrative',
  4: 'PPE'
}

// ─── Detail field ─────────────────────────────────────────────────────────────

const DetailField = ({
  label,
  value,
  dir,
  icon
}: {
  label: string
  value?: string | null
  dir?: 'rtl'
  icon?: string
}) => (
  <Box>
    <Typography
      variant='caption'
      color='text.secondary'
      display='block'
      sx={{ mb: 0.5, display: 'flex', alignItems: 'center', gap: 0.5 }}
    >
      {icon && <i className={icon} style={{ fontSize: 12, opacity: 0.6 }} />}
      {label}
    </Typography>
    <Typography variant='body2' fontWeight={600} dir={dir} sx={{ lineHeight: 1.6 }}>
      {value || <span style={{ opacity: 0.3, fontWeight: 400 }}>—</span>}
    </Typography>
  </Box>
)

// ─── Section header ───────────────────────────────────────────────────────────

const SectionHeader = ({
  icon,
  label,
  color = 'primary',
  count
}: {
  icon: string
  label: string
  color?: string
  count?: number
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      mb: 2.5,
      pb: 1.5,
      borderBottom: '1px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: 1.5,
        bgcolor: `${color}.lighter`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <i className={icon} style={{ fontSize: 16, color: `var(--mui-palette-${color}-main)` }} />
    </Box>
    <Typography variant='subtitle1' fontWeight={700}>
      {label}
    </Typography>
    {count !== undefined && (
      <Chip label={count} size='small' color={color as any} variant='tonal' sx={{ fontWeight: 700, ml: 0.5 }} />
    )}
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

const HazardDetailView = ({ id }: Props) => {
  const { lang: locale } = useParams()
  const router = useRouter()

  const [hazard, setHazard] = useState<HazardListItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchHazard = useCallback(() => {
    setLoading(true)
    getHazardById(id)
      .then(setHazard)
      .catch(() => setError('Failed to load hazard details.'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    fetchHazard()
  }, [fetchHazard])

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    try {
      await deleteHazard(id)
      setSnackbar({ open: true, message: 'Hazard deleted.', severity: 'success' })
      setDeleteOpen(false)
      setTimeout(() => router.push(`/${locale}/risk-management/hazard-identification`), 1200)
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete hazard.', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 360 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !hazard) {
    return (
      <Alert severity='error' sx={{ borderRadius: 2 }}>
        {error || 'Hazard not found.'}
      </Alert>
    )
  }

  const controls = hazard.controls ?? []

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* ── Breadcrumb ── */}
      <Breadcrumbs>
        <MuiLink
          component={Link}
          href={`/${locale}/risk-management/hazard-identification`}
          sx={{
            color: 'text.secondary',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            fontSize: '0.875rem'
          }}
        >
          <i className='ri-home-8-line' style={{ fontSize: 14 }} />
          Hazard Identification
        </MuiLink>
        <Typography color='text.primary' variant='body2' fontWeight={600}>
          {hazard.hazardNumber ?? id}
        </Typography>
      </Breadcrumbs>

      {/* ── Sticky Header Card ── */}
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          position: 'sticky',
          top: 64,
          zIndex: 10,
          bgcolor: 'background.paper'
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            py: '18px !important',
            px: '24px !important'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, minWidth: 0 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                mt: 0.25
              }}
            >
              <i className='ri-alert-line' style={{ fontSize: 22, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
                <Typography variant='h5' fontWeight={700}>
                  {hazard.hazardType}
                </Typography>
                <Chip
                  label={hazard.statusName}
                  size='small'
                  variant='tonal'
                  color={getStatusColor(hazard.status)}
                  sx={{ fontWeight: 700 }}
                />
                {controls.length > 0 && (
                  <Chip
                    label={`${controls.length} control${controls.length !== 1 ? 's' : ''}`}
                    size='small'
                    color='success'
                    variant='tonal'
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Box>
              {hazard.hazardTypeAr && (
                <Typography variant='body2' color='text.secondary' dir='rtl' sx={{ mb: 0.5 }}>
                  {hazard.hazardTypeAr}
                </Typography>
              )}
              <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
                {hazard.hazardNumber && (
                  <Typography variant='caption' color='text.disabled' sx={{ fontFamily: 'monospace' }}>
                    {hazard.hazardNumber}
                  </Typography>
                )}
                {hazard.locationName && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <i className='ri-map-pin-line' style={{ fontSize: 12, opacity: 0.5 }} />
                    <Typography variant='caption' color='text.disabled'>
                      {hazard.locationName}
                    </Typography>
                  </Box>
                )}
                {hazard.source && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <i className='ri-information-line' style={{ fontSize: 12, opacity: 0.5 }} />
                    <Typography variant='caption' color='text.disabled'>
                      {hazard.source}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          </Box>

          <Stack direction='row' spacing={1} flexShrink={0}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-arrow-left-line' />}
              onClick={() => router.push(`/${locale}/risk-management/hazard-identification`)}
              sx={{ textTransform: 'none' }}
            >
              Back
            </Button>
            <Button
              variant='outlined'
              color='warning'
              size='small'
              startIcon={<i className='ri-edit-line' />}
              onClick={() => setEditOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              Edit
            </Button>
            <Button
              variant='outlined'
              color='error'
              size='small'
              startIcon={<i className='ri-delete-bin-line' />}
              onClick={() => setDeleteOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              Delete
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* ── Hazard Details ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader icon='ri-information-line' label='Hazard Details' color='warning' />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
            <DetailField icon='ri-text' label='Description (EN)' value={hazard.description} />
            <DetailField icon='ri-text' label='Description (AR)' value={hazard.descriptionAr} dir='rtl' />
            <DetailField icon='ri-tools-line' label='Task / Process (EN)' value={hazard.taskOrProcess} />
            <DetailField icon='ri-tools-line' label='Task / Process (AR)' value={hazard.taskOrProcessAr} dir='rtl' />
            <DetailField
              icon='ri-error-warning-line'
              label='Potential Consequence (EN)'
              value={hazard.potentialConsequence}
            />
            <DetailField
              icon='ri-error-warning-line'
              label='Potential Consequence (AR)'
              value={hazard.potentialConsequenceAr}
              dir='rtl'
            />
          </Box>
        </CardContent>
      </Card>

      {/* ── Classification & Reporting ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader icon='ri-map-pin-2-line' label='Classification & Reporting' color='primary' />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 3 }}>
            <DetailField icon='ri-map-pin-line' label='Location' value={hazard.locationName} />
            <DetailField icon='ri-information-line' label='Source' value={hazard.source} />
            <DetailField icon='ri-hashtag' label='Source ID' value={hazard.sourceId} />
            <DetailField icon='ri-user-line' label='Reported By' value={hazard.reportedByName} />
            <DetailField
              icon='ri-calendar-line'
              label='Reported At'
              value={hazard.reportedAt ? new Date(hazard.reportedAt).toLocaleString() : null}
            />
            <DetailField
              icon='ri-calendar-check-line'
              label='Created At'
              value={hazard.createdAt ? new Date(hazard.createdAt).toLocaleDateString() : null}
            />
            {hazard.updatedAt && (
              <DetailField
                icon='ri-edit-2-line'
                label='Last Updated'
                value={new Date(hazard.updatedAt).toLocaleDateString()}
              />
            )}
          </Box>
        </CardContent>
      </Card>

      {/* ── Controls ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader icon='ri-shield-check-line' label='Control Measures' color='success' count={controls.length} />

          {controls.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>
              <i className='ri-shield-line' style={{ fontSize: 32, opacity: 0.2 }} />
              <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
                No control measures defined. Edit this hazard to add controls.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {controls.map((ctrl, ci) => (
                <Box
                  key={ctrl.id ?? ci}
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: 'success.light',
                    borderLeft: '3px solid',
                    borderLeftColor: 'success.main',
                    bgcolor: 'background.paper'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: ctrl.description ? 1 : 0 }}>
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        bgcolor: 'success.main',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        flexShrink: 0
                      }}
                    >
                      {ci + 1}
                    </Box>
                    <Chip
                      label={ctrl.controlTypeName || CONTROL_LABELS[ctrl.controlType] || `Type ${ctrl.controlType}`}
                      size='small'
                      color='success'
                      variant='tonal'
                      sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                    />
                    {(ctrl.requiredPPE ?? []).map(ppe => (
                      <Chip key={ppe} label={ppe} size='small' variant='outlined' sx={{ fontSize: '0.7rem' }} />
                    ))}
                  </Box>
                  {ctrl.description && (
                    <Box sx={{ pl: 4.5 }}>
                      <Typography variant='body2'>{ctrl.description}</Typography>
                      {ctrl.descriptionAr && (
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          dir='rtl'
                          display='block'
                          sx={{ mt: 0.25 }}
                        >
                          {ctrl.descriptionAr}
                        </Typography>
                      )}
                    </Box>
                  )}
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* ── Risk Register Link ── */}
      {hazard.riskRegisterId && (
        <Card
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'info.light', borderLeft: '4px solid', borderLeftColor: 'info.main' }}
        >
          <CardContent
            sx={{
              py: '16px !important',
              px: '24px !important',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: 'info.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <i className='ri-links-line' style={{ fontSize: 18, color: 'var(--mui-palette-info-main)' }} />
              </Box>
              <Box>
                <Typography variant='body2' fontWeight={700} color='info.dark'>
                  Linked to Risk Register
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ fontFamily: 'monospace' }}>
                  {hazard.riskRegisterId}
                </Typography>
              </Box>
            </Box>
            <Chip label='Risk Linked' color='info' variant='tonal' size='small' sx={{ fontWeight: 700 }} />
          </CardContent>
        </Card>
      )}

      {/* ── Edit Modal ── */}
      <HazardModal
        open={editOpen}
        editItem={hazard}
        onClose={() => setEditOpen(false)}
        onSuccess={updated => {
          setHazard(updated)
          setEditOpen(false)
          setSnackbar({ open: true, message: 'Hazard updated successfully.', severity: 'success' })
          // Re-fetch to ensure controls and all fields are up-to-date from the server
          fetchHazard()
        }}
      />

      {/* ── Delete Confirm ── */}
      <JSADeleteConfirmDialog
        open={deleteOpen}
        jsaNumber={hazard.hazardNumber ?? hazard.hazardType}
        deleting={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default HazardDetailView
