'use client'

import { useState, useCallback, useEffect, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box, Typography, IconButton, Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  Button, CircularProgress, FormHelperText, Alert, Snackbar, Tab, Chip
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { ArrowLeft, ArrowRight, FileKey, ClipboardList, Users, History } from 'lucide-react'

import {
  signDeptHeadAction,
  signGroupSupervisorAction,
  signSafetySupervisorAction,
  signExecutorCompletionAction,
  signSafetyManagerAction,
  updatePermitStatusAction
} from '@/server/actions/workPermitActions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { WorkPermitStatus, getPermitById } from '@/services/operations-safety-services/workPermits'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { ACTION_CONFIGS } from '../types/event-contracts'
import { WorkPermitDetailProvider } from './WorkPermitDetailContext'
import WorkPermitOverviewContent from './WorkPermitOverviewContent'
import WorkflowActions from '../components/WorkflowActions'
import WorkPermitStatusBadge from '../components/WorkPermitStatusBadge'
import RequirementsChecklist from '../components/RequirementsChecklist'
import WorkPermitTimeline from '../components/WorkPermitTimeline'

import type { WorkPermitDetail as WorkPermitDetailType } from '@/services/operations-safety-services/workPermits'
import type { WorkflowAction } from '../types/event-contracts'

interface Props {
  initialPermit: WorkPermitDetailType | undefined
  ssrUsers?: Array<{ id: string; fullName: string; fullNameAr: string }>
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
}

type WorkflowDialogMode = WorkflowAction | null

const ACTION_MAP: Record<WorkflowAction, (id: string, sig?: string) => Promise<{ success: boolean; error?: string }>> = {
  approveSupervisor: (id, sig) => signDeptHeadAction(id, sig ?? ''),
  signGroupSupervisor: (id, sig) => signGroupSupervisorAction(id, sig ?? ''),
  approveSafetyManager: (id, sig) => signSafetySupervisorAction(id, sig ?? ''),
  startWork: (id) => updatePermitStatusAction(id, String(WorkPermitStatus.InProgress)),
  completeWork: (id, sig) => signExecutorCompletionAction(id, sig ?? ''),
  closePermit: (id, sig) => signSafetyManagerAction(id, sig ?? '')
}

const WorkPermitDetail = ({ initialPermit }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const router = useRouter()
  const t = useWorkPermitTranslations()

  const [activeTab, setActiveTab] = useState('0')
  const [dialogMode, setDialogMode] = useState<WorkflowDialogMode>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [dialogError, setDialogError] = useState('')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const [permit, setPermit] = useState(initialPermit)
  const signaturesRef = useRef<Record<string, string | null>>({
    deptHeadSignature: null,
    groupSupervisorSignature: null,
    safetySupervisorSignature: null,
    executorSignature: null,
    safetyManagerSignature: null
  })

  useEffect(() => {
    if (initialPermit) {
      setPermit(initialPermit)
      permitIdRef.current = initialPermit.id
      // Restore any locally-stored signatures after initialPermit changes
      setPermit(prev => {
        if (!prev) return prev
        const sigs = signaturesRef.current
        return {
          ...prev,
          deptHeadSignature: prev.deptHeadSignature ?? sigs.deptHeadSignature,
          groupSupervisorSignature: prev.groupSupervisorSignature ?? sigs.groupSupervisorSignature,
          safetySupervisorSignature: prev.safetySupervisorSignature ?? sigs.safetySupervisorSignature,
          executorSignature: prev.executorSignature ?? sigs.executorSignature,
          safetyManagerSignature: prev.safetyManagerSignature ?? sigs.safetyManagerSignature
        }
      })
    }
  }, [initialPermit])

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const permitIdRef = useRef(permit?.id)

  const refreshPermit = useCallback(async () => {
    if (!permitIdRef.current) return
    try {
      const updated = await getPermitById(permitIdRef.current)
      setPermit(prev => {
        if (!prev) return updated
        const sigs = signaturesRef.current
        return {
          ...updated,
          deptHeadSignature: updated.deptHeadSignature ?? sigs.deptHeadSignature,
          groupSupervisorSignature: updated.groupSupervisorSignature ?? sigs.groupSupervisorSignature,
          safetySupervisorSignature: updated.safetySupervisorSignature ?? sigs.safetySupervisorSignature,
          executorSignature: updated.executorSignature ?? sigs.executorSignature,
          safetyManagerSignature: updated.safetyManagerSignature ?? sigs.safetyManagerSignature
        }
      })
    } catch {
      // silent background refresh
    }
  }, [])

  const openDialog = useCallback((mode: WorkflowDialogMode) => {
    setDialogMode(mode)
    setSignature(null)
    setDialogError('')
  }, [])

  const closeDialog = useCallback(() => {
    if (!submitting) setDialogMode(null)
  }, [submitting])

  const needsSignature = dialogMode ? (ACTION_CONFIGS[dialogMode]?.needsSignature ?? true) : false

  const handleActionConfirm = useCallback(async () => {
    if (!permit || !dialogMode) return

    if (needsSignature && !signature) {
      setDialogError(t?.signDialog?.signatureRequired ?? 'Signature is required')

      return
    }

    setSubmitting(true)
    setDialogError('')

    try {
      const actionFn = ACTION_MAP[dialogMode]

      const result = needsSignature
        ? await actionFn(permit.id, signature!)
        : await actionFn(permit.id)

      if (!result.success) {
        setDialogError(result.error || 'Action failed')

        return
      }

      showSnackbar(t?.signDialog?.success ?? 'Action completed successfully', 'success')
      closeDialog()

      // Persist signature in ref so it survives server fetches (backend does not return *Signature fields)
      if (needsSignature && signature) {
        const fieldMap: Record<string, keyof typeof signaturesRef.current> = {
          signGroupSupervisor: 'groupSupervisorSignature',
          approveSupervisor: 'deptHeadSignature',
          approveSafetyManager: 'safetySupervisorSignature',
          completeWork: 'executorSignature',
          closePermit: 'safetyManagerSignature'
        }
        const sigKey = fieldMap[dialogMode]
        if (sigKey) {
          signaturesRef.current = { ...signaturesRef.current, [sigKey]: signature }
        }

        const now = new Date().toISOString()
        setPermit(prev => {
          if (!prev) return prev
          switch (dialogMode) {
            case 'signGroupSupervisor':
              return {
                ...prev,
                isGroupSupervisorSigned: true,
                groupSupervisorSignedAt: now,
                groupSupervisorSignature: signature
              }
            case 'approveSupervisor':
              return {
                ...prev,
                isDeptHeadSigned: true,
                deptHeadSignedAt: now,
                deptHeadSignature: signature
              }
            case 'approveSafetyManager':
              return {
                ...prev,
                isSafetySupervisorSigned: true,
                safetySupervisorSignedAt: now,
                safetySupervisorSignature: signature
              }
            case 'completeWork':
              return {
                ...prev,
                isExecutorCompleted: true,
                executorCompletedAt: now,
                executorSignature: signature
              }
            case 'closePermit':
              return {
                ...prev,
                isSafetyManagerClosed: true,
                safetyManagerClosedAt: now,
                safetyManagerSignature: signature
              }
            default:
              return prev
          }
        })
      }

      // Refresh from server to get latest status/flags (skip for signGroupSupervisor — no status change, backend doesn't return signature fields)
      if (dialogMode !== 'signGroupSupervisor') {
        refreshPermit()
      }
    } catch {
      setDialogError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }, [signature, permit, dialogMode, needsSignature, showSnackbar, closeDialog, refreshPermit, t])

  const handleWorkflowAction = useCallback((action: WorkflowAction) => {
    openDialog(action)
  }, [openDialog])

  const dialogTitle = dialogMode ? (t?.workflow?.[dialogMode] ?? dialogMode) : ''

  if (!permit) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <FileKey size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Permit not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <WorkPermitDetailProvider permit={permit} refreshPermit={refreshPermit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Paper sx={{ p: 3, borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => router.back()} sx={{ bgcolor: 'action.hover' }}>
              {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
            </IconButton>
            <Box sx={{
              width: 52, height: 52, borderRadius: '14px',
              background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <FileKey size={26} color='white' />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={700}>{permit.permitNumber}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Typography variant='body2' color='text.secondary'>{permit.templateName}</Typography>
                <WorkPermitStatusBadge status={permit.status} size='small' />
              </Box>
            </Box>
          </Box>
        </Paper>

        <WorkflowActions permit={permit} onAction={handleWorkflowAction} />

        <Paper sx={{ borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <TabContext value={activeTab}>
            <TabList
              onChange={(_, v) => setActiveTab(v)}
              variant='scrollable'
              scrollButtons='auto'
              sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}
              TabIndicatorProps={{ sx: { bgcolor: 'warning.main' } }}
            >
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FileKey size={14} style={{ color: 'var(--mui-palette-info-main)' }} /></Box>}
                iconPosition='start'
                label={t?.detail?.tabs?.overview ?? 'Overview'}
                value='0'
              />
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'success.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ClipboardList size={14} style={{ color: 'var(--mui-palette-success-main)' }} /></Box>}
                iconPosition='start'
                label={t?.detail?.tabs?.requirements ?? 'Requirements'}
                value='1'
              />
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'primary.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={14} style={{ color: 'var(--mui-palette-primary-main)' }} /></Box>}
                iconPosition='start'
                label={t?.detail?.tabs?.workers ?? 'Workers'}
                value='2'
              />
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><History size={14} style={{ color: 'var(--mui-palette-warning-main)' }} /></Box>}
                iconPosition='start'
                label={t?.detail?.tabs?.timeline ?? 'Timeline'}
                value='3'
              />
            </TabList>

            <TabPanel value='0' sx={{ px: 3, py: 3 }}>
              <WorkPermitOverviewContent />
            </TabPanel>
            <TabPanel value='1' sx={{ px: 3, py: 3 }}>
              <RequirementsChecklist
                permitId={permit.id}
                requirements={permit.requirements ?? []}
                onSuccess={refreshPermit}
              />
            </TabPanel>
            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {!permit.workers || permit.workers.length === 0 ? (
                  <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                    {t?.detail?.noWorkers ?? 'No workers assigned'}
                  </Typography>
                ) : (
                  permit.workers.map(w => (
                    <Paper key={w.id} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant='body2' fontWeight={600}>{w.fullName}</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {w.isAcknowledged ? (t?.requirements?.status?.checked ?? 'Acknowledged') : (t?.requirements?.status?.unchecked ?? 'Pending')}
                        </Typography>
                        {w.acknowledgedAt && (
                          <Typography variant='caption' color='text.disabled' display='block'>
                            {new Date(w.acknowledgedAt).toLocaleString()}
                          </Typography>
                        )}
                      </Box>
                      {w.isAcknowledged && (
                        <Chip label={t?.requirements?.status?.checked ?? 'Acknowledged'} color='success' size='small' variant='tonal' />
                      )}
                    </Paper>
                  ))
                )}
              </Box>
            </TabPanel>
            <TabPanel value='3' sx={{ px: 3, py: 3 }}>
              <WorkPermitTimeline permit={permit} />
            </TabPanel>
          </TabContext>
        </Paper>
      </Box>

      <Dialog open={dialogMode !== null} onClose={closeDialog} fullWidth maxWidth={needsSignature ? 'sm' : 'xs'}>
        <DialogTitle sx={{ fontWeight: 700 }}>{dialogTitle}</DialogTitle>
        <DialogContent dividers={needsSignature} sx={{ py: 3 }}>
          {needsSignature ? (
            <>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
                {t?.signDialog?.prompt ?? 'Please provide your digital signature to proceed'}
              </Typography>
              <SignaturePadField
                value={signature ?? undefined}
                onChange={val => { setSignature(val); setDialogError('') }}
              />
            </>
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
              {t?.signDialog?.prompt ?? 'Are you sure you want to proceed with this action?'}
            </Typography>
          )}
          {dialogError && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>{dialogError}</FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {t?.signDialog?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleActionConfirm}
            variant='contained'
            color='warning'
            disabled={submitting || (needsSignature && !signature)}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? (t?.signDialog?.submitting ?? 'Submitting...') : (t?.signDialog?.confirm ?? 'Confirm')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </WorkPermitDetailProvider>
  )
}

export default WorkPermitDetail
