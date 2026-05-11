'use client'

/**
 * EnvironmentalCaseDetail — Client detail shell.
 *
 * SSR CONTRACT:
 *   - initialCase comes from SSR (Server Component) — full CaseDetailType
 *   - Silent refresh after mutations via getCaseById (client-side, detail only)
 *   - List data is NEVER re-fetched here
 *
 * TABS:
 *   1. Overview  — CaseOverviewContent
 *   2. Requirements — RequirementWorkflow per requirement
 *   3. Timeline  — activity log
 *
 * MUTATIONS (all via server actions):
 *   - closeCaseAction
 *   - requirement actions delegated to RequirementWorkflow
 */

import { useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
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
import { ArrowLeft, ArrowRight, Leaf, Lock, CheckCircle, Clock, Activity } from 'lucide-react'

import { CaseDetailProvider } from './EnvironmentalCaseDetailContext'
import CaseOverviewContent from './CaseOverviewContent'
import RequirementWorkflow from '../components/RequirementWorkflow'
import CaseStatusBadge from '../components/CaseStatusBadge'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

import { closeCaseAction } from '@/server/actions/environmentalActions'
import { getCaseById } from '@/services/operations-safety-services/environmental'
import type { CaseDetailType } from '@/services/operations-safety-services/environmental'
import { useToast } from '../../useToast'

// ─── Timeline (inline — no separate file needed for this scope) ───────────────

const CaseTimeline = ({ caseData, isAr }: { caseData: CaseDetailType; isAr: boolean }) => {
  const theme = useTheme()
  const events = [
    {
      key: 'created',
      icon: Leaf,
      color: 'success' as const,
      title: isAr ? 'إنشاء الحالة' : 'Case Created',
      timestamp: caseData.createdAt,
      description: isAr
        ? `تم إنشاء الحالة ${caseData.caseNumber} بواسطة ${caseData.safetySpecialistName}`
        : `Case ${caseData.caseNumber} created by ${caseData.safetySpecialistName}`
    },
    ...(caseData.status === 2 && caseData.closedAt
      ? [
          {
            key: 'closed',
            icon: Lock,
            color: 'info' as const,
            title: isAr ? 'إغلاق الحالة' : 'Case Closed',
            timestamp: caseData.closedAt,
            description: isAr
              ? `تم إغلاق الحالة بواسطة ${caseData.closedByNameAr || caseData.closedByName || '—'}`
              : `Case closed by ${caseData.closedByName || '—'}`
          }
        ]
      : [])
  ]

  return (
    <Box sx={{ pb: 2 }}>
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, mb: 1 }}>
          <Activity size={22} style={{ color: theme.palette.success.main }} />
          <Typography variant='h6' fontWeight={700} color='success.dark'>
            {isAr ? 'سجل النشاط' : 'Activity Timeline'}
          </Typography>
        </Box>
        <Typography variant='body2' color='text.secondary'>
          {isAr ? 'تتبع جميع الإجراءات المنفذة على هذه الحالة' : 'Track all actions performed on this case'}
        </Typography>
      </Box>

      {events.map((ev, idx) => {
        const Icon = ev.icon
        const accentMain = theme.palette[ev.color].main
        const isLast = idx === events.length - 1
        return (
          <Box key={ev.key} sx={{ position: 'relative', mb: isLast ? 0 : 4 }}>
            {!isLast && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 28,
                  top: 56,
                  bottom: -32,
                  width: 2,
                  background: `linear-gradient(to bottom, ${accentMain}30, transparent)`,
                  zIndex: 0
                }}
              />
            )}
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
              <Box
                sx={{
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: '14px',
                  background: `linear-gradient(135deg, ${accentMain}15, ${accentMain}05)`,
                  border: `2px solid ${alpha(accentMain, 0.2)}`,
                  boxShadow: `0 4px 12px ${alpha(accentMain, 0.15)}`
                }}
              >
                <Icon size={22} style={{ color: accentMain }} />
              </Box>
              <Box
                sx={{
                  flex: 1,
                  p: 3,
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${accentMain}, ${alpha(accentMain, 0.4)})`
                  },
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Typography variant='subtitle1' fontWeight={700} color={`${ev.color}.dark`}>
                    {ev.title}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {new Date(ev.timestamp).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary'>
                  {ev.description}
                </Typography>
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
}

const EnvironmentalCaseDetail = ({ initialCase }: Props) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const router = useRouter()
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()

  const [caseData, setCaseData] = useState<CaseDetailType>(initialCase)
  const [activeTab, setActiveTab] = useState('overview')

  // Close case dialog state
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

  // Silent refresh after requirement mutations
  const refreshCase = useCallback(async () => {
    try {
      const updated = await getCaseById(caseData.id)
      setCaseData(updated)
    } catch {
      // Silent — don't show error for background refresh
    }
  }, [caseData.id])

  const allApproved =
    caseData.requirements.length > 0 && caseData.requirements.every(r => r.status === 4 || r.approverSignature)

  const handleCloseCase = async () => {
    if (!closeSignature) {
      setCloseError(isAr ? 'التوقيع مطلوب' : 'Signature is required')
      return
    }
    setClosingCase(true)
    try {
      const result = await closeCaseAction(caseData.id, { signature: closeSignature })
      if (!result.success) {
        setCloseError(result.error || (isAr ? 'فشل إغلاق الحالة' : 'Failed to close case'))
        return
      }
      setCloseDialogOpen(false)
      showSnackbar(isAr ? 'تم إغلاق الحالة بنجاح' : 'Case closed successfully', 'success')
      await refreshCase()
    } catch {
      setCloseError(isAr ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred')
    } finally {
      setClosingCase(false)
    }
  }

  const approvedCount = caseData.requirements.filter(r => r.approverSignature || r.status === 4).length
  const totalCount = caseData.requirements.length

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
                    sx={{
                      bgcolor: 'action.hover',
                      '&:hover': { bgcolor: 'action.selected' }
                    }}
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
                      <Typography variant='body2' color='text.secondary'>
                        {isAr ? caseData.caseTypeNameAr : caseData.caseTypeName}
                      </Typography>
                      <CaseStatusBadge
                        status={caseData.status}
                        statusName={caseData.statusName}
                        statusNameAr={caseData.statusNameAr}
                        size='small'
                      />
                    </Box>
                  </Box>
                </Stack>

                {/* Close case button — always visible, backend enforces rule */}
                {caseData.status === 1 && (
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
                    {isAr ? 'إغلاق الحالة' : 'Close Case'}
                  </Button>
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
                    label={isAr ? 'نظرة عامة' : 'Overview'}
                    value='overview'
                  />
                  <Tab
                    icon={<i className='ri-task-line' />}
                    iconPosition='start'
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {isAr ? 'المتطلبات' : 'Requirements'}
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
                    label={isAr ? 'السجل' : 'Timeline'}
                    value='timeline'
                  />
                </TabList>

                {/* Overview tab */}
                <TabPanel value='overview' sx={{ px: 0 }}>
                  <CaseOverviewContent />
                </TabPanel>

                {/* Requirements tab */}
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
                        { label: isAr ? 'الإجمالي' : 'Total', value: totalCount, color: 'text.primary' },
                        {
                          label: isAr ? 'مكتمل' : 'Completed',
                          value: caseData.requirements.filter(r => r.status === 2).length,
                          color: 'info.main'
                        },
                        {
                          label: isAr ? 'معتمد' : 'Approved',
                          value: approvedCount,
                          color: 'success.main'
                        },
                        {
                          label: isAr ? 'متأخر' : 'Overdue',
                          value: caseData.requirements.filter(r => r.status === 3).length,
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
                        <Typography color='text.secondary'>
                          {isAr ? 'لا توجد متطلبات لهذه الحالة' : 'No requirements for this case'}
                        </Typography>
                      </Box>
                    ) : (
                      caseData.requirements.map(req => (
                        <RequirementWorkflow
                          key={req.id}
                          requirement={req}
                          caseId={caseData.id}
                          onSuccess={refreshCase}
                        />
                      ))
                    )}
                  </Box>
                </TabPanel>

                {/* Timeline tab */}
                <TabPanel value='timeline' sx={{ px: 0 }}>
                  <CaseTimeline caseData={caseData} isAr={isAr} />
                </TabPanel>
              </TabContext>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Close case dialog */}
      <Dialog open={closeDialogOpen} onClose={() => !closingCase && setCloseDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.error.main, 0.05) }}>
          {isAr ? 'إغلاق الحالة نهائياً' : 'Close Case'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          {!allApproved && (
            <Alert severity='warning' sx={{ mb: 3, borderRadius: '10px' }}>
              {isAr
                ? `تحذير: ${totalCount - approvedCount} متطلبات لم تُعتمد بعد. سيرفض الخادم الإغلاق.`
                : `Warning: ${totalCount - approvedCount} requirement(s) not yet approved. The server will reject closure.`}
            </Alert>
          )}
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {isAr
              ? 'بوضع توقيعك، تؤكد إغلاق هذه الحالة نهائياً.'
              : 'By signing, you confirm the final closure of this case.'}
          </Typography>
          <SignaturePadField
            value={closeSignature}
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
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setCloseDialogOpen(false)} disabled={closingCase} color='inherit'>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleCloseCase}
            variant='contained'
            color='error'
            disabled={closingCase}
            startIcon={closingCase ? <CircularProgress size={16} color='inherit' /> : <Lock size={16} />}
          >
            {closingCase ? (isAr ? 'جاري الإغلاق...' : 'Closing...') : isAr ? 'إغلاق الحالة' : 'Close Case'}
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
