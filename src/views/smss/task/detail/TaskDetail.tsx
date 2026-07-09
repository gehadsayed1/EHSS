'use client'

import { useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'

import { useParams, useRouter, useSearchParams } from 'next/navigation'

import {
  Box, Typography, IconButton, Paper, Tab, Alert, Snackbar
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { ArrowLeft, ArrowRight, ListTodo } from 'lucide-react'

import ExportButton from '@/components/shared/ExportButton'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import TaskPrintContent from './TaskPrintContent'
import TaskOverviewContent from './TaskOverviewContent'
import TaskTimeline from './TaskTimeline'
import TaskAttachments from './TaskAttachments'
import TaskStatusBadge from '../list/TaskStatusBadge'
import TaskSourceBadge from '../list/TaskSourceBadge'
import WorkflowActions from '../components/WorkflowActions'
import TaskReviewDialog from '../forms/TaskReviewDialog'
import TaskCompleteDialog from '../forms/TaskCompleteDialog'
import TaskApproveDialog from '../forms/TaskApproveDialog'
import TaskReassignDialog from '../forms/TaskReassignDialog'
import type { TaskListItemDTO, AttachmentDTO } from '@/server/queries/taskQueries'
import type { WorkflowAction } from '../workflow/taskWorkflowStateMachine'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

interface Props {
  initialTask: TaskListItemDTO | undefined
  initialAttachments?: AttachmentDTO[]
  ssrUsers?: User[]
  ssrDepartments?: Department[]
}

const TaskDetail = ({ initialTask, initialAttachments = [], ssrUsers = [], ssrDepartments = [] }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const router = useRouter()
  const t = useTaskTranslations()
  const searchParams = useSearchParams()

  const [task, setTask] = useState<TaskListItemDTO | undefined>(initialTask)
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? '0')

  const { printRef, isPrinting, isReady, handlePrint } = useDetailPrint({
    fileName: `task-${task?.taskNumber || 'details'}`
  })
  const [printReady, setPrintReady] = useState(false)

  useEffect(() => {
    if (task) setPrintReady(true)
  }, [task])

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const [reviewOpen, setReviewOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)
  const [reassignOpen, setReassignOpen] = useState(false)

  useEffect(() => {
    setTask(initialTask)
  }, [initialTask])

  const showSnackbar = useCallback((message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity })
  }, [])

  const handleWorkflowSuccess = useCallback((msg: string, updatedData?: TaskListItemDTO) => {
    showSnackbar(msg, 'success')

    if (updatedData) {
      setTask(updatedData)
    }
  }, [showSnackbar])

  const handleAction = useCallback((action: WorkflowAction) => {
    switch (action) {
      case 'review': setReviewOpen(true); break
      case 'complete': setCompleteOpen(true); break
      case 'approve': setApproveOpen(true); break
    }
  }, [])

  const taskDetailExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'taskNumber', label: 'Task #', width: 18 },
    { key: (row: any) => row.title || row.titleAr || '-', label: 'Title', width: 25 },
    { key: (row: any) => row.description || row.descriptionAr || '-', label: 'Description', width: 28 },
    { key: 'statusName', label: 'Status', width: 15 },
    { key: 'sourceName', label: 'Source', width: 15 },
    { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
    { key: 'assignedToDepartmentName', label: 'Department', width: 18 },
    { key: 'priority', label: 'Priority', width: 10 },
    { key: 'dueDate', label: 'Due Date', width: 15, format: 'date' as const },
    { key: 'createdByName', label: 'Created By', width: 20 },
    { key: 'createdAt', label: 'Created At', width: 18, format: 'date' as const }
  ]

  const taskTimelineExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'eventType', label: 'Event', width: 22 },
    { key: 'eventDate', label: 'Date', width: 18, format: 'date' as const },
    { key: 'userName', label: 'User', width: 20 }
  ]

  const taskAttachmentExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'fileName', label: 'File Name', width: 30 },
    { key: 'contentType', label: 'Type', width: 15 },
    { key: 'fileSize', label: 'Size', width: 12 },
    { key: 'uploadedByName', label: 'Uploaded By', width: 20 },
    { key: 'createdAt', label: 'Uploaded At', width: 18, format: 'date' as const }
  ]

  const fetchTaskExport = async () => {
    if (!task) return []
    const rows: any[] = []
    const tsk = task

    rows.push({ _section: 'Overview', ...tsk })

    // Timeline derived from date/signature fields
    const timelineEvents: Array<{ eventType: string; eventDate: string | null; userName: string }> = []
    if (tsk.createdAt) timelineEvents.push({ eventType: 'Created', eventDate: tsk.createdAt, userName: tsk.createdByName ?? '-' })
    if (tsk.assignedToUserName) timelineEvents.push({ eventType: 'Assigned', eventDate: tsk.startDate, userName: tsk.assignedToUserName })
    if (tsk.reviewedByName) timelineEvents.push({ eventType: 'Reviewed', eventDate: tsk.updatedAt, userName: tsk.reviewedByName })
    if (tsk.completedByName) timelineEvents.push({ eventType: 'Completed', eventDate: tsk.completedAt, userName: tsk.completedByName })
    if (tsk.approvedByName) timelineEvents.push({ eventType: 'Approved', eventDate: tsk.approvedAt, userName: tsk.approvedByName })
    timelineEvents.forEach((ev) => rows.push({ _section: 'Timeline', ...ev }))

    // Attachments
    ;(initialAttachments ?? []).forEach((att: any) => {
      rows.push({ _section: 'Attachments', ...att })
    })

    return rows
  }

  const taskDetailMergedColumns = [
    ...taskDetailExportColumns,
    ...taskTimelineExportColumns,
    ...taskAttachmentExportColumns
  ]

  if (!task) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <ListTodo size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Task not found'}
        </Typography>
      </Box>
    )
  }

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
              <ListTodo size={26} color='white' />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={700}>{task.taskNumber}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <TaskSourceBadge source={task.source} size='small' />
                <TaskStatusBadge status={task.status} statusName={task.statusName} size='small' />
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <DetailPrintButton
              loading={isPrinting}
              disabled={!printReady || !isReady}
              onClick={handlePrint}
              permission={PERMISSIONS.PRINT.ANY}
            />
            <ExportButton
              fetcher={fetchTaskExport}
              columns={taskDetailMergedColumns}
              filename={`task-${task.taskNumber}-details`}
              sheetName='Task Details'
              title={`Task ${task.taskNumber} - Full Details`}
              langValue={lang as string}
              iconOnly
              buttonLabel='Excel'
              permission={PERMISSIONS.EXPORT.ANY}
            />
            <WorkflowActions
              task={task}
              onReassign={() => setReassignOpen(true)}
              onAction={handleAction}
            />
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
            <TaskOverviewContent task={task} />
          </TabPanel>
          <TabPanel value='1' sx={{ px: 3, py: 3 }}>
            <TaskTimeline task={task} />
          </TabPanel>
          <TabPanel value='2' sx={{ px: 3, py: 3 }}>
            <TaskAttachments taskId={task.id} initialAttachments={initialAttachments} />
          </TabPanel>
        </TabContext>
      </Paper>

      {/* Dialogs */}
      {task && (
        <>
          <TaskReviewDialog
            open={reviewOpen}
            setOpen={setReviewOpen}
            task={task}
            ssrUsers={ssrUsers}
            ssrDepartments={ssrDepartments}
            onSuccess={(data) => handleWorkflowSuccess(t?.review?.success ?? 'Task reviewed successfully', data)}
          />
          <TaskCompleteDialog
            open={completeOpen}
            setOpen={setCompleteOpen}
            taskId={task.id}
            onSuccess={(data) => handleWorkflowSuccess(t?.complete?.success ?? 'Task completed successfully', data)}
          />
          <TaskApproveDialog
            open={approveOpen}
            setOpen={setApproveOpen}
            taskId={task.id}
            onSuccess={(data) => handleWorkflowSuccess(t?.approveDialog?.success ?? 'Task approved successfully', data)}
          />
          <TaskReassignDialog
            open={reassignOpen}
            setOpen={setReassignOpen}
            taskId={task.id}
            currentAssigneeId={task.assignedToUserId}
            currentDepartmentId={task.assignedToDepartmentId}
            ssrUsers={ssrUsers}
            ssrDepartments={ssrDepartments}
            onSuccess={(data) => handleWorkflowSuccess(t?.reassignDialog?.success ?? 'Task reassigned successfully', data)}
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
          <TaskPrintContent
            ref={printRef}
            task={task}
            attachments={initialAttachments}
            isAr={isAr}
          />
        </div>,
        document.body
      )}
    </Box>
  )
}

export default TaskDetail
