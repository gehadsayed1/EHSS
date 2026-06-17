'use client'

import { useState } from 'react'

import {
  Dialog,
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
  severityLabel,
  riskLevelLabels
}: {
  title: string
  icon: string
  likelihood: number
  severity: number
  accentColor: string
  likelihoodLabel: string
  severityLabel: string
  riskLevelLabels?: Record<string, string>
}) => {
  const score = calcRiskScore(likelihood, severity)
  const level = calcRiskLevel(score)
  const chipColor = getRiskLevelMuiColor(level)

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1.5px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        textAlign: 'center',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        borderTop: `3px solid var(--mui-palette-${accentColor}-main)`,
        '&:hover': {
          borderColor: `${accentColor}.light`,
          boxShadow: `0 4px 16px rgba(var(--mui-palette-${accentColor}-mainChannel) / 0.15)`
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '10px',
            background: `linear-gradient(135deg, var(--mui-palette-${accentColor}-light), var(--mui-palette-${accentColor}-dark))`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className={icon} style={{ fontSize: 15, color: 'white' }} />
        </Box>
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
      <Chip
        label={getRiskLevelLabel(level, riskLevelLabels)}
        color={chipColor}
        size='small'
        variant='tonal'
        sx={{ fontWeight: 700 }}
      />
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
            sx={{ display: 'block', fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}
          >
            {likelihoodLabel}
          </Typography>
          <Typography variant='body1' fontWeight={700} color={`${accentColor}.main`}>
            {likelihood + 1}
          </Typography>
        </Box>
        <Divider orientation='vertical' flexItem />
        <Box>
          <Typography
            variant='caption'
            color='text.disabled'
            sx={{ display: 'block', fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}
          >
            {severityLabel}
          </Typography>
          <Typography variant='body1' fontWeight={700} color={`${accentColor}.main`}>
            {severity + 1}
          </Typography>
        </Box>
      </Box>
    </Paper>
  )
}

// ─── InfoCard ─────────────────────────────────────────────────────────────────

const InfoCard = ({
  icon,
  label,
  color = 'primary',
  children
}: {
  icon: string
  label: string
  color?: string
  children: React.ReactNode
}) => (
  <Paper
    elevation={0}
    sx={{
      p: 2,
      border: '1.5px solid',
      borderColor: 'divider',
      borderRadius: '14px',
      height: '100%',
      transition: 'border-color 0.2s',
      '&:hover': { borderColor: `${color}.light` }
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: '8px',
          background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 13, color: 'white' }} />
      </Box>
      <Typography
        variant='caption'
        color='text.disabled'
        sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}
      >
        {label}
      </Typography>
    </Box>
    {children}
  </Paper>
)

// ─── SectionHeader ────────────────────────────────────────────────────────────

const SectionHeader = ({ icon, color, title }: { icon: string; color: string; title: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      mb: 2,
      pb: 1.5,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '10px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 3px 8px rgba(var(--mui-palette-${color}-mainChannel) / 0.3)`
      }}
    >
      <i className={icon} style={{ fontSize: 15, color: 'white' }} />
    </Box>
    <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ letterSpacing: 0.3 }}>
      {title}
    </Typography>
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
      // keep dialog open on error
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      {/* ── Main details dialog ── */}
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '14px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }
        }}
      >
        {/* ── Gradient Header ── */}
        <Box
          sx={{
            position: 'relative',
            px: 3,
            py: 2.5,
            background:
              'linear-gradient(135deg, var(--mui-palette-primary-dark) 0%, var(--mui-palette-primary-main) 100%)',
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
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              insetInlineEnd: 60,
              top: -20,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)',
              pointerEvents: 'none'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                bgcolor: 'rgba(255,255,255,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              <i className='ri-survey-line' style={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant='h6' fontWeight={700} color='white' sx={{ lineHeight: 1.3 }}>
                {a?.conductAssessment ?? 'Assessment Details'}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                <i className='ri-calendar-event-line' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
                <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                  {new Date(assessment.assessmentDate).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Typography>
                {assessment.assessorName && (
                  <>
                    <Box sx={{ width: 4, height: 4, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.4)', mx: 0.5 }} />
                    <i className='ri-user-star-line' style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }} />
                    <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.85)' }}>
                      {assessment.assessorName}
                    </Typography>
                  </>
                )}
              </Box>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            size='small'
            sx={{
              color: 'rgba(255,255,255,0.75)',
              borderRadius: '10px',
              flexShrink: 0,
              transition: 'all 0.2s',
              '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)', transform: 'rotate(90deg)' }
            }}
          >
            <i className='ri-close-line' style={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        {/* ── Content ── */}
        <DialogContent sx={{ p: 3, overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <Grid container spacing={2.5}>
            {/* ── Risk Score Cards ── */}
            <Grid size={{ xs: 12 }}>
              <SectionHeader icon='ri-bar-chart-2-line' color='primary' title={f?.inherentRisk ?? 'Risk Scores'} />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <RiskScoreCard
                    title={f?.inherentRisk ?? 'Inherent Risk'}
                    icon='ri-alert-line'
                    likelihood={assessment.inherentLikelihood}
                    severity={assessment.inherentSeverity}
                    accentColor='error'
                    likelihoodLabel={f?.inherentLikelihood ?? 'Likelihood'}
                    severityLabel={f?.inherentSeverity ?? 'Severity'}
                    riskLevelLabels={t?.enums?.riskLevel}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <RiskScoreCard
                    title={f?.residualRisk ?? 'Residual Risk'}
                    icon='ri-shield-check-line'
                    likelihood={assessment.residualLikelihood}
                    severity={assessment.residualSeverity}
                    accentColor='success'
                    likelihoodLabel={f?.residualLikelihood ?? 'Likelihood'}
                    severityLabel={f?.residualSeverity ?? 'Severity'}
                    riskLevelLabels={t?.enums?.riskLevel}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* ── Decision ── */}
            <Grid size={{ xs: 12 }}>
              <SectionHeader icon='ri-checkbox-circle-line' color={decisionColor} title={f?.decision ?? 'Decision'} />
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: '1.5px solid',
                  borderColor: `${decisionColor}.light`,
                  borderRadius: '14px',
                  bgcolor: `${decisionColor}.lighter`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '14px',
                    background: `linear-gradient(135deg, var(--mui-palette-${decisionColor}-light), var(--mui-palette-${decisionColor}-dark))`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: `0 4px 12px rgba(var(--mui-palette-${decisionColor}-mainChannel) / 0.35)`
                  }}
                >
                  <i className={decisionIcon} style={{ fontSize: 20, color: 'white' }} />
                </Box>
                <Box>
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, display: 'block' }}
                  >
                    {f?.decision ?? 'Decision'}
                  </Typography>
                  <Chip label={decisionLabel} color={decisionColor} variant='tonal' sx={{ fontWeight: 700, mt: 0.5 }} />
                </Box>
              </Paper>
            </Grid>

            {/* ── Controls & Notes ── */}
            {(assessment.existingControls ||
              assessment.existingControlsAr ||
              assessment.notes ||
              assessment.notesAr) && (
              <Grid size={{ xs: 12 }}>
                <SectionHeader
                  icon='ri-shield-flash-line'
                  color='info'
                  title={f?.existingControls ?? 'Controls & Notes'}
                />
                <Grid container spacing={2}>
                  {assessment.existingControls && (
                    <Grid size={{ xs: 12, md: assessment.existingControlsAr ? 6 : 12 }}>
                      <InfoCard
                        icon='ri-shield-flash-line'
                        label={f?.existingControlsEn ?? 'Existing Controls (EN)'}
                        color='info'
                      >
                        <Typography variant='body2' sx={{ lineHeight: 1.8 }}>
                          {assessment.existingControls}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                  {assessment.existingControlsAr && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <InfoCard
                        icon='ri-shield-flash-line'
                        label={f?.existingControlsAr ?? 'Existing Controls (AR)'}
                        color='info'
                      >
                        <Typography variant='body2' dir='rtl' sx={{ lineHeight: 1.8 }}>
                          {assessment.existingControlsAr}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                  {assessment.notes && (
                    <Grid size={{ xs: 12, md: assessment.notesAr ? 6 : 12 }}>
                      <InfoCard icon='ri-sticky-note-line' label={f?.notesEn ?? 'Notes (EN)'} color='warning'>
                        <Typography variant='body2' sx={{ lineHeight: 1.8 }}>
                          {assessment.notes}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                  {assessment.notesAr && (
                    <Grid size={{ xs: 12, md: 6 }}>
                      <InfoCard icon='ri-sticky-note-line' label={f?.notesAr ?? 'Notes (AR)'} color='warning'>
                        <Typography variant='body2' dir='rtl' sx={{ lineHeight: 1.8 }}>
                          {assessment.notesAr}
                        </Typography>
                      </InfoCard>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            )}

            {/* ── Meta ── */}
            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 0.5 }} />
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i
                      className='ri-calendar-line'
                      style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }}
                    />
                    <Typography variant='caption' color='text.disabled'>
                      {a?.columns?.assessmentDate ?? 'Date'}:{' '}
                      <Typography component='span' variant='caption' color='text.secondary' fontWeight={600}>
                        {new Date(assessment.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </Typography>
                    </Typography>
                  </Box>
                </Grid>
                {assessment.assessorName && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <i
                        className='ri-user-star-line'
                        style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }}
                      />
                      <Typography variant='caption' color='text.disabled'>
                        {f?.assessor ?? 'Assessor'}:{' '}
                        <Typography component='span' variant='caption' color='text.secondary' fontWeight={600}>
                          {assessment.assessorName}
                        </Typography>
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>

        {/* ── Footer ── */}
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: '1.5px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover',
            flexShrink: 0,
            gap: 1
          }}
        >
          <Button
            variant='outlined'
            color='error'
            startIcon={<i className='ri-delete-bin-line' />}
            onClick={() => setConfirmOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.delete}
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button
            variant='outlined'
            color='warning'
            startIcon={<i className='ri-edit-line' />}
            onClick={onEdit}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.edit}
          </Button>
          <Button
            onClick={onClose}
            variant='outlined'
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {t?.common?.close}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete confirmation dialog ── */}
      <Dialog
        open={confirmOpen}
        onClose={() => !deleting && setConfirmOpen(false)}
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
              size='small'
              onClick={() => setConfirmOpen(false)}
              disabled={deleting}
              sx={{ textTransform: 'none', borderRadius: '6px', minWidth: 100 }}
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
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', minWidth: 100 }}
            >
              {deleting ? (t?.common?.deleting ?? 'Deleting…') : t?.common?.delete}
            </Button>
          </Box>
        </Box>
      </Dialog>
    </>
  )
}

export default AssessmentDetailsDialog
