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
import { getHazardById } from '@/services/hazardService'
import type { HazardListItem } from '@/services/hazardService'
import type { Site } from '@/services/sitesService'
import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { deleteHazardAction } from '@/server/actions/hazardActions'
import HazardModal from './HazardModal'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = { id: string }

const getStatusColor = (status?: number): 'default' | 'success' | 'warning' | 'error' => {
  if (status === 0) return 'success'
  if (status === 1) return 'warning'
  if (status === 2) return 'warning'
  if (status === 3) return 'error'
  
return 'default'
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
  const t = useRiskTranslations()
  const d = t?.hazard?.detail
  const f = d?.fields
  const s = d?.sections

  const [hazard, setHazard] = useState<HazardListItem | null>(null)
  const [linkedRisk, setLinkedRisk] = useState<RiskDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [sites, setSites] = useState<Site[]>([])
  const [departments, setDepartments] = useState<Array<{ id: string; name: string; nameAr?: string }>>([])

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const isAr = locale === 'ar'

  // Helper to check if a string is Arabic-only
  const isArabicOnly = (s: string | null | undefined) => !!s && /[\u0600-\u06FF]/.test(s) && !/[A-Za-z]/.test(s)

  // Resolve site name with locale awareness
  const resolveSiteName = (locationId: string | null, fallbackName: string | null) => {
    if (locationId && sites.length > 0) {
      const site = sites.find(s => s.id === locationId)

      if (site) return isAr ? site.nameAr || site.name : site.name
    }


    // Hide Arabic-only fallback in English mode
    if (!isAr && isArabicOnly(fallbackName)) return null
    
return fallbackName
  }

  // Resolve department name with locale awareness
  const resolveDeptName = (deptId: string | null | undefined, fallbackName: string | null | undefined) => {
    if (!deptId) return fallbackName ?? null
    const dept = departments.find(d => d.id === deptId)

    if (dept) return isAr ? dept.nameAr || dept.name : dept.name

    // Hide Arabic-only fallback in English mode
    if (!isAr && isArabicOnly(fallbackName)) return null
    
return fallbackName ?? null
  }

  // Fetch sites for the edit modal
  useEffect(() => {
    import('@/services/sitesService')
      .then(m => m.getSites())
      .then(s => {
        if (s.length > 0) setSites(s)
      })
      .catch(() => {})
  }, [])

  // Fetch departments for locale-aware display
  useEffect(() => {
    import('@/services/sharedCacheUtils')
      .then(m => m.getDepartmentsCached())
      .then(d => {
        if (d.length > 0) setDepartments(d)
      })
      .catch(() => {})
  }, [])

  const fetchHazard = useCallback(() => {
    setLoading(true)
    getHazardById(id)
      .then(h => {
        setHazard(h)


        // Fetch linked risk details if present
        if (h.riskRegisterId) {
          getRiskById(h.riskRegisterId)
            .then(setLinkedRisk)
            .catch(() => setLinkedRisk(null))
        } else {
          setLinkedRisk(null)
        }
      })
      .catch(() => setError(d?.loadFailed ?? 'Failed to load hazard details.'))
      .finally(() => setLoading(false))
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchHazard()
  }, [fetchHazard])

  const handleDeleteConfirm = async () => {
    setDeleting(true)

    try {
      const result = await deleteHazardAction(id)

      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: d?.deletedSuccess ?? 'Hazard deleted.', severity: 'success' })
      setDeleteOpen(false)
      setTimeout(() => router.push(`/${locale}/risk-management/hazard-identification`), 1200)
    } catch {
      setSnackbar({ open: true, message: d?.deleteFailed ?? 'Failed to delete hazard.', severity: 'error' })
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
        {error || d?.notFound || 'Hazard not found.'}
      </Alert>
    )
  }

  const controls = hazard.controls ?? []

  const controlTypeLabel = (type: number, name?: string) => name || d?.controlTypes?.[String(type)] || `Type ${type}`

  const controlsChipLabel =
    controls.length === 1
      ? (d?.controlsChip ?? '{count} control').replace('{count}', '1')
      : (d?.controlsChipPlural ?? '{count} controls').replace('{count}', String(controls.length))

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
          {d?.breadcrumb ?? 'Hazard Identification'}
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
                  {isAr && hazard.hazardTypeAr ? hazard.hazardTypeAr : hazard.hazardType}
                </Typography>
                <Chip
                  label={t?.enums?.hazardStatus?.[String(hazard.status)] ?? hazard.statusName ?? ''}
                  size='small'
                  variant='tonal'
                  color={getStatusColor(hazard.status)}
                  sx={{ fontWeight: 700 }}
                />
                {controls.length > 0 && (
                  <Chip
                    label={controlsChipLabel}
                    size='small'
                    color='success'
                    variant='tonal'
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Box>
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
                      {resolveSiteName(hazard.locationId, hazard.locationName)}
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
              {d?.back ?? 'Back'}
            </Button>
            <Button
              variant='outlined'
              color='warning'
              size='small'
              startIcon={<i className='ri-edit-line' />}
              onClick={() => setEditOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              {d?.edit ?? 'Edit'}
            </Button>
            <Button
              variant='outlined'
              color='error'
              size='small'
              startIcon={<i className='ri-delete-bin-line' />}
              onClick={() => setDeleteOpen(true)}
              sx={{ textTransform: 'none' }}
            >
              {d?.delete ?? 'Delete'}
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* ── Hazard Details ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader icon='ri-information-line' label={s?.hazardDetails ?? 'Hazard Details'} color='warning' />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
            <DetailField icon='ri-text' label={f?.descriptionEn ?? 'Description (EN)'} value={hazard.description} />
            <DetailField
              icon='ri-text'
              label={f?.descriptionAr ?? 'Description (AR)'}
              value={hazard.descriptionAr}
              dir='rtl'
            />
            <DetailField
              icon='ri-tools-line'
              label={f?.taskProcessEn ?? 'Task / Process (EN)'}
              value={hazard.taskOrProcess}
            />
            <DetailField
              icon='ri-tools-line'
              label={f?.taskProcessAr ?? 'Task / Process (AR)'}
              value={hazard.taskOrProcessAr}
              dir='rtl'
            />
            <DetailField
              icon='ri-error-warning-line'
              label={f?.potentialConsequenceEn ?? 'Potential Consequence (EN)'}
              value={hazard.potentialConsequence}
            />
            <DetailField
              icon='ri-error-warning-line'
              label={f?.potentialConsequenceAr ?? 'Potential Consequence (AR)'}
              value={hazard.potentialConsequenceAr}
              dir='rtl'
            />
          </Box>
        </CardContent>
      </Card>

      {/* ── Classification & Reporting ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader
            icon='ri-map-pin-2-line'
            label={s?.classificationReporting ?? 'Classification & Reporting'}
            color='primary'
          />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 3 }}>
            <DetailField
              icon='ri-map-pin-line'
              label={f?.location ?? 'Location'}
              value={resolveSiteName(hazard.locationId, hazard.locationName)}
            />
            <DetailField icon='ri-information-line' label={f?.source ?? 'Source'} value={hazard.source} />
            <DetailField icon='ri-hashtag' label={f?.sourceId ?? 'Source ID'} value={hazard.sourceId} />
            <DetailField icon='ri-user-line' label={f?.reportedBy ?? 'Reported By'} value={hazard.reportedByName} />
            <DetailField
              icon='ri-calendar-line'
              label={f?.reportedAt ?? 'Reported At'}
              value={hazard.reportedAt ? new Date(hazard.reportedAt).toLocaleString() : null}
            />
            <DetailField
              icon='ri-calendar-check-line'
              label={f?.createdAt ?? 'Created At'}
              value={hazard.createdAt ? new Date(hazard.createdAt).toLocaleDateString() : null}
            />
            {hazard.updatedAt && (
              <DetailField
                icon='ri-edit-2-line'
                label={f?.lastUpdated ?? 'Last Updated'}
                value={new Date(hazard.updatedAt).toLocaleDateString()}
              />
            )}
          </Box>
        </CardContent>
      </Card>

      {/* ── Controls ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: '24px !important' }}>
          <SectionHeader
            icon='ri-shield-check-line'
            label={s?.controlMeasures ?? 'Control Measures'}
            color='success'
            count={controls.length}
          />

          {controls.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1.5 }}>
              <i className='ri-shield-line' style={{ fontSize: 32, opacity: 0.2 }} />
              <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
                {d?.controls?.noControls ?? 'No control measures defined. Edit this hazard to add controls.'}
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
                      label={
                        d?.controlTypes?.[String(ctrl.controlType)] ??
                        ctrl.controlTypeName ??
                        `Type ${ctrl.controlType}`
                      }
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
          sx={{
            border: '1.5px solid',
            borderColor: 'divider',
            borderRadius: '14px',
            overflow: 'hidden',
            transition: 'box-shadow 0.2s, border-color 0.2s',
            '&:hover': {
              borderColor: 'info.main',
              boxShadow: '0 4px 20px rgba(var(--mui-palette-info-mainChannel) / 0.15)'
            }
          }}
        >
          {/* Card header */}
          <Box
            sx={{
              px: 2.5,
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: 'action.hover'
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(var(--mui-palette-info-mainChannel) / 0.3)'
              }}
            >
              <i className='ri-links-line' style={{ fontSize: 16, color: 'white' }} />
            </Box>
            <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ flex: 1 }}>
              {s?.linkedRisk ?? 'Linked to Risk Register'}
            </Typography>
            <Chip
              label={d?.controls?.riskLinked ?? 'Risk Linked'}
              color='info'
              variant='tonal'
              size='small'
              sx={{ fontWeight: 700 }}
            />
          </Box>

          {/* Card body */}
          <CardContent sx={{ p: '20px 24px !important' }}>
            {linkedRisk ? (
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                {/* Risk info */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Chip
                      label={linkedRisk.riskNumber}
                      size='small'
                      color='info'
                      variant='tonal'
                      sx={{ fontFamily: 'monospace', fontSize: '0.72rem', fontWeight: 700 }}
                    />
                    {(linkedRisk.status !== undefined || linkedRisk.statusName) && (
                      <Chip
                        label={t?.enums?.riskStatus?.[String(linkedRisk.status)] ?? linkedRisk.statusName ?? ''}
                        size='small'
                        variant='outlined'
                        sx={{ fontSize: '0.72rem' }}
                      />
                    )}
                  </Box>
                  <Typography variant='body1' fontWeight={700} color='text.primary'>
                    {isAr && linkedRisk.titleAr ? linkedRisk.titleAr : linkedRisk.title}
                  </Typography>

                  {linkedRisk.description && (
                    <Typography
                      variant='caption'
                      color='text.secondary'
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {linkedRisk.description}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 2.5, flexWrap: 'wrap', mt: 0.5 }}>
                    {linkedRisk.departmentId && resolveDeptName(linkedRisk.departmentId, linkedRisk.departmentName) && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <i className='ri-building-line' style={{ fontSize: 12, opacity: 0.5 }} />
                        <Typography variant='caption' color='text.secondary'>
                          {resolveDeptName(linkedRisk.departmentId, linkedRisk.departmentName)}
                        </Typography>
                      </Box>
                    )}
                    {linkedRisk.riskOwnerName && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <i className='ri-user-line' style={{ fontSize: 12, opacity: 0.5 }} />
                        <Typography variant='caption' color='text.secondary'>
                          {linkedRisk.riskOwnerName}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* CTA link button */}
                <Button
                  component={Link}
                  href={`/${locale}/apps/risk/${hazard.riskRegisterId}/overview`}
                  variant='contained'
                  color='info'
                  size='small'
                  endIcon={<i className='ri-external-link-line' />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '10px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    alignSelf: 'flex-start',
                    boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)',
                    '&:hover': {
                      boxShadow: '0 6px 16px rgba(var(--mui-palette-info-mainChannel) / 0.45)'
                    }
                  }}
                >
                  {s?.viewRisk ?? 'View Risk'}
                </Button>
              </Box>
            ) : (

              /* Still loading linked risk details */
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CircularProgress size={16} color='info' />
                <Typography variant='body2' color='text.secondary'>
                  {s?.loadingRisk ?? 'Loading risk details…'}
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Edit Modal ── */}
      <HazardModal
        open={editOpen}
        editItem={hazard}
        sites={sites}
        onClose={() => setEditOpen(false)}
        onSuccess={updated => {
          setHazard(updated)
          setEditOpen(false)
          setSnackbar({ open: true, message: d?.updatedSuccess ?? 'Hazard updated successfully.', severity: 'success' })
          fetchHazard()
        }}
      />

      {/* ── Delete Confirm ── */}
      <DeleteConfirmDialog
        open={deleteOpen}
        itemName={hazard.hazardNumber ?? hazard.hazardType}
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
