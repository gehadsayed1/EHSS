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
  Dialog,
  DialogTitle,
  DialogContent,
  Divider
} from '@mui/material'
import Link from '@/components/Link'
import { getJSAById, expireJSA } from '@/services/jsaService'
import type { JSAResponse } from '@/services/jsaService'
import { JSATaskStatus } from '@/types/risk/enums'
import { calcRiskScore, calcRiskLevel, getRiskLevelLabel, getRiskLevelMuiColor } from '@/utils/riskCalculation'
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
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchJSA = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getJSAById(id)
      setJsa(data)
      // Compute risk summary from domain model — runtime only, not persisted
      setRiskSummary(computeJSARiskSummary(mapJSAResponseToDomain(data)))
    } catch {
      setSnackbar({ open: true, message: 'Failed to load JSA.', severity: 'error' })
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchJSA()
  }, [fetchJSA])

  const handleExpire = async () => {
    if (!window.confirm('Mark this JSA as Expired?')) return
    try {
      const updated = await expireJSA(id)
      setJsa(updated)
      setRiskSummary(computeJSARiskSummary(mapJSAResponseToDomain(updated)))
      setSnackbar({ open: true, message: 'JSA marked as expired.', severity: 'success' })
    } catch {
      setSnackbar({ open: true, message: 'Failed to expire JSA.', severity: 'error' })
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
          {jsa.title}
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
                {jsa.title}
              </Typography>
              <Chip
                label={JSATaskStatus.getEnglishName(jsa.status as JSATaskStatus)}
                color={statusChipColor(jsa.status)}
                size='small'
                sx={{ fontWeight: 700, fontSize: '0.75rem' }}
              />
            </Box>
            {jsa.titleAr && (
              <Typography variant='body2' color='text.secondary' dir='rtl'>
                {jsa.titleAr}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 3, mt: 1.5, flexWrap: 'wrap' }}>
              <Typography variant='body2' color='text.secondary'>
                <i className='ri-map-pin-line' style={{ marginRight: 4 }} />
                {jsa.location}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                <i className='ri-building-line' style={{ marginRight: 4 }} />
                {jsa.departmentName}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                <i className='ri-tools-line' style={{ marginRight: 4 }} />
                {jsa.activity}
              </Typography>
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
              <>
                <Button
                  variant='outlined'
                  color='warning'
                  startIcon={<i className='ri-edit-line' />}
                  onClick={() => setEditOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Edit
                </Button>
                <Button
                  variant='contained'
                  color='success'
                  startIcon={<i className='ri-checkbox-circle-line' />}
                  onClick={() => setApproveOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Approve
                </Button>
              </>
            )}
            {jsa.status === JSATaskStatus.Approved && (
              <Button
                variant='outlined'
                color='error'
                startIcon={<i className='ri-time-line' />}
                onClick={handleExpire}
                sx={{ textTransform: 'none' }}
              >
                Mark Expired
              </Button>
            )}
          </Box>
        </Box>

        {jsa.description && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant='body2' color='text.secondary'>
              {jsa.description}
            </Typography>
          </>
        )}
      </Box>

      {/* Risk Summary Panel — computed at runtime, not persisted */}
      {riskSummary && (
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 1,
            p: 3,
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 2
          }}
        >
          {[
            { label: 'Total Steps', value: jsa.steps?.length ?? 0, icon: 'ri-list-check-2' },
            { label: 'Total Hazards', value: riskSummary.totalHazards, icon: 'ri-alert-line' },
            { label: 'Total Controls', value: riskSummary.totalControls, icon: 'ri-shield-check-line' },
            { label: 'Avg Risk Score', value: riskSummary.averageRiskScore, icon: 'ri-bar-chart-line' }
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
          <Box sx={{ textAlign: 'center' }}>
            <i className='ri-fire-line' style={{ fontSize: 22, opacity: 0.6 }} />
            <Box sx={{ mt: 0.5 }}>
              <Chip
                label={getRiskLevelLabel(riskSummary.overallRiskLevel)}
                size='small'
                color={getRiskLevelMuiColor(riskSummary.overallRiskLevel)}
                sx={{ fontWeight: 700 }}
              />
            </Box>
            <Typography variant='caption' color='text.secondary'>
              Overall Risk
            </Typography>
          </Box>
        </Box>
      )}

      {/* Steps Table */}
      <Box sx={{ bgcolor: 'background.paper', borderRadius: 1, p: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Typography variant='h6' fontWeight={600}>
            Steps
          </Typography>
          <Chip label={jsa.steps?.length ?? 0} size='small' color='primary' variant='outlined' />
        </Box>
        {jsa.steps && jsa.steps.length > 0 ? (
          <Box sx={{ overflowX: 'auto' }}>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'grey.300' }}>
              <Table size='small'>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    {['#', 'Description', 'Hazards', 'Controls', 'Likelihood', 'Severity', 'Risk Level'].map(h => (
                      <TableCell key={h} sx={{ fontWeight: 600, fontSize: '0.8rem', py: 1.5 }}>
                        {h}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {jsa.steps.map((step, i) => {
                    const score = calcRiskScore(step.likelihoodLevel, step.severityLevel)
                    const level = calcRiskLevel(score)
                    return (
                      <TableRow
                        key={step.id ?? i}
                        sx={{ '&:last-child td': { border: 0 }, '&:hover': { bgcolor: 'action.hover' } }}
                      >
                        <TableCell sx={{ py: 1.5 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              bgcolor: 'primary.main',
                              color: '#fff',
                              fontSize: '0.7rem',
                              fontWeight: 700
                            }}
                          >
                            {step.sequence}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Typography variant='body2'>{step.description}</Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Typography variant='body2' color='error.main'>
                            {step.hazards}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Typography variant='body2' color='success.main'>
                            {step.controls}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Typography variant='body2'>{step.likelihoodLevel}</Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Typography variant='body2'>{step.severityLevel}</Typography>
                        </TableCell>
                        <TableCell sx={{ py: 1.5 }}>
                          <Chip
                            label={`${getRiskLevelLabel(level)} (${score})`}
                            size='small'
                            color={getRiskLevelMuiColor(level)}
                            sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                          />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        ) : (
          <Typography variant='body2' color='text.disabled'>
            No steps defined.
          </Typography>
        )}
      </Box>

      {/* Approve Dialog */}
      <JSAApproveDialog
        open={approveOpen}
        jsaId={id}
        onClose={() => setApproveOpen(false)}
        onSuccess={updated => {
          setJsa(updated)
          setRiskSummary(computeJSARiskSummary(mapJSAResponseToDomain(updated)))
          setSnackbar({ open: true, message: 'JSA approved.', severity: 'success' })
        }}
      />

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth='lg' fullWidth>
        <DialogTitle>Edit JSA</DialogTitle>
        <DialogContent>
          <JSAForm
            editJSA={jsa}
            onSuccess={updated => {
              setJsa(updated)
              setRiskSummary(computeJSARiskSummary(mapJSAResponseToDomain(updated)))
              setEditOpen(false)
              setSnackbar({ open: true, message: 'JSA updated.', severity: 'success' })
            }}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default JSADetailView
