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
  IconButton,
  Paper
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

const RiskScoreCard = ({
  title,
  icon,
  likelihood,
  severity,
  accentColor
}: {
  title: string
  icon: string
  likelihood: number
  severity: number
  accentColor: string
}) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const chipColor = getRiskLevelMuiColor(level)
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        textAlign: 'center',
        borderTop: `3px solid var(--mui-palette-${accentColor}-main)`
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1.5 }}>
        <i className={icon} style={{ fontSize: 15, color: `var(--mui-palette-${accentColor}-main)` }} />
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.6 }}
        >
          {title}
        </Typography>
      </Box>
      <Typography variant='h3' fontWeight={800} color={`${accentColor}.main`} sx={{ lineHeight: 1, mb: 1.25 }}>
        {score}
      </Typography>
      <Chip label={getRiskLevelLabel(level)} color={chipColor} size='small' sx={{ fontWeight: 600 }} />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-around',
          mt: 2,
          pt: 1.5,
          borderTop: '1px dashed',
          borderColor: 'divider'
        }}
      >
        <Box>
          <Typography
            variant='caption'
            color='text.disabled'
            sx={{ display: 'block', fontWeight: 700, letterSpacing: 0.4 }}
          >
            LIKELIHOOD
          </Typography>
          <Typography variant='body2' fontWeight={700}>
            {likelihood + 1}
          </Typography>
        </Box>
        <Divider orientation='vertical' flexItem />
        <Box>
          <Typography
            variant='caption'
            color='text.disabled'
            sx={{ display: 'block', fontWeight: 700, letterSpacing: 0.4 }}
          >
            SEVERITY
          </Typography>
          <Typography variant='body2' fontWeight={700}>
            {severity + 1}
          </Typography>
        </Box>
      </Box>
    </Paper>
  )
}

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

const AssessmentDetailsDialog = ({ open, onClose, assessment, onEdit }: Props) => {
  if (!assessment) return null

  const decisionLabel = AcceptanceDecision.getEnglishName(assessment.decision as AcceptanceDecision)
  const decisionColor: 'success' | 'warning' | 'error' =
    assessment.decision === AcceptanceDecision.Accept
      ? 'success'
      : assessment.decision === AcceptanceDecision.Reduce
        ? 'warning'
        : 'error'

  const decisionIcon =
    assessment.decision === AcceptanceDecision.Accept
      ? 'ri-checkbox-circle-line'
      : assessment.decision === AcceptanceDecision.Reduce
        ? 'ri-arrow-down-circle-line'
        : 'ri-stop-circle-line'

  return (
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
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
            <i className='ri-survey-line' style={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700} color='white' sx={{ lineHeight: 1.3 }}>
              Assessment Details
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
              <i className='ri-calendar-event-line' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
              <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {new Date(assessment.assessmentDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          size='small'
          sx={{ color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.12)' } }}
        >
          <i className='ri-close-line' style={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Grid container spacing={2.5}>
          {/* Risk Score Cards */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <RiskScoreCard
              title='Inherent Risk'
              icon='ri-alert-line'
              likelihood={assessment.inherentLikelihood}
              severity={assessment.inherentSeverity}
              accentColor='error'
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <RiskScoreCard
              title='Residual Risk'
              icon='ri-shield-check-line'
              likelihood={assessment.residualLikelihood}
              severity={assessment.residualSeverity}
              accentColor='success'
            />
          </Grid>

          {/* Decision */}
          <Grid size={{ xs: 12 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.75,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'action.hover'
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 1,
                  bgcolor: `${decisionColor}.lighter`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <i
                  className={decisionIcon}
                  style={{ fontSize: 16, color: `var(--mui-palette-${decisionColor}-main)` }}
                />
              </Box>
              <Box>
                <Typography
                  variant='caption'
                  color='text.disabled'
                  sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                >
                  Decision
                </Typography>
                <Chip label={decisionLabel} color={decisionColor} size='small' sx={{ fontWeight: 700, mt: 0.25 }} />
              </Box>
            </Box>
          </Grid>

          {/* Controls & Notes */}
          {(assessment.existingControls || assessment.existingControlsAr || assessment.notes || assessment.notesAr) && (
            <>
              <Grid size={{ xs: 12 }}>
                <Divider>
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, px: 1 }}
                  >
                    Details
                  </Typography>
                </Divider>
              </Grid>
              {assessment.existingControls && (
                <Grid size={{ xs: 12, md: 6 }}>
                  <InfoRow icon='ri-shield-flash-line' label='Existing Controls (EN)'>
                    <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                      {assessment.existingControls}
                    </Typography>
                  </InfoRow>
                </Grid>
              )}
              {assessment.existingControlsAr && (
                <Grid size={{ xs: 12, md: 6 }}>
                  <InfoRow icon='ri-shield-flash-line' label='Existing Controls (AR)'>
                    <Typography variant='body2' dir='rtl' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                      {assessment.existingControlsAr}
                    </Typography>
                  </InfoRow>
                </Grid>
              )}
              {assessment.notes && (
                <Grid size={{ xs: 12, md: 6 }}>
                  <InfoRow icon='ri-sticky-note-line' label='Notes (EN)'>
                    <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                      {assessment.notes}
                    </Typography>
                  </InfoRow>
                </Grid>
              )}
              {assessment.notesAr && (
                <Grid size={{ xs: 12, md: 6 }}>
                  <InfoRow icon='ri-sticky-note-line' label='Notes (AR)'>
                    <Typography variant='body2' dir='rtl' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                      {assessment.notesAr}
                    </Typography>
                  </InfoRow>
                </Grid>
              )}
            </>
          )}

          {/* Meta */}
          <Grid size={{ xs: 12 }}>
            <Divider>
              <Typography
                variant='caption'
                color='text.disabled'
                sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, px: 1 }}
              >
                Meta
              </Typography>
            </Divider>
          </Grid>
          <Grid size={{ xs: 12, sm: assessment.assessorName ? 6 : 12 }}>
            <InfoRow icon='ri-time-line' label='Created'>
              <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                {new Date(assessment.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
            </InfoRow>
          </Grid>
          {assessment.assessorName && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <InfoRow icon='ri-user-star-line' label='Assessor'>
                <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                  {assessment.assessorName}
                </Typography>
              </InfoRow>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button
          variant='outlined'
          color='warning'
          startIcon={<i className='ri-edit-line' />}
          onClick={onEdit}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Edit
        </Button>
        <Button onClick={onClose} variant='outlined' sx={{ textTransform: 'none', fontWeight: 600 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AssessmentDetailsDialog
