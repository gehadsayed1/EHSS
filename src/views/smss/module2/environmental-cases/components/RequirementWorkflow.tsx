'use client'

/**
 * RequirementWorkflow — Single requirement card with all workflow actions.
 *
 * ACTION MAP (all via server actions — no direct axios):
 *   assign    → assignRequirementAction  (admin/specialist)
 *   complete  → completeRequirementAction (assigned employee / admin)
 *   approve   → approveRequirementAction  (manager / admin)
 *   reject    → rejectRequirementAction   (manager / admin)
 *
 * RULES:
 *   - NO direct axios calls
 *   - NO hardcoded endpoints
 *   - All mutations use environmentalActions.ts
 *   - onSuccess is a pure signal () => void
 */

import { useState, useRef } from 'react'
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  CircularProgress,
  FormHelperText,
  Chip,
  Divider,
  IconButton
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, XCircle, User, Calendar, Upload, FileText, X, ShieldCheck } from 'lucide-react'
import { useParams } from 'next/navigation'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import RequirementStatusBadge from './RequirementStatusBadge'
import {
  completeRequirementAction,
  approveRequirementAction,
  rejectRequirementAction
} from '@/server/actions/environmentalActions'
import { uploadRequirementFile } from '@/services/operations-safety-services/environmental'
import type { RequirementType } from '@/services/operations-safety-services/environmental'
import type { RequirementCompleteEvents, RequirementApproveEvents } from '../types/event-contracts'
import { useToast } from '../../useToast'

type DialogMode = 'complete' | 'approve' | 'reject' | null

interface RequirementWorkflowProps {
  requirement: RequirementType
  caseId: string
  onSuccess?: () => void
}

