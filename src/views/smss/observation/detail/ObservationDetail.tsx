'use client'

import { useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'

import { useParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import {
  Box, Typography, IconButton, Paper, Button, Tab, Alert, Snackbar, Tooltip
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react'

import ExportButton from '@/components/shared/ExportButton'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import ObservationPrintContent from './ObservationPrintContent'
import ObservationOverviewContent from './ObservationOverviewContent'
import ObservationTimeline from './ObservationTimeline'
import ObservationAttachments from './ObservationAttachments'
import ObservationStatusBadge from '../list/ObservationStatusBadge'
import ObservationTypeBadge from '../list/ObservationTypeBadge'
import ObservationReviewDialog from '../forms/ObservationReviewDialog'
import ObservationCompleteDialog from '../forms/ObservationCompleteDialog'
import ObservationCloseDialog from '../forms/ObservationCloseDialog'
import type { ObservationListItemDTO, AttachmentDTO } from '@/server/queries/observationQueries'
import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { ObservationStatus } from '../constants/observationConstants'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

interface Props {
  initialObservation: ObservationListItemDTO | undefined
  initialAttachments?: AttachmentDTO[]
  ssrUsers?: User[]
  ssrDepartments?: Department[]
}

const ObservationDetail = ({ initialObservation, initialAttachments = [], ssrUsers = [], ssrDepartments = [] }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const router = useRouter()
  const t = useObservationTranslations()
  const { data: session } = useSession()

  const sessionName = isAr
    ? (session?.user as any)?.fullNameAr || session?.user?.fullName || session?.user?.name || ''
    : session?.user?.fullName || session?.user?.name || ''

  const [activeTab, setActiveTab] = useState('0')

  const { printRef, isPrinting, isReady, handlePrint } = useDetailPrint({
    fileName: `observation-${initialObservation?.observationNumber || 'details'}`
  })
  const [printReady, setPrintReady] = useState(false)

  useEffect(() => {
    if (initialObservation) setPrintReady(true)
  }, [initialObservation])

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const [reviewOpen, setReviewOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const refresh = useCallback(() => {
    router.refresh()
  }, [router])

  const handleWorkflowSuccess = useCallback((msg: string) => {
    showSnackbar(msg, 'success')
    refresh()
  }, [showSnackbar, refresh])

  const observationDetailExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'observationNumber', label: 'Observation #', width: 18 },
    { key: 'typeName', label: 'Type', width: 18 },
    { key: 'statusName', label: 'Status', width: 15 },
    { key: (row: any) => row.location || row.locationAr || '-', label: 'Location', width: 22 },
    { key: (row: any) => row.description || row.descriptionAr || '-', label: 'Description', width: 28 },
    { key: 'reporterName', label: 'Reporter', width: 20 },
    { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
    { key: (row: any) => row.correctiveAction || row.correctiveActionAr || '-', label: 'Corrective Action', width: 25 },
    { key: 'dueDate', label: 'Due Date', width: 15, format: 'date' as const },
    { key: 'createdAt', label: 'Created At', width: 18, format: 'date' as const }
  ]

  const observationTimelineExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'eventType', label: 'Event', width: 22 },
    { key: 'eventDate', label: 'Date', width: 18, format: 'date' as const },
    { key: 'userName', label: 'User', width: 20 }
  ]

  const observationAttachmentExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'fileName', label: 'File Name', width: 30 },
    { key: 'contentType', label: 'Type', width: 15 },
    { key: 'fileSize', label: 'Size', width: 12 },
    { key: 'uploadedByName', label: 'Uploaded By', width: 20 },
    { key: 'createdAt', label: 'Uploaded At', width: 18, format: 'date' as const }
  ]

  const fetchObservationExport = async () => {
    const rows: any[] = []
    const obs = initialObservation
    if (!obs) return rows

    rows.push({ _section: 'Overview', ...obs })

    // Timeline derived from date fields
    const timelineEvents: Array<{ eventType: string; eventDate: string | null; userName: string }> = []
    if (obs.createdAt) timelineEvents.push({ eventType: 'Created', eventDate: obs.createdAt, userName: obs.createdByName ?? '-' })
    if (obs.reviewedByName) timelineEvents.push({ eventType: 'Reviewed', eventDate: obs.updatedAt, userName: obs.reviewedByName })
    if (obs.completedByName) timelineEvents.push({ eventType: 'Completed', eventDate: obs.completedAt, userName: obs.completedByName })
    if (obs.closedByName) timelineEvents.push({ eventType: 'Closed', eventDate: obs.closedAt, userName: obs.closedByName })
    timelineEvents.forEach((ev) => rows.push({ _section: 'Timeline', ...ev }))

    // Attachments
    ;(initialAttachments ?? []).forEach((att: any) => {
      rows.push({ _section: 'Attachments', ...att })
    })

    return rows
  }

  const observationDetailMergedColumns = [
    ...observationDetailExportColumns,
    ...observationTimelineExportColumns,
    ...observationAttachmentExportColumns
  ]

  if (!initialObservation) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <Eye size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Observation not found'}
        </Typography>
      </Box>
    )
  }

  const status = initialObservation.status as ObservationStatus
  const canReview = status === ObservationStatus.New
  const canComplete = status === ObservationStatus.InProgress
  const canClose = status === ObservationStatus.Completed

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Paper sx={{ p: 3, borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => router.back()} sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}>
              {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
            </IconButton>
            <Box sx={{ width: 52, height: 52, borderRadius: '14px', background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 14px rgba(var(--mui-palette-info-mainChannel) / 0.35)' }}>
              <Eye size={26} color='white' />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={700}>{initialObservation.observationNumber}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <ObservationTypeBadge type={initialObservation.type} size='small' />
                <ObservationStatusBadge status={initialObservation.status} statusName={initialObservation.statusName} size='small' />
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <DetailPrintButton
              loading={isPrinting}
              disabled={!printReady || !isReady}
              onClick={handlePrint}
              permission={PERMISSIONS.PRINT.ANY}
            />
            <ExportButton
              fetcher={fetchObservationExport}
              columns={observationDetailMergedColumns}
              filename={`observation-${initialObservation.observationNumber}-details`}
              sheetName='Observation Details'
              title={`Observation ${initialObservation.observationNumber} - Full Details`}
              langValue={lang as string}
              iconOnly
              buttonLabel='Excel'
              permission={PERMISSIONS.EXPORT.ANY}
            />
            {canReview && (
              <PermissionGate permission={PERMISSIONS.OBSERVATIONS.REVIEW}>
                <Tooltip title={t?.workflow?.review ?? 'Review'} arrow>
                  <Button variant='contained' color='info' size='small'
                    startIcon={<i className='ri-mental-health-line' />}
                    onClick={() => setReviewOpen(true)}
                    sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                    {t?.workflow?.review ?? 'Review'}
                  </Button>
                </Tooltip>
              </PermissionGate>
            )}
            {canComplete && (
              <PermissionGate permission={PERMISSIONS.OBSERVATIONS.EDIT}>
                <Tooltip title={t?.workflow?.complete ?? 'Complete'} arrow>
                  <Button variant='contained' color='success' size='small'
                    startIcon={<i className='ri-check-double-line' />}
                    onClick={() => setCompleteOpen(true)}
                    sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                    {t?.workflow?.complete ?? 'Complete'}
                  </Button>
                </Tooltip>
              </PermissionGate>
            )}
            {canClose && (
              <PermissionGate permission={PERMISSIONS.OBSERVATIONS.CLOSE}>
                <Tooltip title={t?.workflow?.close ?? 'Close'} arrow>
                  <Button variant='contained' size='small'
                    startIcon={<i className='ri-lock-line' />}
                    onClick={() => setCloseOpen(true)}
                    sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                    {t?.workflow?.close ?? 'Close'}
                  </Button>
                </Tooltip>
              </PermissionGate>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
        <TabContext value={activeTab}>
          <TabList onChange={(_, v) => setActiveTab(v)} variant='scrollable' scrollButtons='auto'
            sx={{ borderBottom: 1, borderColor: 'divider', px: 1, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.85rem', py: 1.5, px: 2.5, minHeight: 48 } }}
            TabIndicatorProps={{ sx: { bgcolor: 'info.main' } }}>
            <Tab icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className='ri-information-line' style={{ fontSize: 14, color: 'var(--mui-palette-info-main)' }} /></Box>}
              iconPosition='start' label={t?.detail?.tabs?.overview ?? 'Overview'} value='0' />
            <Tab icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'success.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className='ri-timeline-line' style={{ fontSize: 14, color: 'var(--mui-palette-success-main)' }} /></Box>}
              iconPosition='start' label={t?.detail?.tabs?.timeline ?? 'Timeline'} value='1' />
            <Tab icon={<Box sx={{ width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><i className='ri-attachment-line' style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} /></Box>}
              iconPosition='start' label={t?.detail?.tabs?.attachments ?? 'Attachments'} value='2' />
          </TabList>
          <TabPanel value='0' sx={{ px: 3, py: 3 }}>
            <ObservationOverviewContent observation={initialObservation} />
          </TabPanel>
          <TabPanel value='1' sx={{ px: 3, py: 3 }}>
            <ObservationTimeline observation={initialObservation} sessionName={sessionName} />
          </TabPanel>
          <TabPanel value='2' sx={{ px: 3, py: 3 }}>
            <ObservationAttachments observationId={initialObservation.id} initialAttachments={initialAttachments} />
          </TabPanel>
        </TabContext>
      </Paper>

      {/* Dialogs */}
      {initialObservation && (
        <>
          <ObservationReviewDialog
            open={reviewOpen}
            setOpen={setReviewOpen}
            observation={initialObservation}
            ssrUsers={ssrUsers}
            ssrDepartments={ssrDepartments}
            onSuccess={() => handleWorkflowSuccess(t?.review?.success ?? 'Observation reviewed successfully')}
          />
          <ObservationCompleteDialog
            open={completeOpen}
            setOpen={setCompleteOpen}
            observationId={initialObservation.id}
            lang={lang as string}
            onSuccess={() => handleWorkflowSuccess(t?.complete?.success ?? 'Observation completed successfully')}
          />
          <ObservationCloseDialog
            open={closeOpen}
            setOpen={setCloseOpen}
            observationId={initialObservation.id}
            onSuccess={() => handleWorkflowSuccess(t?.closeDialog?.success ?? 'Observation closed successfully')}
          />
        </>
      )}

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {typeof document !== 'undefined' && createPortal(
        <div style={{ display: 'none' }}>
          <ObservationPrintContent
            ref={printRef}
            observation={initialObservation}
            attachments={initialAttachments}
            isAr={isAr}
          />
        </div>,
        document.body
      )}
    </Box>
  )
}

export default ObservationDetail
