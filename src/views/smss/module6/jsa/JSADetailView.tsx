'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  Box,
  Typography,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Breadcrumbs,
  Link as MuiLink,
  Divider,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent
} from '@mui/material'
import Link from '@/components/Link'
import { getJSAById, expireJSA } from '@/services/jsaService'
import type { JSAResponse } from '@/services/jsaService'
import { JSATaskStatus } from '@/types/risk/enums'
import { mapJSAResponseToDomain, computeJSARiskSummary } from '@/services/jsaMapper'
import type { JSARiskSummary } from '@/types/jsa/index'
import JSAApproveDialog from './JSAApproveDialog'
import JSAForm from './JSAForm'

type Props = { id: string }

const statusChipColor = (status: number): 'default' | 'success' | 'error' => {
  if (status === JSATaskStatus.Approved) return 'success'
  if (status === JSATaskStatus.Expired) return 'error'
  return 'default'
}

const JSADetailView = ({ id }: Props) => {
  const router = useRouter()
  const { lang: locale } = useParams()

  const [jsa, setJsa] = useState<JSAResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [approveOpen, setApproveOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [riskSummary, setRiskSummary] = useState<JSARiskSummary | null>(null)
  // Signature is not returned by GET — stored client-side after approval
  // Initialised in useEffect to avoid SSR localStorage crash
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
      setSnackbar({ open: true, message: 'Failed to load JSA.', severity: 'error' })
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

  const handleExpire = async () => {
    if (!window.confirm('Delete this JSA? This cannot be undone.')) return
    try {
      await expireJSA(id)
      setSnackbar({ open: true, message: 'JSA deleted.', severity: 'success' })
      setTimeout(() => router.push(`/${locale}/risk-management/job-risk-analysis`), 1200)
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete JSA.', severity: 'error' })
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!jsa) {
    return <Alert severity='error'>JSA not found.</Alert>
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Breadcrumb */}
      <Breadcrumbs>
        <MuiLink
          component={Link}
          href={`/${locale}/risk-management/job-risk-analysis`}
          sx={{ color: 'text.secondary', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          <i className='ri-home-8-line' style={{ fontSize: 16 }} />
          Job Safety Analysis
        </MuiLink>
        <Typography color='text.primary' fontWeight={500}>
          {jsa.jsaNumber}
        </Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <Box
          sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Typography variant='h5' fontWeight={700}>
                {jsa.taskName}
              </Typography>
              <Chip
                label={jsa.statusName}
                color={statusChipColor(jsa.status)}
                size='small'
                sx={{ fontWeight: 700, fontSize: '0.75rem' }}
              />
              <Typography variant='caption' color='text.disabled'>
                {jsa.jsaNumber}
              </Typography>
            </Box>
            {jsa.taskNameAr && (
              <Typography variant='body2' color='text.secondary' dir='rtl'>
                {jsa.taskNameAr}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 3, mt: 1.5, flexWrap: 'wrap' }}>
              {jsa.locationName && (
                <Typography variant='body2' color='text.secondary'>
                  <i className='ri-map-pin-line' style={{ marginRight: 4 }} />
                  {jsa.locationName}
                </Typography>
              )}
              {jsa.departmentName && (
                <Typography variant='body2' color='text.secondary'>
                  <i className='ri-building-line' style={{ marginRight: 4 }} />
                  {jsa.departmentName}
                </Typography>
              )}
              {jsa.expiryDate && (
                <Typography variant='body2' color='text.secondary'>
                  <i className='ri-calendar-close-line' style={{ marginRight: 4 }} />
                  Expires: {new Date(jsa.expiryDate).toLocaleDateString()}
                </Typography>
              )}
            </Box>
            {jsa.status === JSATaskStatus.Approved && jsa.approvedByName && (
              <Typography variant='body2' color='success.main' sx={{ mt: 1 }}>
                <i className='ri-checkbox-circle-line' style={{ marginRight: 4 }} />
                Approved by {jsa.approvedByName}
                {jsa.approvedAt && ` on ${new Date(jsa.approvedAt).toLocaleDateString()}`}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant='outlined'
              startIcon={<i className='ri-arrow-left-line' />}
              onClick={() => router.push(`/${locale}/risk-management/job-risk-analysis`)}
              sx={{ textTransform: 'none' }}
            >
              Back
            </Button>
            {jsa.status === JSATaskStatus.Draft && (
              <Button
                variant='outlined'
                color='warning'
                startIcon={<i className='ri-edit-line' />}
                onClick={() => setEditOpen(true)}
                sx={{ textTransform: 'none' }}
              >
                Edit
              </Button>
            )}
            {jsa.status === JSATaskStatus.Draft && (
              <Button
                variant='contained'
                color='success'
                startIcon={<i className='ri-checkbox-circle-line' />}
                onClick={() => setApproveOpen(true)}
                sx={{ textTransform: 'none' }}
              >
                Approve
              </Button>
            )}
            {(jsa.status === JSATaskStatus.Draft || jsa.status === JSATaskStatus.Approved) && (
              <Button
                variant='outlined'
                color='error'
                startIcon={<i className='ri-delete-bin-line' />}
                onClick={handleExpire}
                sx={{ textTransform: 'none' }}
              >
                Delete JSA
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      {/* Approval Card — shown whenever JSA is Approved */}
      {jsa.status === JSATaskStatus.Approved && (
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 1,
            p: 3,
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            border: '1px solid',
            borderColor: 'success.light'
          }}
        >
          <Typography
            variant='subtitle2'
            fontWeight={700}
            color='success.dark'
            sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <i className='ri-checkbox-circle-line' style={{ fontSize: 18 }} />
            Approval Details
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <Box>
              <Typography variant='caption' color='text.secondary' display='block'>
                Approved By
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {jsa.approvedByName ?? '—'}
              </Typography>
            </Box>
            <Box>
              <Typography variant='caption' color='text.secondary' display='block'>
                Approved At
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {jsa.approvedAt ? new Date(jsa.approvedAt).toLocaleString() : '—'}
              </Typography>
            </Box>
            {jsa.expiryDate && (
              <Box>
                <Typography variant='caption' color='text.secondary' display='block'>
                  Expiry Date
                </Typography>
                <Typography variant='body2' fontWeight={600}>
                  {new Date(jsa.expiryDate).toLocaleDateString()}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Signature — stored locally after approval (not returned by GET) */}
          {approvalSignature && (
            <Box sx={{ mt: 2 }}>
              <Divider sx={{ mb: 2 }} />
              <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 1 }}>
                Approver Signature
              </Typography>
              <Box
                sx={{
                  display: 'inline-block',
                  border: '1px solid',
                  borderColor: 'grey.300',
                  borderRadius: 1,
                  p: 1,
                  bgcolor: '#fff'
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={approvalSignature}
                  alt='Approver signature'
                  style={{ height: 80, maxWidth: 280, display: 'block', objectFit: 'contain' }}
                />
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Risk Summary — computed at runtime, not persisted */}
      {riskSummary && (
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 1,
            p: 3,
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 2
          }}
        >
          {[
            { label: 'Total Steps', value: jsa.steps?.length ?? 0, icon: 'ri-list-check-2' },
            { label: 'Total Hazards', value: riskSummary.totalHazards, icon: 'ri-alert-line' },
            { label: 'Total Controls', value: riskSummary.totalControls, icon: 'ri-shield-check-line' },
            { label: 'PPE Types', value: riskSummary.totalRequiredPPE.length, icon: 'ri-hard-hat-line' }
          ].map(stat => (
            <Box key={stat.label} sx={{ textAlign: 'center' }}>
              <i className={stat.icon} style={{ fontSize: 22, opacity: 0.6 }} />
              <Typography variant='h5' fontWeight={700} sx={{ mt: 0.5 }}>
                {stat.value}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* Steps */}
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant='h6' fontWeight={600}>
            Steps
          </Typography>
          <Chip label={jsa.steps?.length ?? 0} size='small' color='primary' variant='outlined' />
        </Box>

        {jsa.steps && jsa.steps.length > 0 ? (
          <Stack spacing={2}>
            {jsa.steps.map((step, i) => (
              <Box
                key={step.id ?? i}
                sx={{ border: '1px solid', borderColor: 'grey.300', borderRadius: 1, overflow: 'hidden' }}
              >
                {/* Step header */}
                <Box sx={{ bgcolor: 'action.hover', px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}
                  >
                    {step.stepNumber}
                  </Box>
                  <Box>
                    <Typography variant='body2' fontWeight={600}>
                      {step.description}
                    </Typography>
                    {step.descriptionAr && (
                      <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                        {step.descriptionAr}
                      </Typography>
                    )}
                  </Box>
                </Box>

                {/* Hazards */}
                {step.hazards && step.hazards.length > 0 ? (
                  <Box sx={{ p: 2 }}>
                    <TableContainer
                      component={Paper}
                      elevation={0}
                      sx={{ border: '1px solid', borderColor: 'grey.200' }}
                    >
                      <Table size='small'>
                        <TableHead>
                          <TableRow sx={{ bgcolor: 'error.lighter' }}>
                            <TableCell sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'error.dark' }}>
                              Hazard Type
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'error.dark' }}>
                              Description
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'error.dark' }}>
                              Controls
                            </TableCell>
                            <TableCell sx={{ fontWeight: 600, fontSize: '0.78rem', color: 'error.dark' }}>
                              Required PPE
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {step.hazards.map((hazard, hi) => (
                            <TableRow key={hazard.id ?? hi} sx={{ '&:last-child td': { border: 0 } }}>
                              <TableCell sx={{ py: 1.5, verticalAlign: 'top' }}>
                                <Typography variant='body2' color='error.main' fontWeight={500}>
                                  {hazard.hazardType || '—'}
                                </Typography>
                                {hazard.hazardTypeAr && (
                                  <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                                    {hazard.hazardTypeAr}
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell sx={{ py: 1.5, verticalAlign: 'top' }}>
                                <Typography variant='body2'>{hazard.description || '—'}</Typography>
                                {hazard.descriptionAr && (
                                  <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                                    {hazard.descriptionAr}
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell sx={{ py: 1.5, verticalAlign: 'top' }}>
                                {hazard.controls && hazard.controls.length > 0 ? (
                                  <Stack spacing={0.5}>
                                    {hazard.controls.map((ctrl, ci) => (
                                      <Box key={ctrl.id ?? ci}>
                                        <Chip
                                          label={ctrl.controlTypeName}
                                          size='small'
                                          color='success'
                                          variant='outlined'
                                          sx={{ fontSize: '0.7rem', mb: 0.25 }}
                                        />
                                        <Typography variant='caption' display='block'>
                                          {ctrl.description}
                                        </Typography>
                                      </Box>
                                    ))}
                                  </Stack>
                                ) : (
                                  <Typography variant='caption' color='text.disabled'>
                                    None
                                  </Typography>
                                )}
                              </TableCell>
                              <TableCell sx={{ py: 1.5, verticalAlign: 'top' }}>
                                {hazard.controls.flatMap(c => c.requiredPPE).length > 0 ? (
                                  <Stack direction='row' flexWrap='wrap' gap={0.5}>
                                    {[...new Set(hazard.controls.flatMap(c => c.requiredPPE))].map(ppe => (
                                      <Chip
                                        key={ppe}
                                        label={ppe}
                                        size='small'
                                        variant='outlined'
                                        sx={{ fontSize: '0.7rem' }}
                                      />
                                    ))}
                                  </Stack>
                                ) : (
                                  <Typography variant='caption' color='text.disabled'>
                                    —
                                  </Typography>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                ) : (
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant='caption' color='text.disabled'>
                      No hazards defined for this step.
                    </Typography>
                  </Box>
                )}
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography variant='body2' color='text.disabled'>
            No steps defined.
          </Typography>
        )}
      </Box>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth='lg' fullWidth>
        <DialogTitle>Edit JSA — {jsa.jsaNumber}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <JSAForm
            editJSA={jsa}
            onSuccess={updated => {
              applyJSA(updated)
              setEditOpen(false)
              setSnackbar({ open: true, message: 'JSA updated.', severity: 'success' })
            }}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <JSAApproveDialog
        open={approveOpen}
        jsaId={id}
        onClose={() => setApproveOpen(false)}
        onSuccess={(updated, signature) => {
          applyJSA(updated)
          setApprovalSignature(signature)
          localStorage.setItem(`jsa-sig-${id}`, signature)
          setApproveOpen(false)
          setSnackbar({ open: true, message: 'JSA approved.', severity: 'success' })
        }}
      />

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSADetailView
