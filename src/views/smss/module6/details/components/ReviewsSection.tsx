'use client'

import { useState, useEffect } from 'react'

import {
  Box,
  Typography,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
  Tooltip,
  CircularProgress,
  useTheme,
  alpha
} from '@mui/material'

import { useSession } from 'next-auth/react'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getReviews } from '@/services/riskReviewService'
import type { RiskReviewResponse } from '@/services/riskReviewService'
import { getRiskLifecycleStatus, isRiskClosed } from '@/utils/riskLifecycle'
import { useRiskDetail } from '../RiskDetailContext'
import ReviewForm from '@/views/smss/module6/reviews/ReviewForm'
import CloseReviewDialog from '@/views/smss/module6/reviews/CloseReviewDialog'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { deleteReviewAction, reopenRiskAction } from '@/server/actions/reviewActions'

// ─── Effectiveness config ─────────────────────────────────────────────────────
const effConfig = (
  val: number,
  isDark: boolean,
  t: ReturnType<typeof import('@/hooks/useRiskTranslations').useRiskTranslations>
) => {
  const labels = [
    t?.enums?.effectiveness?.['0'] ?? 'Effective',
    t?.enums?.effectiveness?.['1'] ?? 'Partially Effective',
    t?.enums?.effectiveness?.['2'] ?? 'Not Effective'
  ]

  const list = [
    {
      accent: isDark ? '#4ade80' : '#16a34a',
      bg: isDark ? 'rgba(74,222,128,0.12)' : 'rgba(22,163,74,0.08)',
      label: labels[0],
      icon: 'ri-checkbox-circle-fill'
    },
    {
      accent: isDark ? '#fbbf24' : '#d97706',
      bg: isDark ? 'rgba(251,191,36,0.12)' : 'rgba(217,119,6,0.08)',
      label: labels[1],
      icon: 'ri-error-warning-fill'
    },
    {
      accent: isDark ? '#f87171' : '#dc2626',
      bg: isDark ? 'rgba(248,113,113,0.12)' : 'rgba(220,38,38,0.08)',
      label: labels[2],
      icon: 'ri-close-circle-fill'
    }
  ]

  
return list[val] ?? list[2]
}

// ─── Timeline node ────────────────────────────────────────────────────────────
const TimelineNode = ({ accent, icon, isClosed }: { accent: string; icon: string; isClosed: boolean }) => {
  const theme = useTheme()

  
return (
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: isClosed ? alpha(theme.palette.text.disabled, 0.15) : alpha(accent, 0.18),
        border: `2px solid ${isClosed ? alpha(theme.palette.text.disabled, 0.3) : alpha(accent, 0.5)}`,
        zIndex: 1,
        position: 'relative',
        background: isClosed
          ? undefined
          : `radial-gradient(circle at 35% 35%, ${alpha(accent, 0.25)}, ${alpha(accent, 0.08)})`
      }}
    >
      <i
        className={isClosed ? 'ri-lock-2-fill' : icon}
        style={{ fontSize: 16, color: isClosed ? theme.palette.text.disabled : accent }}
      />
    </Box>
  )
}

