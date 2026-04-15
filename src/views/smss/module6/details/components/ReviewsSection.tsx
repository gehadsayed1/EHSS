'use client'

import { useState, useEffect } from 'react'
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
  DialogContent,
  Alert,
  Snackbar
} from '@mui/material'
import { getReviews, deleteReview, closeRisk } from '@/services/riskReviewService'
import type { RiskReviewResponse } from '@/services/riskReviewService'
import { ReviewStatus } from '@/types/risk/enums'
import ReviewForm from '@/views/smss/module6/reviews/ReviewForm'
import CloseReviewDialog from '@/views/smss/module6/reviews/CloseReviewDialog'

type Props = { riskId: string }

const ReviewsSection = ({ riskId }: Props) => {
  const [reviews, setReviews] = useState<RiskReviewResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [closeRiskOpen, setCloseRiskOpen] = useState(false)
  const [riskClosed, setRiskClosed] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const refresh = async () => {
    try {
      const data = await getReviews(riskId)
      setReviews(data || [])
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (riskId) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskId])

  const handleDelete = async (review: RiskReviewResponse) => {
    if (!window.confirm('Delete this review? This cannot be undone.')) return
    try {
      await deleteReview(review.id)
      setSnackbar({ open: true, message: 'Review deleted.', severity: 'success' })
      await refresh()
    } catch {
      setSnackbar({ open: true, message: 'Failed to delete review.', severity: 'error' })
    }
  }

  const handleFormSuccess = async () => {
    setShowForm(false)
    setSnackbar({ open: true, message: 'Review created.', severity: 'success' })
    await refresh()
  }

  const handleCloseRiskSuccess = () => {
    setCloseRiskOpen(false)
    setRiskClosed(true)
    setReviews(prev => prev.map(r => ({ ...r, status: ReviewStatus.Closed, statusName: 'Closed' })))
    setSnackbar({ open: true, message: 'Risk closed successfully.', severity: 'success' })
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>Loading reviews...</Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant='h6' fontWeight={600}>
            Risk Reviews
          </Typography>
          <Chip
            label={reviews.length}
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
              setShowForm(true)
            }}
            sx={{ textTransform: 'none', fontWeight: 500, px: 2, py: 0.75, borderRadius: 1 }}
          >
            Add Review
          </Button>
          {!riskClosed && (
            <Button
              variant='outlined'
              color='error'
              startIcon={<i className='ri-lock-line' style={{ fontSize: 16 }} />}
              onClick={() => setCloseRiskOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 500, px: 2, py: 0.75, borderRadius: 1 }}
            >
              Close Risk
            </Button>
          )}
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
      {reviews.length > 0 ? (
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
                  {[
                    'Review Date',
                    'Reviewed By',
                    'Effectiveness',
                    'Notes',
                    'Requires Update',
                    'Next Review',
                    'Status',
                    'Actions'
                  ].map(col => (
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
                {reviews.map((r, i) => (
                  <TableRow
                    key={r.id ?? i}
                    sx={{ '&:hover': { bgcolor: 'action.hover' }, '&:last-child td': { border: 0 } }}
                  >
                    <TableCell sx={{ py: 2.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i
                          className='ri-calendar-line'
                          style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 14 }}
                        />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(r.reviewDate).toLocaleDateString()}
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
                            {r.reviewedByName?.charAt(0)?.toUpperCase() ?? '?'}
                          </Typography>
                        </Box>
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {r.reviewedByName}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Chip
                        label={r.effectivenessResultName}
                        size='small'
                        color={
                          r.effectivenessResult === 0 ? 'success' : r.effectivenessResult === 1 ? 'warning' : 'error'
                        }
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2.5, maxWidth: 200 }}>
                      <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                        {r.effectivenessNotes
                          ? r.effectivenessNotes.length > 60
                            ? `${r.effectivenessNotes.substring(0, 60)}...`
                            : r.effectivenessNotes
                          : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Chip
                        label={r.requiresUpdate ? 'Yes' : 'No'}
                        size='small'
                        color={r.requiresUpdate ? 'warning' : 'default'}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      {r.nextReviewDate ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-calendar-check-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 14 }}
                          />
                          <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                            {new Date(r.nextReviewDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }}>
                      <Chip
                        label={r.statusName || ReviewStatus.getEnglishName(r.status as ReviewStatus)}
                        size='small'
                        color={r.status === ReviewStatus.Closed ? 'default' : 'success'}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2.5 }} align='center'>
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title='Delete'>
                          <IconButton
                            size='small'
                            onClick={() => handleDelete(r)}
                            sx={{
                              color: 'text.secondary',
                              border: '1px solid',
                              borderColor: 'divider',
                              p: 1.25,
                              '&:hover': { color: 'error.main', borderColor: 'error.main', bgcolor: 'error.lighter' }
                            }}
                          >
                            <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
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
            <i className='ri-search-eye-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            No Risk Reviews Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No reviews have been conducted for this risk yet.
          </Typography>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowForm(true)}
          >
            Add Review
          </Button>
        </Box>
      )}

      <Dialog open={showForm} onClose={() => setShowForm(false)} maxWidth='md' fullWidth>
        <DialogTitle>Add Review</DialogTitle>
        <DialogContent>
          <ReviewForm riskId={riskId} onSuccess={handleFormSuccess} onCancel={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>

      <CloseReviewDialog
        open={closeRiskOpen}
        riskId={riskId}
        onClose={() => setCloseRiskOpen(false)}
        onSuccess={handleCloseRiskSuccess}
      />

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ReviewsSection
