'use client'

import { useState, useEffect, useCallback } from 'react'

import { useRouter, useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Breadcrumbs,
  Link as MuiLink,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
  Divider,
  Chip
} from '@mui/material'

import Link from '@/components/Link'
import { getJSAById } from '@/services/jsaService'
import type { JSAResponse } from '@/services/jsaService'
import { expireJSAAction } from '@/server/actions/jsaActions'
import { JSATaskStatus } from '@/types/risk/enums'
import { mapJSAResponseToDomain, computeJSARiskSummary } from '@/services/jsaMapper'
import type { JSARiskSummary } from '@/types/jsa/index'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import JSAApproveDialog from './JSAApproveDialog'
import JSAForm from './JSAForm'
import JSAStatusChip from './components/JSAStatusChip'
import JSAMetaGrid from './components/JSAMetaGrid'
import JSARiskSummaryBar from './components/JSARiskSummaryBar'
import JSAStepAccordion from './components/JSAStepAccordion'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = { id: string }

const JSADetailView = ({ id }: Props) => {
  const router = useRouter()
  const { lang: locale } = useParams()
  const t = useRiskTranslations()
  const j = t?.jsa

  const [jsa, setJsa] = useState<JSAResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [approveOpen, setApproveOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [riskSummary, setRiskSummary] = useState<JSARiskSummary | null>(null)
  const [approvalSignature, setApprovalSignature] = useState<string | null>(null)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const applyJSA = (data: JSAResponse) => {
    setJsa(data)
    setRiskSummary(computeJSARiskSummary(mapJSAResponseToDomain(data)))
  }

  const fetchJSA = useCallback(async () => {
    setLoading(true)

    try {
      const data = await getJSAById(id)

      applyJSA(data)
    } catch {
      setSnackbar({ open: true, message: j?.snackbar?.loadFailed ?? '...', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchJSA()
  }, [fetchJSA])

  useEffect(() => {
    const stored = localStorage.getItem(`jsa-sig-${id}`)

    if (stored) setApprovalSignature(stored)
  }, [id])

  // Delete handler (unchanged business logic)
  const handleDeleteConfirm = async () => {
    setDeleting(true)

    try {
      const result = await expireJSAAction(id)

      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: j?.snackbar?.deleted ?? '...', severity: 'success' })
      setDeleteOpen(false)
      setTimeout(() => router.push(`/${locale}/risk-management/job-risk-analysis`), 1200)
    } catch {
      setSnackbar({ open: true, message: j?.snackbar?.deleteFailed ?? '...', severity: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 12 }}>
        <CircularProgress />
      </Box>
    )
  }

  // ── Not found ──
  if (!jsa) {
    return (
      <Alert severity='error' sx={{ borderRadius: 2 }}>
        {j?.snackbar?.loadFailed}
      </Alert>
    )
  }

  const isDraft = jsa.status === JSATaskStatus.Draft
  const isApproved = jsa.status === JSATaskStatus.Approved

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* ── Breadcrumb ── */}
      <Breadcrumbs>
        <MuiLink
          component={Link}
          href={`/${locale}/risk-management/job-risk-analysis`}
          sx={{ color: 'text.secondary', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          <i className='ri-home-8-line' style={{ fontSize: 15 }} />
          {j?.title}
        </MuiLink>
        <Typography color='text.primary' variant='body2' fontWeight={500}>
          {jsa.jsaNumber}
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
            py: '20px !important'
          }}
        >
          {/* Left: title + chip + number */}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 0.5 }}>
              <Typography variant='h5' fontWeight={700}>
                {jsa.taskName}
              </Typography>
              <JSAStatusChip status={jsa.status as JSATaskStatus} />
            </Box>
            {jsa.taskNameAr && (
              <Typography variant='body2' color='text.secondary' dir='rtl' sx={{ mb: 0.5 }}>
                {jsa.taskNameAr}
              </Typography>
            )}
            <Typography variant='caption' color='text.disabled'>
              {jsa.jsaNumber}
              {isApproved && jsa.approvedByName && (
                <>
                  {' · '}
                  {j?.statusFilter?.approved} {t?.common?.view} {jsa.approvedByName}
                  {jsa.approvedAt && ` on ${new Date(jsa.approvedAt).toLocaleDateString()}`}
                </>
              )}
            </Typography>
          </Box>

          {/* Right: action buttons */}
          <Stack direction='row' spacing={1} flexWrap='wrap'>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-arrow-left-line' />}
              onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis`)}
              sx={{ textTransform: 'none' }}
            >
              {t?.common?.back}
            </Button>
            {isDraft && (
              <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                <Button
                  variant='outlined'
                  color='warning'
                  size='small'
                  startIcon={<i className='ri-edit-line' />}
                  onClick={() => setEditOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  {t?.common?.edit}
                </Button>
              </PermissionGate>
            )}
            {isDraft && (
              <PermissionGate permission={PERMISSIONS.JSA.APPROVE}>
                <Button
                  variant='contained'
                  color='success'
                  size='small'
                  startIcon={<i className='ri-checkbox-circle-line' />}
                  onClick={() => setApproveOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  {j?.statusFilter?.approved}
                </Button>
              </PermissionGate>
            )}
            {(isDraft || isApproved) && (
              <PermissionGate permission={PERMISSIONS.JSA.DELETE}>
                <Button
                  variant='outlined'
                  color='error'
                  size='small'
                  startIcon={<i className='ri-delete-bin-line' />}
                  onClick={() => setDeleteOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  {t?.common?.delete}
                </Button>
              </PermissionGate>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* ── Meta Info Grid ── */}
      <JSAMetaGrid jsa={jsa} />

      {/* ── Risk Summary Bar ── */}
      {riskSummary && <JSARiskSummaryBar stepsCount={jsa.steps?.length ?? 0} summary={riskSummary} />}

      {/* ── Approval Details (shown when approved) ── */}
      {isApproved && (
        <Card
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'success.light',
            borderLeft: '4px solid',
            borderLeftColor: 'success.main'
          }}
        >
          <CardContent sx={{ py: '20px !important' }}>
            <Typography
              variant='subtitle2'
              fontWeight={700}
              color='success.dark'
              sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <i className='ri-checkbox-circle-line' style={{ fontSize: 17 }} />
              {j?.statusFilter?.approved}
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
              <Box>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
                  {t?.overview?.createdBy}
                </Typography>
                <Typography variant='body2' fontWeight={600}>
                  {jsa.approvedByName ?? '—'}
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
                  {t?.assessment?.fields?.assessmentDate}
                </Typography>
                <Typography variant='body2' fontWeight={600}>
                  {jsa.approvedAt ? new Date(jsa.approvedAt).toLocaleString() : '—'}
                </Typography>
              </Box>
              {jsa.expiryDate && (
                <Box>
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.25 }}>
                    {j?.columns?.created}
                  </Typography>
                  <Typography variant='body2' fontWeight={600}>
                    {new Date(jsa.expiryDate).toLocaleDateString()}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Signature */}
            {approvalSignature && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
                  {'Approver Signature'}
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    p: 1,
                    bgcolor: 'background.paper'
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={approvalSignature}
                    alt='Approver signature'
                    style={{ height: 80, maxWidth: 280, display: 'block', objectFit: 'contain' }}
                  />
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Steps (Accordion) ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ pb: '16px !important' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <i className='ri-list-check-2' style={{ fontSize: 20, opacity: 0.6 }} />
            <Typography variant='h6' fontWeight={600}>
              {j?.columns?.steps}
            </Typography>
            <Chip
              label={jsa.steps?.length ?? 0}
              size='small'
              color='primary'
              variant='tonal'
              sx={{ fontWeight: 700 }}
            />
          </Box>

          {jsa.steps && jsa.steps.length > 0 ? (
            <Box>
              {jsa.steps.map((step, i) => (
                <JSAStepAccordion key={step.id ?? i} step={step} defaultExpanded={i === 0} />
              ))}
            </Box>
          ) : (
            <Box sx={{ py: 5, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant='body2' color='text.disabled'>
                {j?.empty?.message}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth='lg' fullWidth>
        <DialogTitle>{j?.editDialogTitle?.replace('{jsaNumber}', jsa.jsaNumber)}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <JSAForm
            editJSA={jsa}
            onSuccess={updated => {
              applyJSA(updated)
              setEditOpen(false)
              setSnackbar({ open: true, message: j?.snackbar?.updated ?? '...', severity: 'success' })
            }}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* ── Approve Dialog (unchanged) ── */}
      <JSAApproveDialog
        open={approveOpen}
        jsaId={id}
        onClose={() => setApproveOpen(false)}
        onSuccess={(updated, signature) => {
          applyJSA(updated)
          setApprovalSignature(signature)
          localStorage.setItem(`jsa-sig-${id}`, signature)
          setApproveOpen(false)
          setSnackbar({ open: true, message: j?.snackbar?.updated ?? '...', severity: 'success' })
        }}
      />

      {/* ── Delete Confirm Dialog ── */}
      <DeleteConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={jsa.jsaNumber}
        deleting={deleting}
      />

      {/* ── Snackbar ── */}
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

export default JSADetailView