// ─── Single review entry ──────────────────────────────────────────────────────
const ReviewEntry = ({
  review,
  index,
  total,
  isClosed,
  isAr,
  onDelete,
  t
}: {
  review: RiskReviewResponse
  index: number
  total: number
  isClosed: boolean
  isAr: boolean
  onDelete: (r: RiskReviewResponse) => void
  t: ReturnType<typeof useRiskTranslations>
}) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const eff = effConfig(review.effectivenessResult, isDark, t)
  const isLast = index === total - 1
  const reviewDate = new Date(review.reviewDate)
  const nextDate = review.nextReviewDate ? new Date(review.nextReviewDate) : null
  const isOverdue = nextDate && nextDate < new Date() && !isClosed

  return (
    <Box sx={{ display: 'flex', gap: 0, position: 'relative' }}>
      {/* ── Left: node + line ── */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 2, flexShrink: 0 }}>
        <TimelineNode accent={eff.accent} icon={eff.icon} isClosed={isClosed} />
        {!isLast && (
          <Box
            sx={{
              width: '2px',
              flex: 1,
              minHeight: 32,
              mt: '2px',
              background: `linear-gradient(to bottom, ${alpha(eff.accent, 0.35)} 0%, ${alpha(eff.accent, 0.06)} 100%)`
            }}
          />
        )}
      </Box>

      {/* ── Right: content ── */}
      <Box sx={{ flex: 1, pb: isLast ? 0 : 4, minWidth: 0 }}>
        {/* Top row: date pill + review id + badges + delete */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5, mt: 0.5 }}>
          {/* Date pill */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.25,
              py: 0.35,
              borderRadius: 5,
              bgcolor: alpha(eff.accent, 0.12)
            }}
          >
            <i className='ri-calendar-line' style={{ fontSize: 12, color: eff.accent }} />
            <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: eff.accent, lineHeight: 1 }}>
              {reviewDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
            </Typography>
          </Box>

          {/* Review number */}
          <Typography variant='caption' sx={{ color: 'text.disabled', fontSize: '0.7rem' }}>
            {review.reviewNumber}
          </Typography>

          {/* Spacer */}
          <Box sx={{ flex: 1 }} />

          {/* Effectiveness chip */}
          <Chip
            icon={<i className={eff.icon} style={{ fontSize: 11, color: eff.accent, marginLeft: 5 }} />}
            label={eff.label}
            size='small'
            sx={{
              height: 22,
              fontSize: '0.68rem',
              fontWeight: 700,
              bgcolor: alpha(eff.accent, 0.1),
              color: eff.accent,
              border: `1px solid ${alpha(eff.accent, 0.25)}`,
              borderRadius: '6px',
              '& .MuiChip-icon': { marginLeft: '4px' }
            }}
          />

          {/* Update required */}
          {review.requiresUpdate && (
            <Chip
              label={t?.review?.updateRequired}
              size='small'
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: alpha(isDark ? '#fbbf24' : '#d97706', 0.1),
                color: isDark ? '#fbbf24' : '#d97706',
                border: `1px solid ${alpha(isDark ? '#fbbf24' : '#d97706', 0.25)}`,
                borderRadius: '6px'
              }}
            />
          )}

          {/* Action */}
          {isClosed ? (
            <Tooltip title={t?.review?.lockedTooltip}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, opacity: 0.45 }}>
                <i className='ri-lock-line' style={{ fontSize: 13, color: theme.palette.text.disabled }} />
              </Box>
            </Tooltip>
          ) : (
            <PermissionGate permission={PERMISSIONS.RISK_REVIEWS.DELETE}>
              <Tooltip title={t?.review?.deleteTooltip}>
                <IconButton
                  size='small'
                  onClick={() => onDelete(review)}
                  sx={{
                    p: 0.5,
                    color: 'text.disabled',
                    borderRadius: '6px',
                    '&:hover': { color: 'error.main', bgcolor: alpha(theme.palette.error.main, 0.08) }
                  }}
                >
                  <i className='ri-delete-bin-line' style={{ fontSize: 13 }} />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          )}
        </Box>

        {/* Reviewer row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              flexShrink: 0,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography sx={{ color: '#fff', fontSize: '0.55rem', fontWeight: 700, lineHeight: 1 }}>
              {review.reviewedByName?.charAt(0)?.toUpperCase() ?? '?'}
            </Typography>
          </Box>
          <Typography variant='body2' fontWeight={600} sx={{ fontSize: '0.82rem' }}>
            {review.reviewedByName ?? '—'}
          </Typography>
          <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.7rem' }}>
            · {reviewDate.toLocaleDateString(undefined, { weekday: 'long' })}
          </Typography>
        </Box>

        {/* Next review row */}
        {nextDate && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.5 }}>
            <i
              className={isOverdue ? 'ri-alarm-warning-line' : 'ri-calendar-check-line'}
              style={{ fontSize: 13, color: isOverdue ? theme.palette.error.main : theme.palette.success.main }}
            />
            <Typography
              variant='caption'
              sx={{ fontSize: '0.75rem', color: isOverdue ? 'error.main' : 'text.secondary' }}
            >
              {t?.review?.nextReview}&nbsp;
              <strong>
                {nextDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
              </strong>
              {isOverdue && <span style={{ marginLeft: 4, fontWeight: 700 }}>· {t?.common?.overdue}</span>}
            </Typography>
          </Box>
        )}

        {/* Notes + Actions */}
        {(review.effectivenessNotes || review.newActions) && (
          <Box
            sx={{
              mt: 1,
              pl: 1.5,
              borderLeft: `2px solid ${alpha(eff.accent, 0.2)}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 1
            }}
          >
            {review.effectivenessNotes && (
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: 'text.disabled',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.62rem'
                  }}
                >
                  {t?.review?.fields?.notes}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ color: 'text.secondary', lineHeight: 1.65, fontSize: '0.82rem', mt: 0.25 }}
                >
                  {review.effectivenessNotes}
                </Typography>
              </Box>
            )}
            {review.newActions && (
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: 'text.disabled',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.62rem'
                  }}
                >
                  {t?.review?.fields?.newActions}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ color: 'text.secondary', lineHeight: 1.65, fontSize: '0.82rem', mt: 0.25 }}
                >
                  {review.newActions}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  )
}

const ReviewsSection = () => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const { risk, refreshRisk } = useRiskDetail()
  const isClosed = isRiskClosed(risk)
  const { data: session } = useSession()
  const closedByName = session?.user?.fullName || session?.user?.name || risk.riskOwnerName
  const t = useRiskTranslations()
  const r = t?.review
  const locale = useLocale()
  const isAr = locale === 'ar'

  const [reviews, setReviews] = useState<RiskReviewResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [closeRiskOpen, setCloseRiskOpen] = useState(false)
  const [reopenOpen, setReopenOpen] = useState(false)
  const [reopening, setReopening] = useState(false)

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fetchReviews = async () => {
    try {
      const data = await getReviews(risk.id)

      setReviews((data || []).sort((a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()))
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [risk.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (review: RiskReviewResponse) => {
    if (!window.confirm(t?.common?.confirmDeleteMessage)) return

    try {
      const result = await deleteReviewAction(review.id, risk.id)

      if (!result.success) throw new Error(result.error)
      setSnackbar({ open: true, message: r?.snackbar?.deleted ?? '...', severity: 'success' })
      await fetchReviews()
      refreshRisk()
    } catch {
      setSnackbar({ open: true, message: r?.snackbar?.deleteFailed ?? '...', severity: 'error' })
    }
  }

  const handleFormSuccess = async () => {
    setShowForm(false)
    setSnackbar({ open: true, message: r?.snackbar?.created ?? '...', severity: 'success' })
    await fetchReviews()
    refreshRisk()
  }

  const handleCloseRiskSuccess = async () => {
    setCloseRiskOpen(false)
    setSnackbar({ open: true, message: r?.snackbar?.closedSuccess ?? '...', severity: 'success' })
    await fetchReviews()
    refreshRisk()
  }

  const handleReopen = async () => {
    setReopening(true)

    try {
      const result = await reopenRiskAction(risk)

      if (!result.success) throw new Error(result.error)
      setReopenOpen(false)
      setSnackbar({ open: true, message: r?.reopen?.success ?? '...', severity: 'success' })
      await fetchReviews()
      refreshRisk()
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || (r?.reopen?.failed ?? '...'),
        severity: 'error'
      })
    } finally {
      setReopening(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200, gap: 2 }}>
        <CircularProgress size={20} />
        <Typography color='text.secondary'>{t?.common?.loading}</Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* ── Closed banner ── */}
      {isClosed && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            px: 2.5,
            py: 1.5,
            mb: 3,
            borderRadius: 2,
            flexWrap: 'wrap',
            bgcolor: alpha(theme.palette.error.main, isDark ? 0.12 : 0.06),
            border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`
          }}
        >
          <i className='ri-lock-2-fill' style={{ fontSize: 18, color: theme.palette.error.main, flexShrink: 0 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='body2' fontWeight={700} color='error.main'>
              {r?.closed?.banner}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {risk.closedAt
                ? r?.closed?.bannerHint?.replace(
                    '{date}',
                    new Date(risk.closedAt).toLocaleDateString(undefined, {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })
                  )
                : r?.closed?.bannerHintNoDate}
            </Typography>
          </Box>
          <PermissionGate permission={PERMISSIONS.RISKS.EDIT}>
            <Button
              variant='outlined'
              size='small'
              startIcon={<i className='ri-lock-unlock-line' style={{ fontSize: 13 }} />}
              onClick={() => setReopenOpen(true)}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.78rem',
                borderRadius: 1.5,
                px: 2,
                borderColor: alpha(theme.palette.success.main, 0.5),
                color: 'success.main',
                '&:hover': { borderColor: 'success.main', bgcolor: alpha(theme.palette.success.main, 0.08) }
              }}
            >
              {r?.reopenRisk}
            </Button>
          </PermissionGate>
        </Box>
      )}

      {/* ── Closure signature ── */}
      {isClosed && risk.safetyManagerSignature && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2.5,
            px: 2.5,
            py: 2,
            mb: 3,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.background.paper, isDark ? 0.5 : 1),
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`
          }}
        >
          {/* Icon */}
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              mt: 0.25
            }}
          >
            <i className='ri-pen-nib-line' style={{ fontSize: 17, color: theme.palette.primary.main }} />
          </Box>

          {/* Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant='caption'
              sx={{
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                fontSize: '0.65rem',
                color: 'text.disabled',
                display: 'block',
                mb: 1
              }}
            >
              {r?.closed?.closureSignature}
            </Typography>
            <Box
              sx={{
                display: 'inline-block',
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: '#fff',
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                lineHeight: 0
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={risk.safetyManagerSignature}
                alt='Closure signature'
                style={{ maxHeight: 72, maxWidth: 220, display: 'block', objectFit: 'contain' }}
              />
            </Box>
            {risk.closedAt && (
              <Typography
                variant='caption'
                color='text.disabled'
                sx={{ display: 'block', mt: 0.75, fontSize: '0.7rem' }}
              >
                {r?.closed?.signedBy?.replace('{name}', closedByName ?? '')}
                {' · '}
                {new Date(risk.closedAt!).toLocaleDateString(undefined, {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                })}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* ── Header ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 3,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider',
          flexWrap: 'wrap'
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
          <i className='ri-search-eye-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {r?.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {reviews.length !== 1
              ? r?.reviewCountPlural?.replace('{count}', String(reviews.length))
              : r?.reviewCount?.replace('{count}', String(reviews.length))}
          </Typography>
        </Box>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1, alignItems: 'center' }}>
          <Chip
            label={
              reviews.length !== 1
                ? r?.reviewCountPlural?.replace('{count}', String(reviews.length))
                : r?.reviewCount?.replace('{count}', String(reviews.length))
            }
            size='small'
            color='primary'
            variant='outlined'
            sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600, borderRadius: '6px' }}
          />
          {isClosed && (
            <Chip
              icon={<i className='ri-lock-line' style={{ fontSize: 11, marginLeft: 5 }} />}
              label={r?.closed?.chip}
              size='small'
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 700,
                bgcolor: alpha(theme.palette.error.main, 0.1),
                color: 'error.main',
                border: `1px solid ${alpha(theme.palette.error.main, 0.25)}`,
                borderRadius: '6px'
              }}
            />
          )}
        </Box>
      </Box>

      {/* Action buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <PermissionGate permission={PERMISSIONS.RISK_REVIEWS.CREATE}>
          <Button
            variant='contained'
            size='small'
            startIcon={<i className='ri-add-line' style={{ fontSize: 14 }} />}
            onClick={() => setShowForm(true)}
            sx={{ textTransform: 'none', fontWeight: 600, px: 2, borderRadius: '6px', fontSize: '0.8rem' }}
          >
            {r?.addReview}
          </Button>
        </PermissionGate>
        {!isClosed && (
          <PermissionGate permission={PERMISSIONS.RISKS.CLOSE}>
            <Button
              variant='outlined'
              size='small'
              color='error'
              startIcon={<i className='ri-lock-line' style={{ fontSize: 14 }} />}
              onClick={() => setCloseRiskOpen(true)}
              sx={{ textTransform: 'none', fontWeight: 600, px: 2, borderRadius: '6px', fontSize: '0.8rem' }}
            >
              {r?.closeRisk}
            </Button>
          </PermissionGate>
        )}
        <Tooltip title={t?.common?.refresh}>
          <IconButton size='small' sx={{ color: 'text.secondary', borderRadius: '6px' }} onClick={fetchReviews}>
            <i className='ri-refresh-line' style={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── Timeline ── */}
      {reviews.length > 0 ? (
        <Box sx={{ pl: 0.5 }}>
          {reviews.map((rev, i) => (
            <ReviewEntry
              key={rev.id ?? i}
              review={rev}
              index={i}
              total={reviews.length}
              isClosed={isClosed}
              isAr={isAr}
              onDelete={handleDelete}
              t={t}
            />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            borderRadius: '14px',
            border: `2px dashed ${theme.palette.divider}`,
            bgcolor: alpha(theme.palette.action.hover, 0.4)
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              mx: 'auto',
              mb: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-search-eye-line' style={{ fontSize: 26, color: theme.palette.primary.main }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 0.75 }}>
            {r?.empty?.title}
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            {r?.empty?.message}
          </Typography>
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setShowForm(true)}
            sx={{ textTransform: 'none', borderRadius: '6px' }}
          >
            {r?.addFirstReview}
          </Button>
        </Box>
      )}

      {/* ── Dialogs ── */}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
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
              <i className='ri-search-eye-line' style={{ fontSize: 20, color: '#fff' }} />
            </Box>
            <Typography variant='h6' fontWeight={700} color='white'>
              {r?.dialogTitle ?? 'Add Review'}
            </Typography>
          </Box>
          <IconButton
            onClick={() => setShowForm(false)}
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
          <ReviewForm riskId={risk.id} onSuccess={handleFormSuccess} onCancel={() => setShowForm(false)} />
        </DialogContent>
      </Dialog>

      <CloseReviewDialog
        open={closeRiskOpen}
        riskId={risk.id}
        onClose={() => setCloseRiskOpen(false)}
        onSuccess={handleCloseRiskSuccess}
      />

      <Dialog open={reopenOpen} onClose={() => !reopening && setReopenOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              bgcolor: alpha(theme.palette.success.main, 0.12),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-lock-unlock-line' style={{ fontSize: 17, color: theme.palette.success.main }} />
          </Box>
          {r?.reopen?.title}
        </DialogTitle>
        <DialogContent>
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.7 }}>
            {r?.reopen?.message?.replace('{riskNumber}', risk.riskNumber)}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            variant='outlined'
            size='small'
            onClick={() => setReopenOpen(false)}
            disabled={reopening}
            sx={{ textTransform: 'none', borderRadius: '6px' }}
          >
            {t?.common?.cancel}
          </Button>
          <Button
            variant='contained'
            size='small'
            color='success'
            onClick={handleReopen}
            disabled={reopening}
            startIcon={
              reopening ? (
                <CircularProgress size={13} color='inherit' />
              ) : (
                <i className='ri-lock-unlock-line' style={{ fontSize: 13 }} />
              )
            }
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {reopening ? r?.reopen?.confirming : r?.reopen?.confirm}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ReviewsSection
