'use client'

import { useState, useEffect, useMemo } from 'react'

import {
  Box,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material'
import { useSession } from 'next-auth/react'

import type { RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getRiskAssessments } from '@/services/riskAssessmentService'
import { deleteAssessmentAction } from '@/server/actions/assessmentActions'
import { calcRiskScore, calcRiskLevel, getRiskLevelLabel, getRiskLevelMuiColor } from '@/utils/riskCalculation'
import { AcceptanceDecision } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import AssessmentForm from './AssessmentForm'
import AssessmentDetailsDialog from './AssessmentDetailsDialog'

type Props = {
  riskId: string
}

const RiskChip = ({ likelihood, severity }: { likelihood: number; severity: number }) => {
  const t = useRiskTranslations()
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const label = getRiskLevelLabel(level, t?.enums?.riskLevel)

  
return (
    <Chip
      label={`${label} (${score})`}
      size='small'
      color={getRiskLevelMuiColor(level)}
      sx={{ fontWeight: 600, fontSize: '0.75rem', borderRadius: '6px' }}
    />
  )
}

const AssessmentsSection = ({ riskId }: Props) => {
  const { data: session } = useSession()
  const t = useRiskTranslations()
  const a = t?.assessment

  const assessorLabel = useMemo(() => {
    const en = session?.user?.fullName
    const ar = session?.user?.fullNameAr

    if (en && ar) return `${en} / ${ar}`
    
return en || ar || '—'
  }, [session])

  const [assessments, setAssessments] = useState<RiskAssessmentResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editAssessment, setEditAssessment] = useState<RiskAssessmentResponse | null>(null)
  const [viewAssessment, setViewAssessment] = useState<RiskAssessmentResponse | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<RiskAssessmentResponse | null>(null)
  const [deleting, setDeleting] = useState(false)

  const refresh = async () => {
    try {
      const data = await getRiskAssessments(riskId)

      setAssessments(data || [])
    } catch {
      setAssessments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (riskId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskId])

  const handleDelete = async (assessment: RiskAssessmentResponse) => {
    setDeleteTarget(assessment)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)

    try {
      const result = await deleteAssessmentAction(deleteTarget.id, riskId)

      if (!result.success) throw new Error(result.error)
      setDeleteTarget(null)
      await refresh()
    } catch {
      // warn only
    } finally {
      setDeleting(false)
    }
  }

  const handleFormSuccess = async () => {
    setShowForm(false)
    setEditAssessment(null)
    await refresh()
  }

  const openEdit = (a: RiskAssessmentResponse) => {
    setViewAssessment(null)
    setEditAssessment(a)
    setShowForm(true)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>{t?.common?.loading}</Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 3,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            background: `linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)`
          }}
        >
          <i className='ri-clipboard-check-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {a?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {assessments.length} {assessments.length === 1 ? (a?.title ?? 'assessment') : (a?.title ?? 'assessments')}
          </Typography>
        </Box>
        <Chip
          label={assessments.length}
          size='small'
          color='primary'
          variant='outlined'
          sx={{ ml: 'auto', height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
        />
      </Box>

      {/* Action buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <PermissionGate permission={PERMISSIONS.RISKS.ASSESS}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' style={{ fontSize: 16 }} />}
            onClick={() => {
              setEditAssessment(null)
              setShowForm(true)
            }}
            sx={{ textTransform: 'none', fontWeight: 600, px: 2, py: 0.75, borderRadius: '6px' }}
          >
            {a?.conductAssessment}
          </Button>
        </PermissionGate>
        <IconButton
          size='small'
          sx={{ color: 'text.secondary', borderRadius: '6px', '&:hover': { color: 'primary.main' } }}
          onClick={refresh}
        >
          <i className='ri-refresh-line' />
        </IconButton>
      </Box>

      {/* Table */}
      {assessments.length > 0 ? (
        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              border: '1.5px solid',
              borderColor: 'grey.300',
              borderRadius: '14px',
              overflow: 'hidden',
              minWidth: 'max-content'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {[
                    a?.columns?.assessmentDate,
                    a?.columns?.assessor,
                    a?.columns?.inherentRisk,
                    a?.columns?.residualRisk,
                    a?.columns?.decision
                  ].map(col => (
                    <TableCell key={col} sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                      {col}
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align='center'>
                    {a?.columns?.actions}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessments.map((assessment, i) => {
                  const decisionLabel =
                    t?.enums?.decision?.[String(assessment.decision)] ??
                    AcceptanceDecision.getEnglishName(assessment.decision as AcceptanceDecision)

                  const decisionColor: 'success' | 'warning' | 'error' =
                    assessment.decision === AcceptanceDecision.Accept
                      ? 'success'
                      : assessment.decision === AcceptanceDecision.Reduce
                        ? 'warning'
                        : 'error'

                  return (
                    <TableRow
                      key={assessment.id ?? i}
                      sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                    >
                      <TableCell sx={{ py: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-calendar-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 14 }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {new Date(assessment.assessmentDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box
                            sx={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              background:
                                'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700 }}>
                              {assessorLabel.charAt(0).toUpperCase()}
                            </Typography>
                          </Box>
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {assessorLabel}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <RiskChip likelihood={assessment.inherentLikelihood} severity={assessment.inherentSeverity} />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <RiskChip likelihood={assessment.residualLikelihood} severity={assessment.residualSeverity} />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Chip
                          label={decisionLabel}
                          size='small'
                          color={decisionColor}
                          sx={{ fontWeight: 600, fontSize: '0.75rem', borderRadius: '6px' }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }} align='center'>
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1 }}>
                          <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                            <Tooltip title={t?.common?.view}>
                              <Button
                                variant='outlined'
                                size='small'
                                startIcon={<i className='ri-eye-line' style={{ fontSize: 13 }} />}
                                onClick={() => setViewAssessment(assessment)}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  width: 90,
                                  height: 32,
                                  px: 0,
                                  borderColor: 'primary.main',
                                  color: 'primary.main',
                                  borderRadius: '6px',
                                  '&:hover': { borderColor: 'primary.dark', bgcolor: 'primary.lighter' }
                                }}
                              >
                                {t?.common?.view}
                              </Button>
                            </Tooltip>
                          </PermissionGate>
                          <PermissionGate permission={PERMISSIONS.RISKS.ASSESS}>
                            <Tooltip title={t?.common?.edit}>
                              <Button
                                variant='outlined'
                                size='small'
                                startIcon={<i className='ri-edit-line' style={{ fontSize: 13 }} />}
                                onClick={() => openEdit(assessment)}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  width: 90,
                                  height: 32,
                                  px: 0,
                                  borderColor: 'warning.main',
                                  color: 'warning.main',
                                  borderRadius: '6px',
                                  '&:hover': { borderColor: 'warning.dark', bgcolor: 'warning.lighter' }
                                }}
                              >
                                {t?.common?.edit}
                              </Button>
                            </Tooltip>
                          </PermissionGate>
                          <PermissionGate permission={PERMISSIONS.RISKS.DELETE}>
                            <Tooltip title={t?.common?.delete}>
                              <Button
                                variant='outlined'
                                size='small'
                                startIcon={<i className='ri-delete-bin-line' style={{ fontSize: 13 }} />}
                                onClick={() => handleDelete(assessment)}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  width: 90,
                                  height: 32,
                                  px: 0,
                                  borderColor: 'error.main',
                                  color: 'error.main',
                                  borderRadius: '6px',
                                  '&:hover': { borderColor: 'error.dark', bgcolor: 'error.lighter' }
                                }}
                              >
                                {t?.common?.delete}
                              </Button>
                            </Tooltip>
                          </PermissionGate>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      ) : (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ mb: 2 }}>
            <i
              className='ri-clipboard-check-line'
              style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }}
            />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            {a?.empty?.title}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            {a?.empty?.message}
          </Typography>
          <PermissionGate permission={PERMISSIONS.RISKS.ASSESS}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setShowForm(true)}
              sx={{ borderRadius: '6px' }}
            >
              {a?.conductAssessment}
            </Button>
          </PermissionGate>
        </Box>
      )}

      <Dialog
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setEditAssessment(null)
        }}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '14px',
            overflow: 'hidden'
          }
        }}
      >
        {/* Gradient header */}
        <Box
          sx={{
            position: 'relative',
            px: 3,
            py: 2.5,
            background: editAssessment
              ? 'linear-gradient(135deg, var(--mui-palette-warning-dark) 0%, var(--mui-palette-warning-main) 100%)'
              : 'linear-gradient(135deg, var(--mui-palette-primary-dark) 0%, var(--mui-palette-primary-main) 100%)',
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
              <i className='ri-survey-line' style={{ fontSize: 20, color: '#fff' }} />
            </Box>
            <Typography variant='h6' fontWeight={700} color='white'>
              {editAssessment ? a?.editAssessment : a?.conductAssessment}
            </Typography>
          </Box>
          <IconButton
            onClick={() => {
              setShowForm(false)
              setEditAssessment(null)
            }}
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
        <DialogContent sx={{ p: 0 }}>
          <AssessmentForm
            riskId={riskId}
            editAssessment={editAssessment}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false)
              setEditAssessment(null)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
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
            {t?.common?.confirmDeleteTitle ?? 'Delete Assessment?'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7, mb: 3 }}>
            {t?.common?.confirmDeleteMessage ?? 'This action cannot be undone.'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
            <Button
              variant='outlined'
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              sx={{ textTransform: 'none', borderRadius: '6px', minWidth: 100 }}
            >
              {t?.common?.cancel}
            </Button>
            <Button
              variant='contained'
              color='error'
              onClick={handleDeleteConfirm}
              disabled={deleting}
              startIcon={
                deleting ? (
                  <CircularProgress size={14} color='inherit' />
                ) : (
                  <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                )
              }
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', minWidth: 100 }}
            >
              {deleting ? (t?.common?.deleting ?? 'Deleting…') : t?.common?.delete}
            </Button>
          </Box>
        </Box>
      </Dialog>

      <AssessmentDetailsDialog
        open={!!viewAssessment}
        onClose={() => setViewAssessment(null)}
        assessment={viewAssessment}
        onEdit={() => viewAssessment && openEdit(viewAssessment)}
        onDeleted={async () => {
          setViewAssessment(null)
          setDeleteTarget(null)
          await refresh()
        }}
      />
    </Box>
  )
}

export default AssessmentsSection
