'use client'

import { useState, useCallback, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Box, Typography, IconButton, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  CircularProgress, FormHelperText, Alert, Snackbar, Chip, Tab
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { ArrowLeft, ArrowRight, DoorOpen, ShieldCheck, Users, Activity, History } from 'lucide-react'

import { PermitDetailProvider } from './PermitDetailContext'
import PermitOverviewContent from './PermitOverviewContent'
import WorkflowActions from '../components/WorkflowActions'
import PermitStatusBadge from '../components/PermitStatusBadge'
import WorkerWorkflow from '../components/WorkerWorkflow'
import GasReadingsTable from '../components/GasReadingsTable'
import PermitTimeline from '../components/PermitTimeline'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { getGasReadings } from '@/services/operations-safety-services/confinedSpace'
import type {
  ConfinedSpacePermitDetailType,
  ConfinedSpaceGasReading
} from '@/services/operations-safety-services/confinedSpace'
import {
  signSafetySupervisorAction,
  startWorkAction,
  completeWorkAction,
  closePermitAction
} from '@/server/actions/confinedSpaceActions'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface Props {
  initialPermit: ConfinedSpacePermitDetailType | undefined
  ssrUsers?: Array<{ id: string; fullName: string; fullNameAr: string }>
  ssrDepartments?: Array<{ id: string; name: string; nameAr?: string }>
}

type WorkflowDialogMode = 'signSafetySupervisor' | 'startWork' | 'completeWork' | 'closePermit' | null

const PermitDetail = ({ initialPermit, ssrUsers = [] }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const router = useRouter()
  const t = useConfinedSpaceTranslations()

  const [permitData, setPermitData] = useState<ConfinedSpacePermitDetailType | null>(initialPermit ?? null)
  const [activeTab, setActiveTab] = useState(0)
  const [gasReadings, setGasReadings] = useState<ConfinedSpaceGasReading[]>([])
  const [gasReadingsLoading, setGasReadingsLoading] = useState(false)

  const [dialogMode, setDialogMode] = useState<WorkflowDialogMode>(null)
  const [signature, setSignature] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [dialogError, setDialogError] = useState('')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const refreshPermit = useCallback(() => {
    router.refresh()
  }, [router])

  const loadGasReadings = useCallback(async () => {
    if (!permitData) return
    setGasReadingsLoading(true)
    try {
      const data = await getGasReadings(permitData.id)
      setGasReadings(Array.isArray(data) ? data : [])
    } catch {
      setGasReadings([])
    } finally {
      setGasReadingsLoading(false)
    }
  }, [permitData])

  useEffect(() => {
    if (activeTab === 2) loadGasReadings()
  }, [activeTab, loadGasReadings])

  useEffect(() => {
    if (initialPermit) setPermitData(initialPermit)
  }, [initialPermit])

  const workerTotal = permitData?.workers?.length ?? 0
  const workerAcked = permitData?.acknowledgedWorkers ?? 0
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
      setDialogError('Signature is required')
      return
    }
    if (!permitData) return

    setSubmitting(true)
    setDialogError('')

    try {
      let result
      switch (dialogMode) {
        case 'signSafetySupervisor':
          result = await signSafetySupervisorAction(permitData.id, { signature })
          break
        case 'startWork':
          result = await startWorkAction(permitData.id, { signature })
          break
        case 'completeWork':
          result = await completeWorkAction(permitData.id, { signature })
          break
        case 'closePermit':
          result = await closePermitAction(permitData.id, { signature })
          break
        default:
          return
      }

      if (!result.success) {
        setDialogError(result.error || 'Action failed')
        return
      }

      showSnackbar('Action completed successfully', 'success')
      closeSignatureDialog()
      refreshPermit()
    } catch {
      setDialogError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }, [signature, permitData, dialogMode, showSnackbar, closeSignatureDialog, refreshPermit])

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

  if (!initialPermit) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <DoorOpen size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Permit not found'}
        </Typography>
      </Box>
    )
  }

  if (!permitData) return null

  return (
    <PermitDetailProvider permit={permitData} refreshPermit={refreshPermit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Paper sx={{ p: 3, borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => router.back()} sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}>
              {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
            </IconButton>
            <Box sx={{ width: 52, height: 52, borderRadius: '14px', background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(var(--mui-palette-warning-mainChannel) / 0.35)' }}>
              <DoorOpen size={26} color='white' />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={700}>{permitData.permitNumber}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Typography variant='body2' color='text.secondary'>{permitData.templateName}</Typography>
                <PermitStatusBadge status={permitData.status} statusName={permitData.statusName} size='small' />
              </Box>
            </Box>
          </Box>
        </Paper>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <WorkflowActions permit={permitData} onAction={handleWorkflowAction} />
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
                    {gasCount > 0 && <Chip size='small' label={gasCount} sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }} />}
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
                {!permitData.workers || permitData.workers.length === 0 ? (
                  <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
                    {t?.detail?.noWorkers ?? 'No workers assigned'}
                  </Typography>
                ) : (
                  permitData.workers.map(w => (
                    <WorkerWorkflow key={w.id} worker={w} permitId={permitData.id} onSuccess={refreshPermit} />
                  ))
                )}
              </Box>
            </TabPanel>
            <TabPanel value='2' sx={{ px: 3, py: 3 }}>
              {permitData && (
                <GasReadingsTable
                  readings={gasReadings}
                  permitId={permitData.id}
                  onSuccess={loadGasReadings}
                />
              )}
            </TabPanel>
            <TabPanel value='3' sx={{ px: 3, py: 3 }}>
              <PermitTimeline />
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
  )
}

export default PermitDetail
