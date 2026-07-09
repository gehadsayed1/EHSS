'use client'

import React, { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { useForm } from 'react-hook-form'

import {
  Dialog,
  DialogTitle,
  DialogContent,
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
import { X, User as UserIcon, Building2, Shield, Paperclip, Check, Ban } from 'lucide-react'

// Components
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import DepartmentPicker from '@/components/ssmsComponents/DepartmentPicker'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import BilingualField from '@/components/form/BilingualField'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

// Services & Types
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import {
  assignAuditFindingToUser,
  assignAuditFindingToDepartment,
  completeAuditFinding,
  approveAuditFinding,
  rejectAuditFinding,
  uploadFindingAttachment,
  deleteFindingAttachment
} from '@/services/operations-safety-services/audits'
import { useAuditDetail } from '../AuditDetailContext'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useToast } from '../../useToast'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'
import { normalizeAuditStatusKey } from '../utils/auditStatus'

interface FindingWorkflowDialogProps {
  open: boolean
  onClose: () => void
  finding: AuditFinding | null
  initialTab?: string
  initialSubMode?: 'approve' | 'reject' | null
  refreshFindings?: () => void
}

const FindingWorkflowDialog: React.FC<FindingWorkflowDialogProps> = ({
  open,
  onClose,
  finding,
  initialTab,
  initialSubMode,
  refreshFindings
}) => {
  const theme = useTheme()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { audit } = useAuditDetail()
  const t = useAuditTranslations()
  const wf = (t as { runtimeFindings?: { workflow?: Record<string, string> } })?.runtimeFindings?.workflow || {}
  const { showToast, ToastElement } = useToast()

  const auditStatus = audit ? normalizeAuditStatusKey(audit.status, audit.statusName) : ''
  const isAuditActionsDisabled = auditStatus === 'open' || auditStatus === 'closed'

  const [activeTab, setActiveTab] = useState('details')
  const [loading, setLoading] = useState(false)

  // Assignment state
  const [assignType, setAssignType] = useState<'user' | 'department'>('user')
  const [selectedAssignee, setSelectedAssignee] = useState<any>(null)

  // Completion state
  const { control, getValues, reset } = useForm({
    defaultValues: {
      completionNotes: '',
      completionNotesAr: ''
    }
  })

  const [signature, setSignature] = useState<string>('')
  const [uploadedAttachments, setUploadedAttachments] = useState<string[]>([])
  const [uploadingFile, setUploadingFile] = useState(false)

  // Approval state
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab || 'details')
      reset()
      setSignature('')
      setUploadedAttachments([])
      setRejectionReason('')
    }
  }, [open, initialTab, reset])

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
      refreshFindings?.()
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
      const { completionNotes, completionNotesAr } = getValues()

      await completeAuditFinding(finding.id, {
        findingId: finding.id,
        signature,
        notes: completionNotes,
        notesAr: completionNotesAr,
        attachments: uploadedAttachments
      })
      showToast(wf.completeSuccess || (isAr ? 'تم الإكمال بنجاح' : 'Completed successfully'), 'success')
      refreshFindings?.()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.completeError || (isAr ? 'فشل الإكمال' : 'Completion failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (newFiles: File[] | null) => {
    if (!newFiles || !newFiles.length || !finding) return
    setUploadingFile(true)

    try {
      const fileToUpload = newFiles[newFiles.length - 1]

      const res = await uploadFindingAttachment(finding.id, fileToUpload)

      const newPath =
        res?.filePath || res?.attachmentUrl || res?.attachmentPath || (typeof res === 'string' ? res : null)

      if (newPath) {
        setUploadedAttachments(prev => [...prev, newPath])
      } else if (res?.attachments && Array.isArray(res.attachments)) {
        setUploadedAttachments(res.attachments)
      }

      showToast(isAr ? 'تم رفع الملف بنجاح' : 'File uploaded successfully', 'success')
    } catch (error) {
      showToast(getApiErrorMessage(error, isAr ? 'فشل رفع الملف' : 'Upload failed'), 'error')
    } finally {
      setUploadingFile(false)
    }
  }

  const handleDeleteAttachment = async (path: string) => {
    if (!finding) return

    try {
      await deleteFindingAttachment(finding.id, path)
      setUploadedAttachments(prev => prev.filter(p => p !== path))
      showToast(isAr ? 'تم حذف الملف' : 'File deleted', 'info')
    } catch (error) {
      showToast(getApiErrorMessage(error, isAr ? 'فشل حذف الملف' : 'Delete failed'), 'error')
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
      refreshFindings?.()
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
      refreshFindings?.()
      onClose()
    } catch (error) {
      showToast(getApiErrorMessage(error, wf.rejectError || (isAr ? 'فشل الرفض' : 'Rejection failed')), 'error')
    } finally {
      setLoading(false)
    }
  }

  const isValidCssColor = (color: string | null | undefined): color is string => {
    if (!color) return false

    return /^(#[0-9a-fA-F]{3,8}|rgb[a]?\(|hsl[a]?\(|color\()/.test(color.trim())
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
            <Box
              sx={{
                p: 1.5,
                borderRadius: '12px',
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main'
              }}
            >
              <Shield size={24} />
            </Box>
            <Box>
              <Typography variant='h6' fontWeight={700}>
                {activeTab === 'completion'
                  ? isAr
                    ? 'إكمال الملاحظة'
                    : 'Complete Finding'
                  : activeTab === 'approval'
                    ? initialSubMode === 'approve'
                      ? isAr
                        ? 'اعتماد الملاحظة'
                        : 'Approve Finding'
                      : initialSubMode === 'reject'
                        ? isAr
                          ? 'رفض الملاحظة'
                          : 'Reject Finding'
                        : isAr
                          ? 'سير عمل الملاحظة'
                          : 'Finding Workflow'
                    : wf.title || (isAr ? 'إدارة سير عمل المخالفة' : 'Finding Workflow Management')}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} size='small'>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 0 }}>
          <TabContext value={activeTab}>
            {initialTab !== 'completion' && initialTab !== 'approval' && (
              <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 4 }}>
                <TabList onChange={handleTabChange} sx={{ minHeight: 48 }}>
                  <Tab label={isAr ? 'التفاصيل' : 'Details'} value='details' />
                  {!isAuditActionsDisabled && <Tab label={isAr ? 'الإسناد' : 'Assignment'} value='assignment' />}
                </TabList>
              </Box>
            )}

            <TabPanel value='details' sx={{ p: 4 }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12 }}>
                  <Box
                    sx={{
                      p: 3,
                      borderRadius: '12px',
                      bgcolor: 'action.hover',
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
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
                          bgcolor: alpha(isValidCssColor(finding.statusColor) ? finding.statusColor : '#ccc', 0.1),
                          color: isValidCssColor(finding.statusColor) ? finding.statusColor : '#666',
                          borderColor: alpha(isValidCssColor(finding.statusColor) ? finding.statusColor : '#ccc', 0.2),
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
                    <Typography
                      variant='body2'
                      component='a'
                      href={finding.attachmentUrl}
                      target='_blank'
                      rel='noreferrer'
                    >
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
                <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
                  <Button
                    variant='contained'
                    size='large'
                    disabled={loading || !selectedAssignee}
                    onClick={handleAssign}
                    sx={{ px: 6, borderRadius: '8px' }}
                  >
                    {loading ? <CircularProgress size={24} /> : isAr ? 'تأكيد الإسناد' : 'Confirm Assignment'}
                  </Button>
                </PermissionGate>
              </Box>
            </TabPanel>

            <TabPanel value='completion' sx={{ p: 4 }}>
              <Grid container spacing={4}>
                <Grid size={{ xs: 12 }}>
                  <BilingualField
                    label={isAr ? 'ملاحظات الإكمال' : 'Completion Notes'}
                    enName='completionNotes'
                    arName='completionNotesAr'
                    control={control}
                    multiline
                    rows={3}
                    defaultLang={isAr ? 'ar' : 'en'}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography variant='subtitle2' fontWeight={700} mb={2}>
                    {isAr ? 'المرفقات' : 'Attachments'}
                  </Typography>
                  <FileUploader
                    label={wf.upload || (isAr ? 'رفع ملف' : 'Upload File')}
                    onChange={handleUpload}
                    multiple
                    disabled={uploadingFile}
                    showPreviews={false}
                  />

                  {uploadedAttachments.length > 0 && (
                    <Box sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                      {uploadedAttachments.map((path, idx) => {
                        const fileName = path.split('/').pop() || ''

                        const isImage =
                          /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(fileName) ||
                          /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(path)

                        return (
                          <Box
                            key={idx}
                            sx={{
                              position: 'relative',
                              width: isImage ? 100 : '100%',
                              display: 'flex',
                              flexDirection: isImage ? 'column' : 'row',
                              gap: 1
                            }}
                          >
                            {isImage ? (
                              <Box
                                sx={{
                                  width: 100,
                                  height: 100,
                                  borderRadius: '12px',
                                  overflow: 'hidden',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  bgcolor: 'action.hover',
                                  position: 'relative',
                                  '&:hover .delete-btn': { opacity: 1 }
                                }}
                              >
                                <img
                                  src={
                                    path.startsWith('http')
                                      ? path
                                      : `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api$/, '')}${path.startsWith('/') ? path : `/${path}`}`
                                  }
                                  alt={fileName}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <IconButton
                                  className='delete-btn'
                                  size='small'
                                  color='error'
                                  onClick={() => handleDeleteAttachment(path)}
                                  sx={{
                                    position: 'absolute',
                                    top: 4,
                                    right: 4,
                                    bgcolor: alpha(theme.palette.error.main, 0.8),
                                    color: 'white',
                                    opacity: 0.8,
                                    transition: '0.2s',
                                    '&:hover': { bgcolor: theme.palette.error.main, opacity: 1 }
                                  }}
                                >
                                  <X size={14} />
                                </IconButton>
                              </Box>
                            ) : (
                              <Box
                                sx={{
                                  flex: 1,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  p: 1.5,
                                  borderRadius: '10px',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  bgcolor: 'action.hover'
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, overflow: 'hidden' }}>
                                  <Paperclip size={18} />
                                  <Typography
                                    variant='caption'
                                    fontWeight={600}
                                    sx={{
                                      maxWidth: 240,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {fileName}
                                  </Typography>
                                </Box>
                                <IconButton
                                  size='small'
                                  color='error'
                                  onClick={() => handleDeleteAttachment(path)}
                                  sx={{ p: 0.5 }}
                                >
                                  <X size={16} />
                                </IconButton>
                              </Box>
                            )}
                          </Box>
                        )
                      })}
                    </Box>
                  )}

                  {uploadingFile && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                      <CircularProgress size={16} />
                      <Typography variant='caption'>{isAr ? 'جاري الرفع...' : 'Uploading...'}</Typography>
                    </Box>
                  )}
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
                <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
                  <Button
                    variant='contained'
                    size='large'
                    color='success'
                    disabled={loading || !signature || uploadingFile}
                    onClick={handleComplete}
                    sx={{ px: 6, borderRadius: '8px' }}
                  >
                    {loading ? <CircularProgress size={24} /> : isAr ? 'إرسال للإكمال' : 'Submit Completion'}
                  </Button>
                </PermissionGate>
              </Box>
            </TabPanel>

            <TabPanel value='approval' sx={{ p: 4 }}>
              <Box
                sx={{
                  mb: 4,
                  p: 3,
                  borderRadius: '12px',
                  bgcolor: alpha(theme.palette.info.main, 0.05),
                  border: '1px solid',
                  borderColor: alpha(theme.palette.info.main, 0.1)
                }}
              >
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
                    label={
                      initialSubMode === 'approve'
                        ? isAr
                          ? 'ملاحظات الاعتماد'
                          : 'Approval Notes'
                        : initialSubMode === 'reject'
                          ? isAr
                            ? 'سبب الرفض'
                            : 'Rejection Reason'
                          : isAr
                            ? 'ملاحظات'
                            : 'Notes'
                    }
                    value={rejectionReason}
                    onChange={e => setRejectionReason(e.target.value)}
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
                {(initialSubMode === 'reject' || !initialSubMode) && (
                  <PermissionGate permission={PERMISSIONS.AUDITS.APPROVE}>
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
                  </PermissionGate>
                )}
                {(initialSubMode === 'approve' || !initialSubMode) && (
                  <PermissionGate permission={PERMISSIONS.AUDITS.APPROVE}>
                    <Button
                      variant='contained'
                      size='large'
                      color='success'
                      disabled={loading || !signature}
                      onClick={handleApprove}
                      startIcon={<Check size={18} />}
                      sx={{ px: 6, borderRadius: '8px' }}
                    >
                      {loading ? <CircularProgress size={24} /> : isAr ? 'اعتماد' : 'Approve'}
                    </Button>
                  </PermissionGate>
                )}
              </Box>
            </TabPanel>
          </TabContext>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default FindingWorkflowDialog
