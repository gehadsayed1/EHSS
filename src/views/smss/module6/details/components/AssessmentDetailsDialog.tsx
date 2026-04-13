'use client'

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
  IconButton
} from '@mui/material'
import type { RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { calcRiskScore, calcRiskLevel, getRiskLevelLabel, getRiskLevelMuiColor } from '@/utils/riskCalculation'
import { AcceptanceDecision } from '@/types/risk/enums'

type Props = {
  open: boolean
  onClose: () => void
  assessment: RiskAssessmentResponse | null
  onEdit: () => void
}

const RiskCard = ({ title, likelihood, severity }: { title: string; likelihood: number; severity: number }) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const color = getRiskLevelMuiColor(level)
  return (
    <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block', mb: 1 }}
      >
        {title}
      </Typography>
      <Typography variant='h4' fontWeight={700} sx={{ mb: 0.5 }}>
        {score}
      </Typography>
      <Chip label={getRiskLevelLabel(level)} color={color} size='small' />
    </Box>
  )
}

const AssessmentDetailsDialog = ({ open, onClose, assessment, onEdit }: Props) => {
  if (!assessment) return null

  const decisionLabel = AcceptanceDecision.getEnglishName(assessment.decision as AcceptanceDecision)
  const decisionColor: 'success' | 'warning' | 'error' =
    assessment.decision === AcceptanceDecision.Accept
      ? 'success'
      : assessment.decision === AcceptanceDecision.Reduce
        ? 'warning'
        : 'error'

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Box>
          <Typography variant='h6' fontWeight={600}>
            Assessment Details
          </Typography>
          <Typography variant='body2' sx={{ opacity: 0.85 }}>
            {new Date(assessment.assessmentDate).toLocaleDateString()}
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 4 }}>
        <Grid container spacing={3}>
          {/* Risk Cards */}
          <Grid size={{ xs: 12, md: 6 }}>
            <RiskCard
              title='Inherent Risk'
              likelihood={assessment.inherentLikelihood}
              severity={assessment.inherentSeverity}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <RiskCard
              title='Residual Risk'
              likelihood={assessment.residualLikelihood}
              severity={assessment.residualSeverity}
            />
          </Grid>

          {/* Decision */}
          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                Decision:
              </Typography>
              <Chip label={decisionLabel} color={decisionColor} />
            </Box>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Divider />
          </Grid>

          {/* Existing Controls */}
          {assessment.existingControls && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block', mb: 0.5 }}
              >
                Existing Controls (EN)
              </Typography>
              <Typography variant='body2'>{assessment.existingControls}</Typography>
            </Grid>
          )}
          {assessment.existingControlsAr && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block', mb: 0.5 }}
              >
                Existing Controls (AR)
              </Typography>
              <Typography variant='body2' dir='rtl'>
                {assessment.existingControlsAr}
              </Typography>
            </Grid>
          )}

          {/* Notes */}
          {assessment.notes && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block', mb: 0.5 }}
              >
                Notes (EN)
              </Typography>
              <Typography variant='body2'>{assessment.notes}</Typography>
            </Grid>
          )}
          {assessment.notesAr && (
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block', mb: 0.5 }}
              >
                Notes (AR)
              </Typography>
              <Typography variant='body2' dir='rtl'>
                {assessment.notesAr}
              </Typography>
            </Grid>
          )}

          {/* Meta */}
          <Grid size={{ xs: 12 }}>
            <Divider />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block' }}
            >
              Created
            </Typography>
            <Typography variant='body2'>{new Date(assessment.createdAt).toLocaleDateString()}</Typography>
          </Grid>
          {assessment.assessorName && (
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', fontWeight: 600, display: 'block' }}
              >
                Assessor
              </Typography>
              <Typography variant='body2'>{assessment.assessorName}</Typography>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button variant='outlined' color='warning' startIcon={<i className='ri-edit-line' />} onClick={onEdit}>
          Edit
        </Button>
        <Button onClick={onClose} variant='outlined'>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AssessmentDetailsDialog
