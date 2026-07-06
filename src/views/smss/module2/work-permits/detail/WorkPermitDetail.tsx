'use client'

import { useState, useCallback, useEffect, useRef } from 'react'

import { useParams, useSearchParams } from 'next/navigation'

import {
  Box, Typography, Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  Button, CircularProgress, FormHelperText, Alert, Snackbar, Tab, Chip
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { FileKey, ClipboardList, Users, History } from 'lucide-react'

import {
  signDeptHeadAction,
  signGroupSupervisorAction,
  signSafetySupervisorAction,
  signExecutorCompletionAction,
  signSafetyManagerAction,
  startWorkAction
} from '@/server/actions/workPermitActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { WorkPermitStatus, getPermitById } from '@/services/operations-safety-services/workPermits'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import type { ThemeColor } from '@/@core/types'

import { DetailPageHeader } from '@/components/detail'
import ExportButton from '@/components/shared/ExportButton'
import type { ListExportColumn } from '@/utils/listExcelColumns'
import { ACTION_CONFIGS } from '../types/event-contracts'
import { WorkPermitDetailProvider } from './WorkPermitDetailContext'
import WorkPermitOverviewContent from './WorkPermitOverviewContent'
import WorkflowActions from '../components/WorkflowActions'
import RequirementsChecklist from '../components/RequirementsChecklist'
import WorkPermitTimeline from '../components/WorkPermitTimeline'
import WorkerWorkflow from '../components/WorkerWorkflow'

import type { WorkPermitDetail as WorkPermitDetailType } from '@/services/operations-safety-services/workPermits'
import type { WorkflowAction } from '../types/event-contracts'

interface Props {
  initialPermit: WorkPermitDetailType | undefined
  ssrUsers?: Array<{ id: string; fullName: string; fullNameAr: string }>
  ssrSites?: Array<{ id: string; name: string; nameAr?: string }>
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
}

type WorkflowDialogMode = WorkflowAction | null

const ACTION_MAP: Record<WorkflowAction, (id: string, sig?: string) => Promise<{ success: boolean; error?: string }>> = {
  approveSupervisor: (id, sig) => signDeptHeadAction(id, sig ?? ''),
  signGroupSupervisor: (id, sig) => signGroupSupervisorAction(id, sig ?? ''),
  approveSafetyManager: (id, sig) => signSafetySupervisorAction(id, sig ?? ''),
  startWork: (id, sig) => startWorkAction(id, sig ?? ''),
  completeWork: (id, sig) => signExecutorCompletionAction(id, sig ?? ''),
  closePermit: (id, sig) => signSafetyManagerAction(id, sig ?? '')
}

const WorkPermitDetail = ({ initialPermit, ssrSites = [], ssrDepartments = [] }: Props) => {
  const { lang } = useParams()
  const searchParams = useSearchParams()
  const t = useWorkPermitTranslations()

  const permitStatusColorMap: Record<number, ThemeColor> = {
    [WorkPermitStatus.Draft]: 'warning',
    [WorkPermitStatus.Pending]: 'warning',
    [WorkPermitStatus.Approved]: 'success',
    [WorkPermitStatus.InProgress]: 'info',
    [WorkPermitStatus.Completed]: 'success',
    [WorkPermitStatus.Closed]: 'secondary'
  }

  const permitStatusLabelMap: Record<number, string> = {
    [WorkPermitStatus.Draft]: t?.status?.draft ?? 'Draft',
    [WorkPermitStatus.Pending]: t?.status?.pending ?? 'Pending',
    [WorkPermitStatus.Approved]: t?.status?.approved ?? 'Approved',
    [WorkPermitStatus.InProgress]: t?.status?.inProgress ?? 'In Progress',
    [WorkPermitStatus.Completed]: t?.status?.completed ?? 'Completed',
    [WorkPermitStatus.Closed]: t?.status?.closed ?? 'Closed'
  }

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? '0')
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
    executorCompletionSignature: null,
    safetyManagerSignature: null
  })

  const workerTotal = permit?.workers?.length ?? 0
  const workerAcked = permit?.workers?.filter(w => w.isAcknowledged).length ?? 0

  useEffect(() => {
    if (initialPermit) {
      setPermit(initialPermit)
      permitIdRef.current = initialPermit.id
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
          isDeptHeadSigned: prev.isDeptHeadSigned || updated.isDeptHeadSigned,
          deptHeadSignedAt: prev.deptHeadSignedAt ?? updated.deptHeadSignedAt,
          isGroupSupervisorSigned: prev.isGroupSupervisorSigned || updated.isGroupSupervisorSigned,
          groupSupervisorSignedAt: prev.groupSupervisorSignedAt ?? updated.groupSupervisorSignedAt,
          isSafetySupervisorSigned: prev.isSafetySupervisorSigned || updated.isSafetySupervisorSigned,
          safetySupervisorSignedAt: prev.safetySupervisorSignedAt ?? updated.safetySupervisorSignedAt,
          isExecutorCompleted: prev.isExecutorCompleted || updated.isExecutorCompleted,
          executorCompletedAt: prev.executorCompletedAt ?? updated.executorCompletedAt,
          isSafetyManagerClosed: prev.isSafetyManagerClosed || updated.isSafetyManagerClosed,
          safetyManagerClosedAt: prev.safetyManagerClosedAt ?? updated.safetyManagerClosedAt,
          deptHeadSignature: updated.deptHeadSignature ?? sigs.deptHeadSignature,
          groupSupervisorSignature: updated.groupSupervisorSignature ?? sigs.groupSupervisorSignature,
          safetySupervisorSignature: updated.safetySupervisorSignature ?? sigs.safetySupervisorSignature,
          executorCompletionSignature: updated.executorCompletionSignature ?? sigs.executorCompletionSignature,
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

      if (needsSignature && signature) {
        const fieldMap: Record<string, keyof typeof signaturesRef.current> = {
          signGroupSupervisor: 'groupSupervisorSignature',
          approveSupervisor: 'deptHeadSignature',
          approveSafetyManager: 'safetySupervisorSignature',
          completeWork: 'executorCompletionSignature',
          closePermit: 'safetyManagerSignature'
        }

        const sigKey = fieldMap[dialogMode]

        if (sigKey) {
          signaturesRef.current = { ...signaturesRef.current, [sigKey]: signature }
        }
      }

      const now = new Date().toISOString()
      const sig = signature ?? ''

      setPermit(prev => {
        if (!prev) return prev

        switch (dialogMode) {
          case 'signGroupSupervisor':
            return {
              ...prev,
              isGroupSupervisorSigned: true,
              groupSupervisorSignedAt: now,
              groupSupervisorSignature: sig,
              status: WorkPermitStatus.Approved
            }
          case 'approveSupervisor':
            return {
              ...prev,
              isDeptHeadSigned: true,
              deptHeadSignedAt: now,
              deptHeadSignature: sig,
              status: WorkPermitStatus.Pending
            }
          case 'approveSafetyManager':
            return {
              ...prev,
              isSafetySupervisorSigned: true,
              safetySupervisorSignedAt: now,
              safetySupervisorSignature: sig,
              status: WorkPermitStatus.Approved
            }
          case 'startWork':
            return {
              ...prev,
              status: WorkPermitStatus.InProgress
            }
          case 'completeWork':
            return {
              ...prev,
              isExecutorCompleted: true,
              executorCompletedAt: now,
              executorCompletionSignature: sig,
              status: WorkPermitStatus.Completed
            }
          case 'closePermit':
            return {
              ...prev,
              isSafetyManagerClosed: true,
              safetyManagerClosedAt: now,
              safetyManagerSignature: sig,
              status: WorkPermitStatus.Closed
            }
          default:
            return prev
        }
      })

      refreshPermit()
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

  const workPermitExportDetailColumns: ListExportColumn<any>[] = [
    { key: '_section', label: 'Section', width: 16 },
    { key: 'permitNumber', label: 'Permit #', width: 16 },
    { key: 'templateName', label: 'Template', width: 20 },
    { key: 'location', label: 'Location', width: 20 },
    { key: 'executorName', label: 'Executor', width: 20 },
    { key: 'startTime', label: 'Start Time', width: 18 },
    { key: 'endTime', label: 'End Time', width: 18 },
    { key: 'issueDate', label: 'Issue Date', width: 18 },
    { key: 'statusName', label: 'Status', width: 14 },
    { key: 'itemName', label: 'Item', width: 20 },
    { key: 'isCompleted', label: 'Completed', width: 12 },
    { key: 'notes', label: 'Notes', width: 25 },
    { key: 'workerName', label: 'Worker', width: 20 },
    { key: 'task', label: 'Task', width: 20 },
    { key: 'eventType', label: 'Event', width: 18 },
    { key: 'eventDate', label: 'Date', width: 18 },
    { key: 'userName', label: 'User', width: 20 }
  ]

  const fetchWorkPermitExport = async () => {
    if (!permitIdRef.current) return []
    const d: any = await getPermitById(permitIdRef.current)
    const rows: any[] = []

    if (d) {
      rows.push({
        _section: 'Overview',
        permitNumber: d.permitNumber,
        templateName: d.templateName,
        location: d.location || d.locationAr,
        executorName: d.executorName,
        startTime: d.startTime,
        endTime: d.endTime,
        issueDate: d.issueDate,
        statusName: d.statusName
      })
    }

    ;(d?.requirements ?? []).forEach((req: any) => {
      rows.push({
        _section: 'Requirements',
        itemName: req.itemName,
        isCompleted: req.isCompleted ? 'Yes' : 'No',
        notes: req.notes
      })
    })

    ;(d?.workers ?? []).forEach((w: any) => {
      rows.push({
        _section: 'Workers',
        workerName: w.workerName,
        task: w.task,
        statusName: w.status ?? w.statusName
      })
    })

    const timelineEvents: Array<{ eventType: string; eventDate: string | null; userName: string; notes: string }> = []
    if (d.createdAt) {
      timelineEvents.push({ eventType: 'Permit Created', eventDate: d.createdAt, userName: d.createdByName ?? '-', notes: '' })
    }
    if (d.isDeptHeadSigned && d.deptHeadSignedAt) {
      timelineEvents.push({ eventType: 'Dept. Head Signed', eventDate: d.deptHeadSignedAt, userName: '', notes: '' })
    }
    if (d.isGroupSupervisorSigned && d.groupSupervisorSignedAt) {
      timelineEvents.push({ eventType: 'Group Supervisor Signed', eventDate: d.groupSupervisorSignedAt, userName: '', notes: '' })
    }
    if (d.isSafetySupervisorSigned && d.safetySupervisorSignedAt) {
      timelineEvents.push({ eventType: 'Safety Supervisor Signed', eventDate: d.safetySupervisorSignedAt, userName: '', notes: '' })
    }
    if (d.workStartedAt) {
      timelineEvents.push({ eventType: 'Work Started', eventDate: d.workStartedAt, userName: '', notes: '' })
    }
    if (d.isExecutorCompleted && d.executorCompletedAt) {
      timelineEvents.push({ eventType: 'Work Completed', eventDate: d.executorCompletedAt, userName: '', notes: '' })
    }
    if (d.isSafetyManagerClosed && d.safetyManagerClosedAt) {
      timelineEvents.push({ eventType: 'Permit Closed', eventDate: d.safetyManagerClosedAt, userName: '', notes: '' })
    }
    timelineEvents.forEach((ev) => {
      rows.push({ _section: 'Timeline', ...ev })
    })

    return rows
  }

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
        <DetailPageHeader
          title={permit.permitNumber}
          status={{ label: permitStatusLabelMap[permit.status] ?? permit.statusName ?? '', color: permitStatusColorMap[permit.status] ?? 'primary' }}
          subtitle={
            <Typography variant='body2' color='text.secondary'>
              {permit.templateName}
            </Typography>
          }
          icon={<FileKey size={26} style={{ color: 'white' }} />}
          actions={
            <ExportButton
              fetcher={fetchWorkPermitExport}
              columns={workPermitExportDetailColumns}
              filename={`WorkPermit_${permit.permitNumber || permit.id}`}
                  sheetName='Work Permit'
                  title='Work Permit Detail Report'
                  langValue={lang as string}
                />
          }
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <PermissionGate permission={PERMISSIONS.PERMITS.VIEW}>
            <WorkflowActions permit={permit} onAction={handleWorkflowAction} />
          </PermissionGate>
        </Box>

        <Paper sx={{ borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <TabContext value={activeTab}>
            <TabList
              onChange={(_, v) => setActiveTab(v)}
              variant='scrollable'
              scrollButtons='auto'
              sx={{
                borderBottom: 1, borderColor: 'divider', px: 1,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.85rem', py: 1.5, px: 2.5, minHeight: 48 }
              }}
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
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {t?.detail?.tabs?.workers ?? 'Workers'}
                    <Chip size='small' label={`${workerAcked}/${workerTotal}`} sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, bgcolor: workerAcked === workerTotal && workerTotal > 0 ? 'success.lighter' : 'action.hover', color: workerAcked === workerTotal && workerTotal > 0 ? 'success.dark' : 'text.secondary', '& .MuiChip-label': { px: 0.75 } }} />
                  </Box>
                }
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
              <WorkPermitOverviewContent ssrSites={ssrSites} ssrDepartments={ssrDepartments} />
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
                    <WorkerWorkflow key={w.id} worker={w} permitId={permit.id} onSuccess={refreshPermit} />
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
