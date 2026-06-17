'use client'

import { useState, useCallback } from 'react'

import { useParams, useRouter, useSearchParams } from 'next/navigation'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Tab,
  CircularProgress,
  Button,
  IconButton,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormHelperText,
  Alert,
  Chip,
  Snackbar
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { useTheme, alpha } from '@mui/material/styles'
import {
  ArrowLeft,
  ArrowRight,
  Leaf,
  Lock,
  Activity,
  CheckCircle2,
  ShieldCheck,
  XCircle,
  UserCheck
} from 'lucide-react'

import { CaseDetailProvider } from './EnvironmentalCaseDetailContext'
import CaseOverviewContent from './CaseOverviewContent'
import RequirementWorkflow from '../components/RequirementWorkflow'
import CaseStatusBadge from '../components/CaseStatusBadge'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

import { closeCaseAction } from '@/server/actions/environmentalActions'
import { getCaseById } from '@/services/operations-safety-services/environmental'
import type { CaseDetailType } from '@/services/operations-safety-services/environmental'
import { useToast } from '../../useToast'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

// ─── Timeline ─────────────────────────────────────────────────────────────────

const CaseTimeline = ({
  caseData,
  isAr,
  t
}: {
  caseData: CaseDetailType
  isAr: boolean
  t: ReturnType<typeof useEnvironmentalTranslations>
}) => {
  const theme = useTheme()
  const tl = t.detail.timeline

  // ── Build event list ───────────────────────────────────────────────────────
  type TimelineEvent = {
    key: string
    icon: React.ElementType
    color: 'success' | 'info' | 'warning' | 'error' | 'primary'
    title: string
    subtitle?: string
    timestamp: string
    description: string
    signature?: string | null
  }

  const events: TimelineEvent[] = []

  // 1. Case created
  events.push({
    key: 'created',
    icon: Leaf,
    color: 'success',
    title: tl.caseCreated,
    timestamp: caseData.createdAt,
    description: tl.caseCreatedDesc
      .replace('{number}', caseData.caseNumber)
      .replace('{name}', caseData.createdByName ?? '—')
  })

  // 2. Per-requirement lifecycle events (sorted by timestamp)
  const reqEvents: TimelineEvent[] = []

  for (const req of caseData.requirements ?? []) {
    const reqLabel = isAr ? req.requirementAr || req.requirement : req.requirement

    // Assigned event — infer from assignedToUserId/Dept being set
    if (req.assignedToUserId || req.assignedToDepartmentId) {
      const assignee = isAr
        ? req.assignedToUserName || req.assignedToDepartmentName
        : req.assignedToUserName || req.assignedToDepartmentName

      reqEvents.push({
        key: `req-assigned-${req.id}`,
        icon: UserCheck,
        color: 'primary',
        title: isAr ? 'تم إسناد المتطلب' : 'Requirement Assigned',
        subtitle: reqLabel,
        timestamp: req.updatedAt ?? req.createdAt,
        description: isAr ? `تم إسناد المتطلب إلى: ${assignee ?? '—'}` : `Assigned to: ${assignee ?? '—'}`
      })
    }

    // Completed event
    if (req.completedAt && req.executorSignature) {
      reqEvents.push({
        key: `req-completed-${req.id}`,
        icon: CheckCircle2,
        color: 'info',
        title: isAr ? 'تم تنفيذ المتطلب' : 'Requirement Completed',
        subtitle: reqLabel,
        timestamp: req.completedAt,
        description: req.notes
          ? isAr
            ? req.notesAr || req.notes
            : req.notes
          : isAr
            ? 'تم التنفيذ بتوقيع المنفذ'
            : 'Completed with executor signature',
        signature: req.executorSignature
      })
    }

    // Rejected event — status=5 confirmed from API
    if (req.status === 5 && req.rejectionReason) {
      reqEvents.push({
        key: `req-rejected-${req.id}`,
        icon: XCircle,
        color: 'error',
        title: isAr ? 'تم رفض المتطلب' : 'Requirement Rejected',
        subtitle: reqLabel,
        timestamp: req.updatedAt ?? req.completedAt ?? req.createdAt,
        description: `${isAr ? 'سبب الرفض: ' : 'Rejection reason: '}${req.rejectionReason}`,
        signature: req.approverSignature ?? undefined
      })
    }

    // Approved event — status=4
    if (req.status === 4 && req.approverSignature) {
      reqEvents.push({
        key: `req-approved-${req.id}`,
        icon: ShieldCheck,
        color: 'success',
        title: isAr ? 'تم اعتماد المتطلب' : 'Requirement Approved',
        subtitle: reqLabel,
        timestamp: req.updatedAt ?? req.completedAt ?? req.createdAt,
        description: isAr ? 'تم الاعتماد بتوقيع المدير' : 'Approved with manager signature',
        signature: req.approverSignature
      })
    }
  }

  // Sort requirement events by timestamp ascending
  reqEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  events.push(...reqEvents)

  // 3. Case closed
  if (caseData.status === 1 && caseData.signedAt) {
    events.push({
      key: 'closed',
      icon: Lock,
      color: 'info',
      title: tl.caseClosed,
      timestamp: caseData.signedAt,
      description: tl.caseClosedDesc.replace('{name}', caseData.createdByName ?? '—'),
      signature: caseData.signature ?? null
    })
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Box sx={{ pb: 2 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <Activity size={22} style={{ color: theme.palette.success.main }} />
          <Typography variant='h6' fontWeight={700} color='success.dark'>
            {tl.title}
          </Typography>
        </Box>
        <Typography variant='body2' color='text.secondary'>
          {tl.subtitle}
        </Typography>
      </Box>

      {events.map((ev, idx) => {
        const Icon = ev.icon
        const accentMain = theme.palette[ev.color].main
        const isLast = idx === events.length - 1

        return (
          <Box key={ev.key} sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
            {/* Connector line */}
            {!isLast && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 27,
                  top: 56,
                  bottom: -32,
                  width: 2,
                  background: `linear-gradient(to bottom, ${accentMain}40, transparent)`,
                  zIndex: 0
                }}
              />
            )}

            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
              {/* Icon node */}
              <Box
                sx={{
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: '14px',
                  background: `linear-gradient(135deg, ${accentMain}18, ${accentMain}06)`,
                  border: `2px solid ${alpha(accentMain, 0.25)}`,
                  boxShadow: `0 4px 12px ${alpha(accentMain, 0.15)}`
                }}
              >
                <Icon size={22} style={{ color: accentMain }} />
              </Box>

              {/* Event card */}
              <Box
                sx={{
                  flex: 1,
                  p: 2.5,
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${accentMain}, ${alpha(accentMain, 0.3)})`
                  }
                }}
              >
                {/* Header row */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.75 }}>
                  <Box>
                    <Typography variant='subtitle2' fontWeight={700} color={`${ev.color}.dark`}>
                      {ev.title}
                    </Typography>
                    {ev.subtitle && (
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                        {ev.subtitle}
                      </Typography>
                    )}
                  </Box>
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ whiteSpace: 'nowrap', ml: 2, flexShrink: 0 }}
                  >
                    {new Date(ev.timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>

                {/* Description */}
                <Typography variant='body2' color='text.secondary'>
                  {ev.description}
                </Typography>

                {/* Signature image */}
                {ev.signature && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                      mt: 2,
                      pt: 2,
                      borderTop: `1px solid ${alpha(accentMain, 0.15)}`
                    }}
                  >
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: alpha(accentMain, 0.1),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className='ri-pen-nib-line' style={{ fontSize: 13, color: accentMain }} />
                    </Box>
                    <Box>
                      <Typography
                        variant='caption'
                        sx={{
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          fontSize: '0.6rem',
                          color: 'text.disabled',
                          display: 'block',
                          mb: 0.5
                        }}
                      >
                        {isAr ? 'التوقيع' : 'Signature'}
                      </Typography>
                      <Box
                        sx={{
                          display: 'inline-block',
                          p: 1,
                          borderRadius: 1.5,
                          bgcolor: '#fff',
                          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                          lineHeight: 0
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ev.signature}
                          alt='signature'
                          style={{ maxHeight: 56, maxWidth: 180, display: 'block', objectFit: 'contain' }}
                        />
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

type Props = {
  initialCase: CaseDetailType
  ssrUsers?: User[]
  ssrDepartments?: Department[]
}

const EnvironmentalCaseDetail = ({ initialCase, ssrUsers = [], ssrDepartments = [] }: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const router = useRouter()
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()
  const t = useEnvironmentalTranslations()

  const [caseData, setCaseData] = useState<CaseDetailType>(initialCase)
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview')

  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [closeSignature, setCloseSignature] = useState<string | null>(null)
  const [closingCase, setClosingCase] = useState(false)
  const [closeError, setCloseError] = useState('')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const refreshCase = useCallback(async () => {
    try {
      const updated = await getCaseById(caseData.id)

      setCaseData(updated)
    } catch {
      // Silent background refresh — no error shown
    }
  }, [caseData.id])

  // All requirements must be status=4 (Approved) for the case to be closeable.
  // Status=5 (Rejected) blocks closure — admin must force-approve or re-assign first.
  const allApproved = caseData.requirements.length > 0 && caseData.requirements.every(r => r.status === 4)

  const handleCloseCase = async () => {
    if (!closeSignature) {
      setCloseError(t.closeCase.signatureRequired)
      
return
    }

    setClosingCase(true)

    try {
      const result = await closeCaseAction(caseData.id, { signature: closeSignature })

      if (!result.success) {
        setCloseError(result.error || t.closeCase.failed)
        
return
      }

      setCloseDialogOpen(false)
      showSnackbar(t.closeCase.success, 'success')
      await refreshCase()
    } catch {
      setCloseError(t.closeCase.unexpectedError)
    } finally {
      setClosingCase(false)
    }
  }

  const approvedCount = caseData.requirements.filter(r => r.status === 4).length
  const totalCount = caseData.requirements.length
  const stats = t.detail.requirementsStats

  return (
    <CaseDetailProvider caseData={caseData} refreshCase={refreshCase}>
      <Grid container spacing={3}>
        {/* Header */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={2} flexWrap='wrap'>
                <Stack direction='row' alignItems='center' spacing={2}>
                  <IconButton
                    onClick={() => router.back()}
                    sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}
                  >
                    {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
                  </IconButton>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: 'success.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Leaf size={24} color='white' />
                  </Box>
                  <Box>
                    <Typography variant='h5' fontWeight={700}>
                      {caseData.caseNumber}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      {/* Data localization — select correct field by locale */}
                      <Typography variant='body2' color='text.secondary'>
                        {isAr ? caseData.caseTypeNameAr : caseData.caseTypeName}
                      </Typography>
                      <CaseStatusBadge status={caseData.status} statusName={caseData.statusName} size='small' />
                    </Box>
                  </Box>
                </Stack>

                {/* status 0 = Open per API — only show close button when open */}
                {caseData.status === 0 && (
                  <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.CLOSE}>
                    <Button
                      variant='contained'
                      color='error'
                      startIcon={<Lock size={16} />}
                      onClick={() => {
                        setCloseSignature(null)
                        setCloseError('')
                        setCloseDialogOpen(true)
                      }}
                      sx={{ borderRadius: '10px', fontWeight: 600 }}
                    >
                      {t.closeCase.button}
                    </Button>
                  </PermissionGate>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Tabs */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <TabContext value={activeTab}>
                <TabList onChange={(_, v) => setActiveTab(v)} variant='scrollable' scrollButtons='auto'>
                  <Tab
                    icon={<i className='ri-file-info-line' />}
                    iconPosition='start'
                    label={t.detail.tabs.overview}
                    value='overview'
                  />
                  <Tab
                    icon={<i className='ri-task-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {t.detail.tabs.requirements}
                        <Chip
                          size='small'
                          label={`${approvedCount}/${totalCount}`}
                          sx={{
                            height: 18,
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            bgcolor:
                              approvedCount === totalCount && totalCount > 0 ? 'success.lighter' : 'action.hover',
                            color: approvedCount === totalCount && totalCount > 0 ? 'success.dark' : 'text.secondary',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                      </Box>
                    }
                    value='requirements'
                  />
                  <Tab
                    icon={<i className='ri-history-line' />}
                    iconPosition='start'
                    label={t.detail.tabs.timeline}
                    value='timeline'
                  />
                </TabList>

                <TabPanel value='overview' sx={{ px: 0 }}>
                  <CaseOverviewContent />
                </TabPanel>

                <TabPanel value='requirements' sx={{ px: 0 }}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Stats bar */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 2,
                        flexWrap: 'wrap',
                        p: 2,
                        bgcolor: 'action.hover',
                        borderRadius: '10px'
                      }}
                    >
                      {[
                        { label: stats.total, value: totalCount, color: 'text.primary' },
                        {
                          label: stats.completed,
                          value: caseData.requirements.filter(r => r.status === 2).length,
                          color: 'primary.main'
                        },
                        { label: stats.approved, value: approvedCount, color: 'success.main' },
                        {
                          label: stats.overdue,
                          value: caseData.requirements.filter(r => r.status === 3).length,
                          color: 'warning.main'
                        },
                        {
                          label: isAr ? 'مرفوض' : 'Rejected',
                          value: caseData.requirements.filter(r => r.status === 5).length,
                          color: 'error.main'
                        }
                      ].map(stat => (
                        <Box key={stat.label} sx={{ textAlign: 'center', minWidth: 60 }}>
                          <Typography variant='h6' fontWeight={800} color={stat.color}>
                            {stat.value}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {stat.label}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    {/* Requirement cards */}
                    {caseData.requirements.length === 0 ? (
                      <Box
                        sx={{
                          textAlign: 'center',
                          py: 6,
                          border: '1px dashed',
                          borderColor: 'divider',
                          borderRadius: '10px'
                        }}
                      >
                        <Typography color='text.secondary'>{t.detail.noRequirements}</Typography>
                      </Box>
                    ) : (
                      caseData.requirements.map(req => (
                        <RequirementWorkflow
                          key={req.id}
                          requirement={req}
                          caseId={caseData.id}
                          ssrUsers={ssrUsers}
                          ssrDepartments={ssrDepartments}
                          onSuccess={refreshCase}
                        />
                      ))
                    )}
                  </Box>
                </TabPanel>

                <TabPanel value='timeline' sx={{ px: 0 }}>
                  <CaseTimeline caseData={caseData} isAr={isAr} t={t} />
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Close case dialog */}
      <Dialog open={closeDialogOpen} onClose={() => !closingCase && setCloseDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.error.main, 0.05) }}>
          {t.closeCase.dialogTitle}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          {!allApproved && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
              <Typography variant='body2' fontWeight={700} sx={{ mb: 0.5 }}>
                {isAr ? 'لا يمكن إغلاق الحالة' : 'Cannot close case'}
              </Typography>
              <Typography variant='body2'>
                {isAr
                  ? `${totalCount - approvedCount} متطلب لم يُعتمد بعد. يجب اعتماد جميع المتطلبات قبل الإغلاق.`
                  : `${totalCount - approvedCount} requirement(s) not yet approved. All requirements must be approved before closing.`}
              </Typography>
            </Alert>
          )}
          {allApproved && (
            <>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
                {t.closeCase.signaturePrompt}
              </Typography>
              <SignaturePadField
                value={closeSignature ?? undefined}
                onChange={val => {
                  setCloseSignature(val)
                  setCloseError('')
                }}
              />
              {closeError && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                  {closeError}
                </FormHelperText>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setCloseDialogOpen(false)} disabled={closingCase} color='inherit'>
            {t.closeCase.cancel}
          </Button>
          <Button
            onClick={handleCloseCase}
            variant='contained'
            color='error'
            disabled={closingCase || !allApproved}
            startIcon={closingCase ? <CircularProgress size={16} color='inherit' /> : <Lock size={16} />}
          >
            {closingCase ? t.closeCase.closing : t.closeCase.button}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {ToastElement}
    </CaseDetailProvider>
  )
}

export default EnvironmentalCaseDetail
