'use client'

import { useState, useCallback, useEffect, useRef } from 'react'

import { useParams, useSearchParams } from 'next/navigation'

import { useSession } from 'next-auth/react'

import {
  Box, Typography, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  CircularProgress, FormHelperText, Alert, Snackbar, Chip, Tab
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { DoorOpen, ShieldCheck, Users, Activity, History } from 'lucide-react'

import { PermitDetailProvider } from './PermitDetailContext'
import PermitOverviewContent from './PermitOverviewContent'
import WorkflowActions from '../components/WorkflowActions'
import WorkerWorkflow from '../components/WorkerWorkflow'
import GasReadingsTable from '../components/GasReadingsTable'
import PermitTimeline from '../components/PermitTimeline'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'
import { PermitStatus, getPermitById, getGasReadings } from '@/services/operations-safety-services/confinedSpace'
import {
  signSafetySupervisorAction,
  startWorkAction,
  completeWorkAction,
  closePermitAction
} from '@/server/actions/confinedSpaceActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'
import type { ThemeColor } from '@/@core/types'

import { createPortal } from 'react-dom'
import { DetailPageHeader } from '@/components/detail'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import PermitPrintContent from './PermitPrintContent'
import { useGasReadings } from '@/hooks/useGasReadings'

interface Props {
  initialPermit: ConfinedSpacePermitDetailType | undefined
  ssrUsers?: Array<{ id: string; fullName: string; fullNameAr: string }>
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
}

type WorkflowDialogMode = 'signSafetySupervisor' | 'startWork' | 'completeWork' | 'closePermit' | null

const PermitDetail = ({ initialPermit }: Props) => {
  const { lang } = useParams()
  const t = useConfinedSpaceTranslations()

  const permitStatusColorMap: Record<number, ThemeColor> = {
    [PermitStatus.Draft]: 'warning',
    [PermitStatus.PendingApproval]: 'info',
    [PermitStatus.Approved]: 'success',
    [PermitStatus.InProgress]: 'primary',
    [PermitStatus.Completed]: 'success',
    [PermitStatus.Closed]: 'secondary'
  }

  const permitStatusLabelMap: Record<number, string> = {
    [PermitStatus.Draft]: t?.status?.draft ?? 'Draft',
    [PermitStatus.PendingApproval]: t?.status?.pendingApproval ?? 'Pending Approval',
    [PermitStatus.Approved]: t?.status?.approved ?? 'Approved',
    [PermitStatus.InProgress]: t?.status?.inProgress ?? 'In Progress',
    [PermitStatus.Completed]: t?.status?.completed ?? 'Completed',
    [PermitStatus.Closed]: t?.status?.closed ?? 'Closed'
  }

  const searchParams = useSearchParams()

  const [activeTab, setActiveTab] = useState(() => {
    const p = searchParams.get('tab')

    if (!p) return 0
    const n = Number(p)

    
return n >= 0 && n <= 3 ? n : 0
  })

  const { readings: gasReadings, status: gasReadingsStatus, reload: reloadGasReadings } = useGasReadings(initialPermit?.id ?? '')

  const [dialogMode, setDialogMode] = useState<WorkflowDialogMode>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [dialogError, setDialogError] = useState('')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const [permit, setPermit] = useState(initialPermit)
  const [printReady, setPrintReady] = useState(false)
  const permitIdRef = useRef(permit?.id)
  const { data: session } = useSession()
  const currentUserRef = useRef<string | null>(null)
  const sessionUser = session?.user as { fullName?: string; fullNameAr?: string } | undefined

  currentUserRef.current = sessionUser?.fullName ?? sessionUser?.fullNameAr ?? null

  const signaturesRef = useRef<Record<string, string | null>>({
    safetySupervisorSignature: null,
    workStartSignature: null,
    workCompletedSignature: null,
    closeSignature: null
  })

  const [mounted, setMounted] = useState(false)
  const { base64: base64Logo } = useBase64Img()
  const { printRef, isPrinting, handlePrint } = useDetailPrint({
    fileName: () => `confinedspace-${permit?.permitNumber || 'details'}-${new Date().toISOString().split('T')[0]}.pdf`
  })
  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (initialPermit) {
      setPermit(initialPermit)
      permitIdRef.current = initialPermit.id
      setPrintReady(true)
    }
  }, [initialPermit])

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const refreshPermit = useCallback(async () => {
    if (!permitIdRef.current) return

    try {
      const updated = await getPermitById(permitIdRef.current)

      setPermit(prev => {
        if (!prev) return updated
        const sigs = signaturesRef.current

        
return {
          ...updated,
          safetySupervisorSignature: updated.safetySupervisorSignature ?? sigs.safetySupervisorSignature,
          safetySupervisorSignedAt: prev.safetySupervisorSignedAt ?? updated.safetySupervisorSignedAt,
          workStartSignature: updated.workStartSignature ?? sigs.workStartSignature,
          workStartedAt: prev.workStartedAt ?? updated.workStartedAt,
          workCompletedSignature: updated.workCompletedSignature ?? sigs.workCompletedSignature,
          workCompletedAt: prev.workCompletedAt ?? updated.workCompletedAt,
          closeSignature: updated.closeSignature ?? sigs.closeSignature,
          closedAt: prev.closedAt ?? updated.closedAt,
          closedByName: prev.closedByName ?? updated.closedByName
        }
      })
    } catch {
      // silent background refresh
    }
  }, [])

  const workerTotal = permit?.workers?.length ?? 0
  const workerAcked = permit?.acknowledgedWorkers ?? 0
  const gasCount = gasReadings.length

  const openSignatureDialog = useCallback((mode: WorkflowDialogMode) => {
    setDialogMode(mode)
    setSignature(null)
    setDialogError('')
  }, [])

  const closeSignatureDialog = useCallback(() => {
    if (!submitting) setDialogMode(null)
  }, [submitting])

  const handleSignatureConfirm = useCallback(async () => {
    if (!signature) {
      setDialogError(t?.workflow?.signatureRequired ?? 'Signature is required')

      return
    }

    if (!permit) return

    setSubmitting(true)
    setDialogError('')

    try {
      let result

      switch (dialogMode) {
        case 'signSafetySupervisor':
          result = await signSafetySupervisorAction(permit.id, signature!)
          break
        case 'startWork':
          result = await startWorkAction(permit.id, signature!)
          break
        case 'completeWork':
          result = await completeWorkAction(permit.id, signature!)
          break
        case 'closePermit':
          result = await closePermitAction(permit.id, signature!)
          break
        default:
          return
      }

      if (!result.success) {
        setDialogError(result.error || (t?.workflow?.actionFailed ?? 'Action failed'))

        return
      }

      showSnackbar(t?.workflow?.actionSuccessful ?? 'Action completed successfully', 'success')
      closeSignatureDialog()

      const sig = signature
      const now = new Date().toISOString()

      setPermit(prev => {
        if (!prev) return prev

        switch (dialogMode) {
          case 'signSafetySupervisor':
            return {
              ...prev,
              safetySupervisorSignature: sig,
              safetySupervisorSignedAt: now,
              status: PermitStatus.InProgress
            }
          case 'startWork':
            return {
              ...prev,
              workStartedAt: now,
              status: PermitStatus.InProgress
            }
          case 'completeWork':
            return {
              ...prev,
              workCompletedSignature: sig,
              workCompletedAt: now,
              status: PermitStatus.Completed
            }
          case 'closePermit':
            return {
              ...prev,
              closeSignature: sig,
              closedAt: now,
              closedByName: currentUserRef.current,
              status: PermitStatus.Closed
            }
          default:
            return prev
        }
      })

      const fieldMap: Record<string, keyof typeof signaturesRef.current> = {
        signSafetySupervisor: 'safetySupervisorSignature',
        startWork: 'workStartSignature',
        completeWork: 'workCompletedSignature',
        closePermit: 'closeSignature'
      }

      const sigKey = dialogMode ? fieldMap[dialogMode] : undefined

      if (sigKey && signature) {
        signaturesRef.current = { ...signaturesRef.current, [sigKey]: signature }
      }

      refreshPermit()
    } catch {
      setDialogError(t?.workflow?.unexpectedError ?? 'An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }, [signature, permit, dialogMode, showSnackbar, closeSignatureDialog, refreshPermit, t])

  const handleWorkflowAction = useCallback((action: string) => {
    openSignatureDialog(action as WorkflowDialogMode)
  }, [openSignatureDialog])

  const dialogTitle = dialogMode
      ? ({
          signSafetySupervisor: t?.workflow?.signSafetySupervisor ?? 'Sign as Safety Supervisor',
          startWork: t?.workflow?.startWork ?? 'Start Work',
          completeWork: t?.workflow?.completeWork ?? 'Complete Work',
          closePermit: t?.workflow?.closePermit ?? 'Close Permit',
        }[dialogMode])
    : ''

  const renderPrintableContent = () => {
    return (
      <PermitPrintContent
        ref={printRef}
        data={permit ?? null}
        gasReadings={gasReadings}
        isAr={lang === 'ar'}
        base64Logo={base64Logo}
        permitStatusLabelMap={permitStatusLabelMap}
      />
    )
  }

  if (!permit) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <DoorOpen size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Permit not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <>
    <PermitDetailProvider permit={permit} refreshPermit={refreshPermit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DetailPageHeader
          title={permit.permitNumber}
          status={{ label: permitStatusLabelMap[permit.status] ?? permit.statusName ?? '', color: permitStatusColorMap[permit.status] ?? 'primary' }}
          subtitle={
            <Typography variant='body2' color='text.secondary'>
              {permit.templateName}
            </Typography>
          }
          icon={<DoorOpen size={26} style={{ color: 'white' }} />}
          actions={
            <DetailPrintButton onClick={handlePrint} loading={isPrinting} disabled={!printReady || !permit} label={'Print'} />
          }
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <PermissionGate permission={PERMISSIONS.CONFINED_SPACES.VIEW}>
            <WorkflowActions permit={permit} onAction={handleWorkflowAction} />
          </PermissionGate>
        </Box>

        <Paper sx={{ borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <TabContext value={String(activeTab)}>
            <TabList
              onChange={(_, v) => setActiveTab(Number(v))}
              variant='scrollable'
              scrollButtons='auto'
              sx={{
                borderBottom: 1, borderColor: 'divider', px: 1,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.85rem', py: 1.5, px: 2.5, minHeight: 48 }
              }}
              TabIndicatorProps={{ sx: { bgcolor: 'warning.main' } }}
            >
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShieldCheck size={14} style={{ color: 'var(--mui-palette-info-main)' }} /></Box>}
                iconPosition='start'
                label={t?.detail?.tabs?.overview ?? 'Overview'}
                value='0'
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
                value='1'
              />
              <Tab
                icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'success.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Activity size={14} style={{ color: 'var(--mui-palette-success-main)' }} /></Box>}
                iconPosition='start'
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {t?.detail?.tabs?.gasReadings ?? 'Gas Readings'}
                    {gasReadingsStatus === 'loaded' && <Chip size='small' label={gasCount} sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, color: gasCount > 0 ? 'success.dark' : 'text.secondary', bgcolor: gasCount > 0 ? 'success.lighter' : 'action.hover', '& .MuiChip-label': { px: 0.75 } }} />}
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
              <PermitOverviewContent />
            </TabPanel>
            <TabPanel value='1' sx={{ px: 3, py: 3 }}>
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
            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              <GasReadingsTable
                readings={gasReadings}
                permitId={permit.id}
                onSuccess={reloadGasReadings}
              />
            </TabPanel>
            <TabPanel value='3' sx={{ px: 3, py: 3 }}>
              <PermitTimeline permit={permit} />
            </TabPanel>
          </TabContext>
        </Paper>
      </Box>

      {/* Signature Workflow Dialog */}
      <Dialog open={dialogMode !== null} onClose={closeSignatureDialog} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700 }}>{dialogTitle}</DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3, textAlign: 'center' }}>
            {t?.closePermit?.signaturePrompt ?? 'Please provide your digital signature to proceed'}
          </Typography>
          <SignaturePadField
            value={signature ?? undefined}
            onChange={val => { setSignature(val); setDialogError('') }}
          />
          {dialogError && (
            <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>{dialogError}</FormHelperText>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeSignatureDialog} disabled={submitting} color='inherit'>
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleSignatureConfirm}
            variant='contained'
            color='warning'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? (t?.common?.saving ?? 'Confirming...') : (t?.common?.save ?? 'Confirm')}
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
    </PermitDetailProvider>
      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default PermitDetail