const RequirementWorkflow = ({ requirement: req, caseId, onSuccess }: RequirementWorkflowProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const theme = useTheme()
  const { showToast, ToastElement } = useToast()

  const [dialogMode, setDialogMode] = useState<DialogMode>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Complete form state
  const [signature, setSignature] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [notesAr, setNotesAr] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Reject form state
  const [rejectionReason, setRejectionReason] = useState('')

  const isOpen = req.status === 1
  const isCompleted = req.status === 2
  const isOverdue = req.status === 3
  const canComplete = isOpen || isOverdue
  const canApproveReject = isCompleted

  const openDialog = (mode: DialogMode) => {
    setDialogMode(mode)
    setSignature(null)
    setNotes('')
    setNotesAr('')
    setSelectedFile(null)
    setRejectionReason('')
    setError('')
  }

  const closeDialog = () => {
    if (!submitting) setDialogMode(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0])
  }

  const handleConfirm = async () => {
    setError('')

    if (dialogMode === 'complete') {
      if (!signature) {
        setError(isAr ? 'التوقيع مطلوب' : 'Signature is required')
        return
      }
      setSubmitting(true)
      try {
        let attachment = undefined
        if (selectedFile) {
          const uploaded = await uploadRequirementFile(selectedFile)
          attachment = {
            fileName: uploaded.fileName,
            fileUrl: uploaded.fileUrl,
            fileType: selectedFile.type,
            fileSize: selectedFile.size
          }
        }
        const result = await completeRequirementAction(req.id, caseId, {
          executorSignature: signature,
          notes,
          notesAr,
          attachment
        })
        if (!result.success) {
          showToast(result.error || (isAr ? 'فشل إكمال المتطلب' : 'Failed to complete requirement'), 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(isAr ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 'error')
      } finally {
        setSubmitting(false)
      }
    }

    if (dialogMode === 'approve') {
      if (!signature) {
        setError(isAr ? 'التوقيع مطلوب' : 'Signature is required')
        return
      }
      setSubmitting(true)
      try {
        const result = await approveRequirementAction(req.id, caseId, { approverSignature: signature })
        if (!result.success) {
          showToast(result.error || (isAr ? 'فشل الاعتماد' : 'Failed to approve requirement'), 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(isAr ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 'error')
      } finally {
        setSubmitting(false)
      }
    }

    if (dialogMode === 'reject') {
      if (!rejectionReason.trim()) {
        setError(isAr ? 'سبب الرفض مطلوب' : 'Rejection reason is required')
        return
      }
      setSubmitting(true)
      try {
        const result = await rejectRequirementAction(req.id, caseId, { rejectionReason })
        if (!result.success) {
          showToast(result.error || (isAr ? 'فشل الرفض' : 'Failed to reject requirement'), 'error')
          return
        }
        closeDialog()
        onSuccess?.()
      } catch {
        showToast(isAr ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 'error')
      } finally {
        setSubmitting(false)
      }
    }
  }

  const borderColor = isCompleted
    ? theme.palette.success.main
    : isOverdue
      ? theme.palette.error.main
      : theme.palette.info.main

  return (
    <>
      <Card
        sx={{
          borderLeft: `5px solid ${borderColor}`,
          border: '1px solid',
          borderColor: alpha(borderColor, 0.2),
          transition: 'all 0.2s ease',
          '&:hover': { transform: 'translateY(-2px)', boxShadow: theme.shadows[4] }
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
            <Box sx={{ flex: 1 }}>
              {/* Description */}
              <Typography variant='subtitle1' fontWeight={700} sx={{ mb: 1 }}>
                {isAr ? req.descriptionAr : req.description}
              </Typography>

              {/* Meta row */}
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1.5 }}>
                {(req.assignedToUserName || req.assignedToDepartmentName) && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <User size={13} style={{ opacity: 0.5 }} />
                    <Typography variant='caption' color='text.secondary' fontWeight={600}>
                      {isAr
                        ? req.assignedToUserNameAr ||
                          req.assignedToDepartmentNameAr ||
                          req.assignedToUserName ||
                          req.assignedToDepartmentName
                        : req.assignedToUserName || req.assignedToDepartmentName}
                    </Typography>
                  </Box>
                )}
                {req.dueDate && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Calendar size={13} style={{ opacity: 0.5 }} />
                    <Typography variant='caption' color='text.secondary'>
                      {new Date(req.dueDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* Status */}
              <RequirementStatusBadge
                status={req.status}
                statusName={req.statusName}
                statusNameAr={req.statusNameAr}
                size='small'
              />

              {/* Rejection reason */}
              {req.rejectionReason && (
                <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'error.lighter', borderRadius: '8px' }}>
                  <Typography variant='caption' color='error.dark' fontWeight={600}>
                    {isAr ? 'سبب الرفض: ' : 'Rejection reason: '}
                    {req.rejectionReason}
                  </Typography>
                </Box>
              )}

              {/* Completion notes */}
              {req.notes && isCompleted && (
                <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'success.lighter', borderRadius: '8px' }}>
                  <Typography variant='caption' color='success.dark'>
                    {isAr ? req.notesAr || req.notes : req.notes}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Action buttons */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 130 }}>
              {canComplete && (
                <Button
                  variant='contained'
                  color='info'
                  size='small'
                  startIcon={<CheckCircle size={15} />}
                  onClick={() => openDialog('complete')}
                  sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.78rem' }}
                >
                  {isAr ? 'إكمال' : 'Complete'}
                </Button>
              )}
              {canApproveReject && (
                <>
                  <Button
                    variant='contained'
                    color='success'
                    size='small'
                    startIcon={<ShieldCheck size={15} />}
                    onClick={() => openDialog('approve')}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.78rem' }}
                  >
                    {isAr ? 'اعتماد' : 'Approve'}
                  </Button>
                  <Button
                    variant='outlined'
                    color='error'
                    size='small'
                    startIcon={<XCircle size={15} />}
                    onClick={() => openDialog('reject')}
                    sx={{ borderRadius: '8px', fontWeight: 600, fontSize: '0.78rem' }}
                  >
                    {isAr ? 'رفض' : 'Reject'}
                  </Button>
                </>
              )}
              {req.status === 4 && (
                <Box sx={{ textAlign: 'center', color: 'success.main' }}>
                  <ShieldCheck size={28} />
                  <Typography variant='caption' display='block' fontWeight={700}>
                    {isAr ? 'معتمد' : 'Approved'}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Unified action dialog */}
      <Dialog open={!!dialogMode} onClose={closeDialog} fullWidth maxWidth='sm'>
        <DialogTitle
          sx={{
            fontWeight: 700,
            bgcolor:
              dialogMode === 'reject' ? alpha(theme.palette.error.main, 0.05) : alpha(theme.palette.success.main, 0.05)
          }}
        >
          {dialogMode === 'complete' && (isAr ? 'إكمال المتطلب' : 'Complete Requirement')}
          {dialogMode === 'approve' && (isAr ? 'اعتماد المتطلب' : 'Approve Requirement')}
          {dialogMode === 'reject' && (isAr ? 'رفض المتطلب' : 'Reject Requirement')}
        </DialogTitle>

        <DialogContent dividers sx={{ py: 3 }}>
          {dialogMode === 'complete' && (
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700 }}>
                  {isAr ? 'ملاحظات (عربي)' : 'Notes (Arabic)'}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  value={notesAr}
                  onChange={e => setNotesAr(e.target.value)}
                  placeholder={isAr ? 'أدخل ملاحظاتك...' : 'Enter notes...'}
                  sx={{ '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700 }}>
                  {isAr ? 'ملاحظات (إنجليزي)' : 'Notes (English)'}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder={isAr ? 'أدخل ملاحظاتك...' : 'Enter notes...'}
                  sx={{ '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <input
                  accept='image/*,application/pdf'
                  style={{ display: 'none' }}
                  id='req-file-upload'
                  type='file'
                  onChange={handleFileChange}
                />
                <label htmlFor='req-file-upload'>
                  <Button
                    variant='outlined'
                    component='span'
                    startIcon={<Upload size={16} />}
                    color={selectedFile ? 'success' : 'primary'}
                    size='small'
                  >
                    {selectedFile ? (isAr ? 'تم اختيار الملف' : 'File Selected') : isAr ? 'إرفاق ملف' : 'Attach File'}
                  </Button>
                </label>
                {selectedFile && (
                  <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <FileText size={14} color={theme.palette.success.main} />
                    <Typography variant='caption'>{selectedFile.name}</Typography>
                    <X size={13} style={{ cursor: 'pointer', color: 'red' }} onClick={() => setSelectedFile(null)} />
                  </Box>
                )}
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700, textAlign: 'center' }}>
                  {isAr ? 'التوقيع الرقمي (مطلوب)' : 'Digital Signature (Required)'}
                </Typography>
                <SignaturePadField
                  value={signature}
                  onChange={val => {
                    setSignature(val)
                    setError('')
                  }}
                />
                {error && (
                  <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                    {error}
                  </FormHelperText>
                )}
              </Grid>
            </Grid>
          )}

          {dialogMode === 'approve' && (
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 3 }}>
                {isAr
                  ? 'بوضع توقيعك، تقر بأن المتطلب تم تنفيذه بشكل صحيح.'
                  : 'By signing, you confirm that this requirement was correctly executed.'}
              </Typography>
              <SignaturePadField
                value={signature}
                onChange={val => {
                  setSignature(val)
                  setError('')
                }}
              />
              {error && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>
                  {error}
                </FormHelperText>
              )}
            </Box>
          )}

          {dialogMode === 'reject' && (
            <Box>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                {isAr
                  ? 'يرجى توضيح سبب الرفض حتى يتمكن المنفذ من إعادة التنفيذ.'
                  : 'Please provide a reason so the executor can re-execute the requirement.'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label={isAr ? 'سبب الرفض' : 'Rejection Reason'}
                value={rejectionReason}
                onChange={e => {
                  setRejectionReason(e.target.value)
                  setError('')
                }}
                error={!!error}
                helperText={error}
              />
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={closeDialog} disabled={submitting} color='inherit'>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirm}
            variant='contained'
            color={dialogMode === 'reject' ? 'error' : 'success'}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting
              ? isAr
                ? 'جاري الحفظ...'
                : 'Saving...'
              : dialogMode === 'complete'
                ? isAr
                  ? 'تأكيد الإكمال'
                  : 'Confirm Completion'
                : dialogMode === 'approve'
                  ? isAr
                    ? 'اعتماد'
                    : 'Approve'
                  : isAr
                    ? 'رفض'
                    : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </>
  )
}

export default RequirementWorkflow
