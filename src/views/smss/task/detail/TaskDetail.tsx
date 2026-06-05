'use client'

import { useState, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box, Typography, IconButton, Paper, Button, Tab, Alert, Snackbar, Tooltip
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { ArrowLeft, ArrowRight, ListTodo } from 'lucide-react'

import TaskOverviewContent from './TaskOverviewContent'
import TaskTimeline from './TaskTimeline'
import TaskAttachments from './TaskAttachments'
import TaskStatusBadge from '../list/TaskStatusBadge'
import TaskSourceBadge from '../list/TaskSourceBadge'
import TaskReviewDialog from '../forms/TaskReviewDialog'
import TaskCompleteDialog from '../forms/TaskCompleteDialog'
import TaskApproveDialog from '../forms/TaskApproveDialog'
import type { TaskListItemDTO, AttachmentDTO } from '@/server/queries/taskQueries'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'
import { TaskStatus } from '../constants/taskConstants'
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

  const [activeTab, setActiveTab] = useState('0')

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false, message: '', severity: 'success'
  })

  const [reviewOpen, setReviewOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)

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

  if (!initialTask) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 12, gap: 2 }}>
        <ListTodo size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Task not found'}
        </Typography>
      </Box>
    )
  }

  const status = initialTask.status as TaskStatus
  const canReview = status === TaskStatus.InProgress && !initialTask.assignedToUserId
  const canComplete = status === TaskStatus.InProgress && !!initialTask.assignedToUserId
  const canApprove = status === TaskStatus.Completed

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
              <Typography variant='h5' fontWeight={700}>{initialTask.taskNumber}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <TaskSourceBadge source={initialTask.source} size='small' />
                <TaskStatusBadge status={initialTask.status} statusName={initialTask.statusName} size='small' />
              </Box>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {canReview && (
              <Tooltip title={t?.workflow?.review ?? 'Review & Assign'} arrow>
                <Button variant='contained' color='info' size='small'
                  startIcon={<i className='ri-mental-health-line' />}
                  onClick={() => setReviewOpen(true)}
                  sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                  {t?.workflow?.review ?? 'Review & Assign'}
                </Button>
              </Tooltip>
            )}
            {canComplete && (
              <Tooltip title={t?.workflow?.complete ?? 'Complete'} arrow>
                <Button variant='contained' color='success' size='small'
                  startIcon={<i className='ri-check-double-line' />}
                  onClick={() => setCompleteOpen(true)}
                  sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                  {t?.workflow?.complete ?? 'Complete'}
                </Button>
              </Tooltip>
            )}
            {canApprove && (
              <Tooltip title={t?.workflow?.approve ?? 'Approve'} arrow>
                <Button variant='contained' size='small'
                  startIcon={<i className='ri-check-double-line' />}
                  onClick={() => setApproveOpen(true)}
                  sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}>
                  {t?.workflow?.approve ?? 'Approve'}
                </Button>
              </Tooltip>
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
            <TaskOverviewContent task={initialTask} />
          </TabPanel>
          <TabPanel value='1' sx={{ px: 3, py: 3 }}>
            <TaskTimeline task={initialTask} />
          </TabPanel>
          <TabPanel value='2' sx={{ px: 3, py: 3 }}>
            <TaskAttachments taskId={initialTask.id} initialAttachments={initialAttachments} />
          </TabPanel>
        </TabContext>
      </Paper>

      {/* Dialogs */}
      {initialTask && (
        <>
          <TaskReviewDialog
            open={reviewOpen}
            setOpen={setReviewOpen}
            task={initialTask}
            ssrUsers={ssrUsers}
            ssrDepartments={ssrDepartments}
            onSuccess={() => handleWorkflowSuccess(t?.review?.success ?? 'Task reviewed successfully')}
          />
          <TaskCompleteDialog
            open={completeOpen}
            setOpen={setCompleteOpen}
            taskId={initialTask.id}
            onSuccess={() => handleWorkflowSuccess(t?.complete?.success ?? 'Task completed successfully')}
          />
          <TaskApproveDialog
            open={approveOpen}
            setOpen={setApproveOpen}
            taskId={initialTask.id}
            onSuccess={() => handleWorkflowSuccess(t?.approveDialog?.success ?? 'Task approved successfully')}
          />
        </>
      )}

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default TaskDetail
