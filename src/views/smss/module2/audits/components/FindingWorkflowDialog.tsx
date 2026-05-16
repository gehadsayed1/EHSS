'use client'

import React, { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  TextField,
  Chip,
  alpha,
  useTheme,
  CircularProgress,
  IconButton,
  Divider,
  Stack,
  Tab
} from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import {
  X,
  User as UserIcon,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  FileText,
  MessageSquare,
  Paperclip,
  Check,
  Ban
} from 'lucide-react'

// Components
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import DepartmentPicker from '@/components/ssmsComponents/DepartmentPicker'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import FileUploader from '@/components/ssmsComponents/FileUploader'

// Services & Types
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import {
  assignAuditFindingToUser,
  assignAuditFindingToDepartment,
  completeAuditFinding,
  approveAuditFinding,
  rejectAuditFinding
} from '@/services/operations-safety-services/audits'
import { useAuditDetail } from '../AuditDetailContext'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useToast } from '../../useToast'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'

interface FindingWorkflowDialogProps {
  open: boolean
  onClose: () => void
  finding: AuditFinding | null
}

const FindingWorkflowDialog: React.FC<FindingWorkflowDialogProps> = ({ open, onClose, finding }) => {
  const theme = useTheme()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { refreshFindings } = useAuditDetail()
  const t = useAuditTranslations()
  const wf = (t as { runtimeFindings?: { workflow?: Record<string, string> } })?.runtimeFindings?.workflow || {}
  const { showToast, ToastElement } = useToast()

  const [activeTab, setActiveTab] = useState('details')
  const [loading, setLoading] = useState(false)

  // Assignment state
  const [assignType, setAssignType] = useState<'user' | 'department'>('user')
  const [selectedAssignee, setSelectedAssignee] = useState<any>(null)

  // Completion state
  const [completionNotes, setCompletionNotes] = useState('')
  const [completionNotesAr, setCompletionNotesAr] = useState('')
  const [signature, setSignature] = useState<string>('')
  const [attachments, setAttachments] = useState<string[]>([])

  // Approval state
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    if (finding) {
      if (finding.assignedToUserId) {
        setAssignType('user')
        setSelectedAssignee(finding.assignedToUserId)
      } else if (finding.assignedToDepartmentId) {
        setAssignType('department')
        setSelectedAssignee(finding.assignedToDepartmentId)
      } else {
        setSelectedAssignee(null)
      }
    }
  }, [finding])

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
  }

  const handleAssign = async () => {
    if (!finding || !selectedAssignee || finding.isTemplateSnapshot) return
    setLoading(true)

    try {
      const assigneeId = typeof selectedAssignee === 'object' ? selectedAssignee.id : selectedAssignee

      if (assignType === 'user') {
        await assignAuditFindingToUser(finding.id, assigneeId)
      } else {
        await assignAuditFindingToDepartment(finding.id, assigneeId)
      }

      showToast(wf.assignSuccess || (isAr ? 'تم الإسناد بنجاح' : 'Assigned successfully'), 'success')
      refreshFindings()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.assignError || (isAr ? 'فشل الإسناد' : 'Assignment failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    if (!finding || !signature) return
    setLoading(true)

    try {
      await completeAuditFinding(finding.id, {
        findingId: finding.id,
        signature,
        notes: completionNotes,
        notesAr: completionNotesAr,
        attachments
      })
      showToast(wf.completeSuccess || (isAr ? 'تم الإكمال بنجاح' : 'Completed successfully'), 'success')
      refreshFindings()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.completeError || (isAr ? 'فشل الإكمال' : 'Completion failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!finding || !signature) return
    setLoading(true)

    try {
      await approveAuditFinding(finding.id, {
        findingId: finding.id,
        signature
      })
      showToast(wf.approveSuccess || (isAr ? 'تم الاعتماد بنجاح' : 'Approved successfully'), 'success')
      refreshFindings()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.approveError || (isAr ? 'فشل الاعتماد' : 'Approval failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    if (!finding || !rejectionReason) return
    setLoading(true)

    try {
      await rejectAuditFinding(finding.id, {
        findingId: finding.id,
        reason: rejectionReason
      })
      showToast(wf.rejectSuccess || (isAr ? 'تم الرفض' : 'Rejected'), 'success')
      refreshFindings()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.rejectError || (isAr ? 'فشل الرفض' : 'Rejection failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!finding) return null

  const statusLabel = isAr ? finding.statusNameAr || finding.statusName : finding.statusName

  return (
    <>
    {ToastElement}
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='md'
      sx={{ '& .MuiDialog-paper': { borderRadius: '16px' } }}
    >
      <DialogTitle sx={{ p: 4, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            p: 1.5,
            borderRadius: '12px',
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main'
          }}>
            <Shield size={24} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {wf.title || (isAr ? 'إدارة سير عمل المخالفة' : 'Finding Workflow Management')}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              ID: {finding.id.substring(0, 8)}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size='small'>
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <TabContext value={activeTab}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 4 }}>
            <TabList onChange={handleTabChange} sx={{ minHeight: 48 }}>
              <Tab label={isAr ? 'التفاصيل' : 'Details'} value='details' />
              <Tab label={isAr ? 'الإسناد' : 'Assignment'} value='assignment' />
              <Tab label={isAr ? 'الإكمال' : 'Completion'} value='completion' />
              <Tab label={isAr ? 'الاعتماد' : 'Approval'} value='approval' />
            </TabList>
          </Box>

          <TabPanel value='details' sx={{ p: 4 }}>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 3, borderRadius: '12px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant='subtitle2' color='primary' fontWeight={700} gutterBottom>
                    {isAr ? 'المخالفة' : 'Finding'}
                  </Typography>
                  <Typography variant='body1' fontWeight={500}>
                    {isAr ? finding.findingAr || finding.finding : finding.finding}
                  </Typography>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant='subtitle2' color='primary' fontWeight={700} gutterBottom>
                    {isAr ? 'التوصية' : 'Recommendation'}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {isAr ? finding.recommendationAr || finding.recommendation : finding.recommendation}
                  </Typography>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {isAr ? 'الحالة الحالية' : 'Current Status'}
                    </Typography>
                    <Chip
                      label={statusLabel}
                      size='small'
                      sx={{
                        mt: 0.5,
                        fontWeight: 600,
                        bgcolor: alpha(finding.statusColor || '#ccc', 0.1),
                        color: finding.statusColor || '#666',
                        borderColor: alpha(finding.statusColor || '#ccc', 0.2),
                        border: '1px solid'
                      }}
                    />
                  </Box>
                  <Box>
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
                    </Typography>
                    <Typography variant='body2' fontWeight={600}>
                      {finding.dueDate ? new Date(finding.dueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US') : '—'}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {isAr ? 'المسؤول الحالي' : 'Current Assignee'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <UserIcon size={16} />
                      <Typography variant='body2' fontWeight={600}>
                        {finding.assignedToUserName || (isAr ? 'غير معين' : 'Unassigned')}
                      </Typography>
                    </Box>
                  </Box>
                  <Box>
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {isAr ? 'القسم' : 'Department'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      <Building2 size={16} />
                      <Typography variant='body2' fontWeight={600}>
                        {finding.assignedToDepartmentName || '—'}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Grid>

              {(finding.note || finding.noteAr) && (
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ p: 2, borderRadius: '12px', bgcolor: 'action.hover' }}>
                    <Typography variant='subtitle2' fontWeight={700} gutterBottom>
                      {wf.notes || (isAr ? 'ملاحظات' : 'Notes')}
                    </Typography>
                    <Typography variant='body2'>
                      {isAr ? finding.noteAr || finding.note : finding.note || finding.noteAr}
                    </Typography>
                  </Box>
                </Grid>
              )}

              {finding.attachmentUrl && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant='caption' color='text.secondary'>
                    {wf.attachment || (isAr ? 'مرفق' : 'Attachment')}
                  </Typography>
                  <Typography variant='body2' component='a' href={finding.attachmentUrl} target='_blank' rel='noreferrer'>
                    {finding.attachmentUrl}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </TabPanel>

          <TabPanel value='assignment' sx={{ p: 4 }}>
            <Typography variant='subtitle1' fontWeight={700} mb={3}>
              {isAr ? 'إسناد المخالفة لمسؤول أو قسم' : 'Assign Finding to User or Department'}
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
              <Button
                variant={assignType === 'user' ? 'contained' : 'outlined'}
                onClick={() => setAssignType('user')}
                startIcon={<UserIcon size={18} />}
                sx={{ borderRadius: '8px' }}
              >
                {isAr ? 'موظف' : 'User'}
              </Button>
              <Button
                variant={assignType === 'department' ? 'contained' : 'outlined'}
                onClick={() => setAssignType('department')}
                startIcon={<Building2 size={18} />}
                sx={{ borderRadius: '8px' }}
              >
                {isAr ? 'قسم' : 'Department'}
              </Button>
            </Box>

            {assignType === 'user' ? (
              <UserAutocomplete
                label={isAr ? 'اختر المسؤول' : 'Select Assignee'}
                value={selectedAssignee}
                onChange={setSelectedAssignee}
              />
            ) : (
              <DepartmentPicker
                label={isAr ? 'اختر القسم' : 'Select Department'}
                value={selectedAssignee}
                onChange={setSelectedAssignee}
                locale={isAr ? 'ar' : 'en'}
              />
            )}

            <Box sx={{ mt: 6, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant='contained'
                size='large'
                disabled={loading || !selectedAssignee}
                onClick={handleAssign}
                sx={{ px: 6, borderRadius: '8px' }}
              >
                {loading ? <CircularProgress size={24} /> : (isAr ? 'تأكيد الإسناد' : 'Confirm Assignment')}
              </Button>
            </Box>
          </TabPanel>

          <TabPanel value='completion' sx={{ p: 4 }}>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='subtitle2' fontWeight={700} mb={1}>
                  {isAr ? 'ملاحظات الإكمال (بالعربية)' : 'Completion Notes (Arabic)'}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={completionNotesAr}
                  onChange={(e) => setCompletionNotesAr(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant='subtitle2' fontWeight={700} mb={1}>
                  {isAr ? 'ملاحظات الإكمال (بالإنجليزية)' : 'Completion Notes (English)'}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Typography variant='subtitle2' fontWeight={700} mb={2}>
                  {isAr ? 'المرفقات' : 'Attachments'}
                </Typography>
                <FileUploader />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 2 }} />
                <Typography variant='subtitle2' fontWeight={700} mb={2} textAlign='center'>
                  {isAr ? 'التوقيع الرقمي مطلوب' : 'Digital Signature Required'}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <SignaturePadField value={signature} onChange={setSignature} />
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ mt: 6, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                variant='contained'
                size='large'
                color='success'
                disabled={loading || !signature}
                onClick={handleComplete}
                sx={{ px: 6, borderRadius: '8px' }}
              >
                {loading ? <CircularProgress size={24} /> : (isAr ? 'إرسال للإكمال' : 'Submit Completion')}
              </Button>
            </Box>
          </TabPanel>

          <TabPanel value='approval' sx={{ p: 4 }}>
            <Typography variant='subtitle1' fontWeight={700} mb={3}>
              {isAr ? 'اعتماد أو رفض المخالفة' : 'Approve or Reject Finding'}
            </Typography>

            <Box sx={{ mb: 4, p: 3, borderRadius: '12px', bgcolor: alpha(theme.palette.info.main, 0.05), border: '1px solid', borderColor: alpha(theme.palette.info.main, 0.1) }}>
              <Typography variant='subtitle2' fontWeight={700} gutterBottom>
                {isAr ? 'ملاحظات المنفذ' : 'Executor Notes'}
              </Typography>
              <Typography variant='body2'>
                {isAr
                  ? finding.noteAr || finding.note || 'لا توجد ملاحظات'
                  : finding.note || finding.noteAr || 'No notes provided'}
              </Typography>
            </Box>

            <Grid container spacing={4}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label={isAr ? 'سبب الرفض (إلزامي في حالة الرفض)' : 'Rejection Reason (Required for rejection)'}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Divider sx={{ my: 2 }} />
                <Typography variant='subtitle2' fontWeight={700} mb={2} textAlign='center'>
                  {isAr ? 'توقيع المعتمد' : 'Approver Signature'}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <SignaturePadField value={signature} onChange={setSignature} />
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ mt: 6, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                variant='outlined'
                size='large'
                color='error'
                disabled={loading || !rejectionReason}
                onClick={handleReject}
                startIcon={<Ban size={18} />}
                sx={{ px: 6, borderRadius: '8px' }}
              >
                {isAr ? 'رفض' : 'Reject'}
              </Button>
              <Button
                variant='contained'
                size='large'
                color='success'
                disabled={loading || !signature}
                onClick={handleApprove}
                startIcon={<Check size={18} />}
                sx={{ px: 6, borderRadius: '8px' }}
              >
                {loading ? <CircularProgress size={24} /> : (isAr ? 'اعتماد' : 'Approve')}
              </Button>
            </Box>
          </TabPanel>
        </TabContext>
      </DialogContent>
    </Dialog>
    </>
  )
}

export default FindingWorkflowDialog
