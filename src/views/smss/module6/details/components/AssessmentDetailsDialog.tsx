'use client'

import { useState } from 'react'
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
  Paper,
  CircularProgress
} from '@mui/material'
import type { RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { deleteAssessmentAction } from '@/server/actions/assessmentActions'
import { calcRiskScore, calcRiskLevel, getRiskLevelLabel, getRiskLevelMuiColor } from '@/utils/riskCalculation'
import { AcceptanceDecision } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = {
  open: boolean
  onClose: () => void
  assessment: RiskAssessmentResponse | null
  onEdit: () => void
  onDeleted?: () => void
}

// ─── Risk Score Card ──────────────────────────────────────────────────────────

const RiskScoreCard = ({
  title,
  icon,
  likelihood,
  severity,
  accentColor,
  likelihoodLabel,
  severityLabel
}: {
  title: string
  icon: string
  likelihood: number
  severity: number
  accentColor: string
  likelihoodLabel: string
  severityLabel: string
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
            {likelihoodLabel}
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
            {severityLabel}
          </Typography>
          <Typography variant='body2' fontWeight={700}>
            {severity + 1}
          </Typography>
        </Box>
      </Box>
    </Paper>
  )
}

// ─── InfoRow ──────────────────────────────────────────────────────────────────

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

// ─── Main Component ───────────────────────────────────────────────────────────

const AssessmentDetailsDialog = ({ open, onClose, assessment, onEdit, onDeleted }: Props) => {
  const t = useRiskTranslations()
  const a = t?.assessment
  const f = a?.fields

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (!assessment) return null

  const decisionLabel =
    t?.enums?.decision?.[String(assessment.decision)] ??
    AcceptanceDecision.getEnglishName(assessment.decision as AcceptanceDecision)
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

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    try {
      const result = await deleteAssessmentAction(assessment.id, assessment.riskRegisterId)
      if (!result.success) throw new Error(result.error)
      setConfirmOpen(false)
      onClose()
      onDeleted?.()
    } catch {
      // keep dialog open on error — parent snackbar handles messaging
    } finally {
      setDeleting(false)
    }
  }

  const sectionLabel = (text: string) => (
    <Typography
      variant='caption'
      color='text.disabled'
      sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, px: 1 }}
    >
      {text}
    </Typography>
  )

  return (
    <>
      {/* ── Main details dialog ── */}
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
                {a?.conductAssessment}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                <i className='ri-calendar-event-line' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
                <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.8)' }}>
                  {new Date(assessment.assessmentDate).toLocaleDateString(undefined, {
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
                title={f?.inherentRisk ?? ''}
                icon='ri-alert-line'
                likelihood={assessment.inherentLikelihood}
                severity={assessment.inherentSeverity}
                accentColor='error'
                likelihoodLabel={f?.inherentLikelihood ?? ''}
                severityLabel={f?.inherentSeverity ?? ''}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <RiskScoreCard
                title={f?.residualRisk ?? ''}
                icon='ri-shield-check-line'
                likelihood={assessment.residualLikelihood}
                severity={assessment.residualSeverity}
                accentColor='success'
                likelihoodLabel={f?.residualLikelihood ?? ''}
                severityLabel={f?.residualSeverity ?? ''}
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
                    {f?.decision}
                  </Typography>
                  <Chip label={decisionLabel} color={decisionColor} size='small' sx={{ fontWeight: 700, mt: 0.25 }} />
                </Box>
              </Box>
            </Grid>

            {/* Controls & Notes */}
            {(assessment.existingControls ||
              assessment.existingControlsAr ||
              assessment.notes ||
              assessment.notesAr) && (
              <>
                <Grid size={{ xs: 12 }}>
                  <Divider>{sectionLabel(f?.existingControls ?? '')}</Divider>
                </Grid>
                {assessment.existingControls && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoRow icon='ri-shield-flash-line' label={f?.existingControlsEn ?? ''}>
                      <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                        {assessment.existingControls}
                      </Typography>
                    </InfoRow>
                  </Grid>
                )}
                {assessment.existingControlsAr && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoRow icon='ri-shield-flash-line' label={f?.existingControlsAr ?? ''}>
                      <Typography variant='body2' dir='rtl' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                        {assessment.existingControlsAr}
                      </Typography>
                    </InfoRow>
                  </Grid>
                )}
                {assessment.notes && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoRow icon='ri-sticky-note-line' label={f?.notesEn ?? ''}>
                      <Typography variant='body2' sx={{ mt: 0.5, lineHeight: 1.7 }}>
                        {assessment.notes}
                      </Typography>
                    </InfoRow>
                  </Grid>
                )}
                {assessment.notesAr && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <InfoRow icon='ri-sticky-note-line' label={f?.notesAr ?? ''}>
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
              <Divider>{sectionLabel('Meta')}</Divider>
            </Grid>
            <Grid size={{ xs: 12, sm: assessment.assessorName ? 6 : 12 }}>
              <InfoRow icon='ri-time-line' label={a?.columns?.assessmentDate ?? ''}>
                <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                  {new Date(assessment.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Typography>
              </InfoRow>
            </Grid>
            {assessment.assessorName && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <InfoRow icon='ri-user-star-line' label={f?.assessor ?? ''}>
                  <Typography variant='body2' fontWeight={500} sx={{ mt: 0.5 }}>
                    {assessment.assessorName}
                  </Typography>
                </InfoRow>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', gap: 1, width: '100%', justifyContent: 'space-between' }}>
            {/* Left: destructive actions */}
            <Button
              variant='outlined'
              color='error'
              startIcon={<i className='ri-delete-bin-line' />}
              onClick={() => setConfirmOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {t?.common?.delete}
            </Button>

            {/* Right: non-destructive actions */}
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant='outlined'
                color='warning'
                startIcon={<i className='ri-edit-line' />}
                onClick={onEdit}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {t?.common?.edit}
              </Button>
              <Button onClick={onClose} variant='outlined' sx={{ textTransform: 'none', fontWeight: 600 }}>
                {t?.common?.close}
              </Button>
            </Box>
          </Box>
        </DialogActions>
      </Dialog>

      {/* ── Delete confirmation dialog ── */}
      <Dialog open={confirmOpen} onClose={() => !deleting && setConfirmOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: 'error.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-delete-bin-line' style={{ fontSize: 18, color: 'var(--mui-palette-error-main)' }} />
          </Box>
          {t?.common?.confirmDeleteTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7 }}>
            {t?.common?.confirmDeleteMessage}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            variant='outlined'
            size='small'
            onClick={() => setConfirmOpen(false)}
            disabled={deleting}
            sx={{ textTransform: 'none', borderRadius: 1.5 }}
          >
            {t?.common?.cancel}
          </Button>
          <Button
            variant='contained'
            color='error'
            size='small'
            onClick={handleDeleteConfirm}
            disabled={deleting}
            startIcon={
              deleting ? (
                <CircularProgress size={13} color='inherit' />
              ) : (
                <i className='ri-delete-bin-line' style={{ fontSize: 13 }} />
              )
            }
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 1.5 }}
          >
            {deleting ? t?.common?.deleting : t?.common?.delete}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AssessmentDetailsDialog
