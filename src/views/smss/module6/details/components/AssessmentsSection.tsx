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
  DialogTitle,
  DialogContent
} from '@mui/material'
import type { RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { getRiskAssessments, deleteRiskAssessment } from '@/services/riskAssessmentService'
import { calcRiskScore, calcRiskLevel, getRiskLevelLabel, getRiskLevelMuiColor } from '@/utils/riskCalculation'
import { AcceptanceDecision } from '@/types/risk/enums'
import { useSession } from 'next-auth/react'
import AssessmentForm from './AssessmentForm'
import AssessmentDetailsDialog from './AssessmentDetailsDialog'

type Props = {
  riskId: string
}

const RiskChip = ({ likelihood, severity }: { likelihood: number; severity: number }) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  return (
    <Chip
      label={`${getRiskLevelLabel(level)} (${score})`}
      size='small'
      color={getRiskLevelMuiColor(level)}
      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
    />
  )
}

const AssessmentsSection = ({ riskId }: Props) => {
  const { data: session } = useSession()

  // TODO: replace with backend assessorName once field is confirmed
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
    if (!window.confirm('Delete this assessment? This cannot be undone.')) return
    try {
      await deleteRiskAssessment(assessment.id)
      await refresh()
    } catch {
      alert('Failed to delete assessment.')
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
        <Typography>Loading assessments...</Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h6' fontWeight={600}>
            Risk Assessments
          </Typography>
          <Chip
            label={assessments.length}
            size='small'
            color='primary'
            variant='outlined'
            sx={{ height: 24, fontSize: '0.75rem' }}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' style={{ fontSize: 16 }} />}
            onClick={() => {
              setEditAssessment(null)
              setShowForm(true)
            }}
            sx={{ textTransform: 'none', fontWeight: 500, px: 2, py: 0.75, borderRadius: 1 }}
          >
            Conduct Assessment
          </Button>
          <IconButton
            size='small'
            sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
            onClick={refresh}
          >
            <i className='ri-refresh-line' />
          </IconButton>
        </Box>
      </Box>

      {/* Table */}
      {assessments.length > 0 ? (
        <Box sx={{ overflowX: 'auto' }}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'grey.300',
              borderRadius: 0,
              overflow: 'hidden',
              minWidth: 'max-content'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {['Assessment Date', 'Assessor', 'Inherent Risk', 'Residual Risk', 'Decision', 'Actions'].map(col => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {assessments.map((a, i) => {
                  const decisionLabel = AcceptanceDecision.getEnglishName(a.decision as AcceptanceDecision)
                  const decisionColor: 'success' | 'warning' | 'error' =
                    a.decision === AcceptanceDecision.Accept
                      ? 'success'
                      : a.decision === AcceptanceDecision.Reduce
                        ? 'warning'
                        : 'error'

                  return (
                    <TableRow
                      key={a.id ?? i}
                      sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                    >
                      <TableCell sx={{ py: 2.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-calendar-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 14 }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {new Date(a.assessmentDate).toLocaleDateString()}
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
                        <RiskChip likelihood={a.inherentLikelihood} severity={a.inherentSeverity} />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <RiskChip likelihood={a.residualLikelihood} severity={a.residualSeverity} />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }}>
                        <Chip
                          label={decisionLabel}
                          size='small'
                          color={decisionColor}
                          sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 2.5 }} align='center'>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          <Tooltip title='View Details'>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-eye-line' style={{ fontSize: 14 }} />}
                              onClick={() => setViewAssessment(a)}
                              sx={{
                                textTransform: 'none',
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                px: 2,
                                py: 1,
                                borderColor: 'primary.main',
                                color: 'primary.main',
                                '&:hover': { bgcolor: 'primary.lighter' }
                              }}
                            >
                              View
                            </Button>
                          </Tooltip>
                          <Tooltip title='Edit'>
                            <IconButton
                              size='small'
                              onClick={() => openEdit(a)}
                              sx={{
                                color: 'warning.main',
                                border: '1px solid',
                                borderColor: 'warning.main',
                                bgcolor: 'warning.lighter',
                                p: 1.25,
                                '&:hover': { bgcolor: 'warning.light' }
                              }}
                            >
                              <i className='ri-edit-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title='Delete'>
                            <IconButton
                              size='small'
                              onClick={() => handleDelete(a)}
                              sx={{
                                color: 'error.main',
                                border: '1px solid',
                                borderColor: 'error.main',
                                bgcolor: 'error.lighter',
                                p: 1.25,
                                '&:hover': { bgcolor: 'error.light' }
                              }}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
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
            borderRadius: 2,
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
            No Risk Assessments Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No assessments have been conducted for this risk yet.
          </Typography>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowForm(true)}
          >
            Conduct Assessment
          </Button>
        </Box>
      )}

      {/* Create / Edit Form Dialog */}
      <Dialog
        open={showForm}
        onClose={() => {
          setShowForm(false)
          setEditAssessment(null)
        }}
        maxWidth='md'
        fullWidth
      >
        <DialogTitle>{editAssessment ? 'Edit Assessment' : 'Conduct Assessment'}</DialogTitle>
        <DialogContent>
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

      {/* Details Dialog */}
      <AssessmentDetailsDialog
        open={!!viewAssessment}
        onClose={() => setViewAssessment(null)}
        assessment={viewAssessment}
        onEdit={() => viewAssessment && openEdit(viewAssessment)}
      />
    </Box>
  )
}

export default AssessmentsSection
