'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import { useParams } from 'next/navigation'

import { useSession } from 'next-auth/react'

import {
  Card,
  Grid,
  Button,
  Divider,
  Typography,
  CardContent,
  Chip,
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormHelperText,
  IconButton,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, XCircle, User, Users, Calendar, ShieldCheck, Lock, ClipboardCheck, X, CloudUpload, FileText } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type {
  FindingType,
  InspectionDataType,
  UserType,
  DepartmentType
} from '@/services/operations-safety-services/inspections'
import {
  getInspectionFindings,
  findingCorrectApprove,
  findingCorrectReject,
  inspectionClose,
  findingUserAssigning,
  findingDepartmentAssigning,
  getUsers,
  getDepartments,
  findingComplete,
  InspectionsUpload
} from '@/services/operations-safety-services/inspections'
import { useToast } from '../../useToast'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import type { SafetyManagerEvents } from '../types/event-contracts'

// أضفت inspectionData و onSuccess للـ Props
const SafetyManager = ({
  inspectionId,
  inspectionData,
  onSuccess
}: {
  inspectionId: string
  inspectionData: InspectionDataType
  onSuccess?: SafetyManagerEvents['onSuccess'] // Strict event contract
}) => {
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'
  const t = useInspectionTranslations()

  const { showToast, ToastElement } = useToast()
  const { data: session } = useSession()
  const adminUserId = session?.user?.id
  const theme = useTheme()
  const [allFindings, setAllFindings] = useState<FindingType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // حالات التحكم في النافذة المنبثقة
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedFinding, setSelectedFinding] = useState<FindingType | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'final_close' | null>(null)

  const [reason, setReason] = useState('')
  const [signature, setSignature] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fetchError, setFetchError] = useState<string | null>(null) // حالة خطأ الجلب

  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const [users, setUsers] = useState<UserType[]>([])
  const [departments, setDepartments] = useState<DepartmentType[]>([])
  const [assignDialog, setAssignDialog] = useState<{ findingId: string; type: 'User' | 'Department'; selectedId: string } | null>(null)
  const [assigning, setAssigning] = useState(false)

  const [completeDialog, setCompleteDialog] = useState<FindingType | null>(null)
  const [completeNote, setCompleteNote] = useState('')
  const [completeNoteAr, setCompleteNoteAr] = useState('')
  const [completeFile, setCompleteFile] = useState<File | null>(null)
  const [completeSignature, setCompleteSignature] = useState<any>(null)
  const [completing, setCompleting] = useState(false)

  const loadData = useCallback(
    async (isSilent = false) => {
      // لا تشغل اللودينغ الكبير إذا كان الجلب "صامتاً"
      if (!isSilent) setLoading(true)
      setFetchError(null)

      try {
        const [findingsRes, usersRes] = await Promise.all([
          getInspectionFindings(inspectionId),
          getUsers()
        ])

        setAllFindings(findingsRes)
        setUsers(usersRes || [])

        try {
          const deptsRes = await getDepartments()
          setDepartments(deptsRes || [])
        } catch {
          setDepartments([])
        }
      } catch (error) {
        // Surface fetch error to the user
        setFetchError(t?.safetyManager?.fetchError ?? 'Failed To Fetch Updated Finding data. Please Try Again.')
      } finally {
        if (!isSilent) setLoading(false)
      }
    },
    [inspectionId]
  )

  useEffect(() => {
    loadData()
  }, [loadData])

  // --- الإحصائيات (جديد) ---
  const totalCount = allFindings.length
  const approvedCount = allFindings.filter(f => f.approvedAt).length
  const pendingCount = allFindings.filter(f => f.completedAt && !f.approvedAt).length

  const completionRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0

  // عرض جميع المخالفات — غير معينة (1), قيد التنفيذ (2), مكتملة (3/4), معتمدة (4+approvedAt)
  const displayFindings = allFindings.filter(f =>
    f.correctiveStatus === 1 || f.correctiveStatus === 2 || f.correctiveStatus === 3 || f.correctiveStatus === 4
  )

  // هل جميع المخالفات تم اعتمادها حقاً؟
  const isAllApproved = allFindings.length > 0 && allFindings.every(f => f.approvedAt)

  // هل التفتيش مغلق نهائياً؟
  const isInspectionClosed = inspectionData?.status === 4

  const handleOpenDialog = (finding: FindingType | null, type: 'approve' | 'reject' | 'final_close') => {
    setSelectedFinding(finding)
    setActionType(type)
    setReason('')
    setSignature(null)
    setError('')
    setDialogOpen(true)
  }

  const handleConfirmAction = async () => {
    // ... التحققات الأولية (Validation) كما هي ...

    setSubmitting(true)

    try {
      if (actionType === 'approve' && selectedFinding) {
        await findingCorrectApprove(selectedFinding.id, signature)

        // ✅ Event emission ONLY
        setDialogOpen(false)
        onSuccess?.() // Emit event only
        await loadData(true) // Local data refresh
      } else if (actionType === 'reject' && selectedFinding) {
        await findingCorrectReject(selectedFinding.id, reason)

        // ✅ Event emission ONLY
        setDialogOpen(false)
        onSuccess?.() // Emit event only
        await loadData(true) // Local data refresh
      } else if (actionType === 'final_close') {
        await inspectionClose(inspectionId, signature)

        // ⚠️ Event emission ONLY
        await onSuccess?.() // Emit event only
        await loadData(false) // Local data refresh
        setDialogOpen(false)
      }
    } catch (err: any) {
      // في حال الفشل: يبقى الديالوج مفتوحاً ويظهر التنبيه
      showToast(t?.messages?.actionFailed || 'Operation failed, please try again', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenPreview = (url: string) => setPreviewImage(url)
  const handleClosePreview = () => setPreviewImage(null)

  if (loading) {
    return (
      <Box sx={{ p: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CircularProgress size={50} />
        <Typography sx={{ mt: 2 }}>
          {t?.safetyManager?.loadingFindings ?? 'Checking The Status Of Findings...'}
        </Typography>
      </Box>
    )
  }

  if (fetchError) {
    return (
      <Box sx={{ p: 10, textAlign: 'center' }}>
        <XCircle size={48} color={theme.palette.error.main} />
        <Typography variant='h6' sx={{ mt: 2, mb: 3 }}>
          {fetchError}
        </Typography>
        <Button
          variant='outlined'
          onClick={async () => {
            try {
              onSuccess?.()
              await loadData()
            } catch (updateErr) {
              showToast(t?.messages?.uploadError ?? 'Error occurred during upload', 'error')
            }
          }}
        >
          {t?.common?.retry ?? 'Retry Fetching'}
        </Button>
      </Box>
    )
  }

  // --- سيناريو 1: التفتيش مغلق مسبقاً ---
  if (isInspectionClosed) {
    return (
      <Card
        sx={{
          p: 8,
          textAlign: 'center',
          bgcolor: alpha(theme.palette.success.main, 0.02),
          border: '1px solid',
          borderColor: 'success.light'
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <ShieldCheck size={64} color={theme.palette.success.main} />
          <Box>
            <Typography variant='h5' sx={{ color: 'success.main', mb: 1 }}>
              {t?.messages?.closed || 'Inspection closed successfully'}
            </Typography>

            <Typography variant='body1' color='text.secondary'>
              {t?.findings?.correctiveActions?.completed || 'All corrective actions have been reviewed and approved.'}
            </Typography>
          </Box>
        </Box>
      </Card>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: -3 }}>
        <Box>
          <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
            {t?.safetyManager?.sectionTitle ?? 'Review And Approve Findings'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.safetyManager?.sectionSubtitle ?? 'Managing Completed Findings And Closing The Inspection file.'}
          </Typography>
        </Box>
      </Box>

      {/* Stats section */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          {
            label: t?.safetyManager?.stats?.totalFindings ?? 'Total Findings',
            count: totalCount,
            icon: <Users size={28} />,
            color: theme.palette.primary.main,
            bgColor: alpha(theme.palette.primary.main, 0.08)
          },
          {
            label: t?.safetyManager?.stats?.approved ?? 'Approved',
            count: approvedCount,
            icon: <CheckCircle size={28} />,
            color: theme.palette.success.main,
            bgColor: alpha(theme.palette.success.main, 0.08)
          },
          {
            label: t?.safetyManager?.stats?.waitingReview ?? 'Waiting For Review',
            count: pendingCount,
            icon: <ClipboardCheck size={28} />,
            color: theme.palette.info.main,
            bgColor: alpha(theme.palette.info.main, 0.08)
          },
          {
            label: t?.safetyManager?.stats?.completionRate ?? 'Completion Rate',
            count: `${completionRate}%`,
            icon: <ShieldCheck size={28} />,
            color: theme.palette.warning.main,
            bgColor: alpha(theme.palette.warning.main, 0.08)
          }
        ].map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card
              sx={{
                p: 4,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                minHeight: '120px',
                transition: 'all 0.3s ease',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: theme.shadows[4] },
                border: '1px solid',
                borderColor: alpha(stat.color, 0.1)
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    borderRadius: '12px',
                    color: stat.color,
                    bgcolor: stat.bgColor
                  }}
                >
                  {stat.icon}
                </Box>
                <Box>
                  <Typography variant='body2' sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {stat.label}
                  </Typography>
                  <Typography variant='h5' sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {stat.count}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: '4px',
                  bgcolor: stat.color
                }}
              />
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Ready to close / empty / findings list */}
      {isAllApproved ? (
        <Card
          sx={{
            p: 8,
            textAlign: 'center',
            border: '2px dashed',
            borderColor: 'primary.main',
            bgcolor: alpha(theme.palette.primary.main, 0.02)
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <ClipboardCheck size={50} color={theme.palette.primary.main} />
            <Box>
              <Typography variant='h6' sx={{ fontWeight: 700, mb: 1 }}>
                {t?.safetyManager?.readyToClose ?? 'Ready For Final Closing'}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {t?.safetyManager?.readyToCloseDesc ??
                  'All Individual Findings Were Approved. Please Click The Button Below To Close The Entire Inspection File.'}
              </Typography>
                <Button
                  variant='contained'
                  size='large'
                  startIcon={<Lock size={20} />}
                  onClick={() => handleOpenDialog(null, 'final_close')}
                  sx={{ px: 10 }}
                >
                  {t?.safetyManager?.closeButton ?? 'Close Inspection Permanently'}
                </Button>
            </Box>
          </Box>
        </Card>
      ) : displayFindings.length === 0 ? (
        <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color='text.secondary'>
            {t?.safetyManager?.noFindingsAwaiting ?? 'There Are No Completed Findings Currently Awaiting Your Review'}
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {displayFindings.map(finding => {
            const isApproved = !!finding.approvedAt

            return (
              <Grid size={{ xs: 12 }} spacing={5} key={finding.id}>
                <Card
                  sx={{
                    borderRight: `6px solid ${isApproved ? theme.palette.success.main : theme.palette.info.main}`,
                    boxShadow: isApproved ? theme.shadows[1] : theme.shadows[8],

                    // opacity: isApproved ? 0.9 : 1,
                    border: '2px solid',
                    borderColor: isApproved
                      ? alpha(theme.palette.success.main, 0.2)
                      : alpha(theme.palette.primary.main, 0.2)
                  }}
                >
                  <CardContent sx={{ position: 'relative' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
                            {finding.descriptionAr}
                          </Typography>
                          {isApproved && (
                            <Chip
                              label={t?.safetyManager?.approvedChip ?? 'Approved'}
                              size='small'
                              color='success'
                              icon={<CheckCircle size={14} />}
                            />
                          )}
                        </Box>
                        <Typography variant='body2' sx={{ mb: 2 }}>
                          <strong>{t?.safetyManager?.requiredCorrection ?? 'Required Correction'}:</strong>{' '}
                          {isAr ? finding.correctiveActionAr : finding.correctiveAction}
                        </Typography>

                        <Typography variant='body2' sx={{ mb: 2 }}>
                          <strong>{t?.safetyManager?.correctionNotes ?? 'Correction Notes'}:</strong>{' '}
                          {isAr ? finding.completionNoteAr : finding.completionNote}
                        </Typography>

                        {finding.completionAttachment?.fileUrl && (
                          <img
                            src={finding.completionAttachment?.fileUrl}
                            alt='Result'
                            className='w-32 h-32 my-5 object-cover rounded-md border cursor-pointer hover:opacity-80 transition-opacity'
                            onClick={() =>
                              finding.completionAttachment?.fileUrl &&
                              handleOpenPreview(finding.completionAttachment?.fileUrl)
                            }
                          />
                        )}

                        <Box sx={{ display: 'flex', gap: 3 }}>
                          <Typography
                            variant='caption'
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              fontWeight: 600,
                              color: 'text.secondary'
                            }}
                          >
                            <User size={14} /> {finding.assignedToUserName}
                          </Typography>
                          {finding.completedAt && (
                            <Typography
                              variant='caption'
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                fontWeight: 600,
                                color: 'text.secondary'
                              }}
                            >
                              <Calendar size={14} />{' '}
                              {new Date(finding.completedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-EG')}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          gap: 3,
                          minWidth: '140px'
                        }}
                      >
                        {finding.correctiveStatus === 1 ? (
                          <Button
                            variant='contained'
                            color='primary'
                            startIcon={<User size={18} />}
                            onClick={() =>
                              setAssignDialog({ findingId: finding.id, type: 'User', selectedId: '' })
                            }
                          >
                            {t?.safetyManager?.assignButton ?? 'Assign'}
                          </Button>
                        ) : finding.correctiveStatus === 2 ? (
                          <Button
                            variant='contained'
                            color='warning'
                            startIcon={<CheckCircle size={18} />}
                            onClick={() => {
                              setCompleteDialog(finding)
                              setCompleteNote('')
                              setCompleteNoteAr('')
                              setCompleteFile(null)
                              setCompleteSignature(null)
                            }}
                          >
                            {t?.safetyManager?.markComplete ?? 'Mark Complete'}
                          </Button>
                        ) : finding.approvedAt ? (
                          <Box
                            sx={{
                              textAlign: 'center',
                              color: 'success.main',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center'
                            }}
                          >
                            <ShieldCheck size={32} />
                            <Typography variant='caption' sx={{ mt: 1, fontWeight: 'bold' }}>
                              {t?.safetyManager?.approvedLabel ?? 'Approved'}
                            </Typography>
                          </Box>
                        ) : (
                          <>
                              <Button
                                variant='contained'
                                color='success'
                                startIcon={<CheckCircle size={18} />}
                                onClick={() => handleOpenDialog(finding, 'approve')}
                              >
                                {t?.safetyManager?.approveButton ?? 'Approve'}
                              </Button>
                            <Button
                              variant='outlined'
                              color='error'
                              startIcon={<XCircle size={18} />}
                              onClick={() => handleOpenDialog(finding, 'reject')}
                            >
                              {t?.safetyManager?.rejectButton ?? 'Reject'}
                            </Button>
                          </>
                        )}
                      </Box>
                      <Box
                        sx={{
                          position: 'absolute',
                          right: 0,
                          top: 0,
                          bottom: 0,
                          width: '5px',
                          bgcolor: isApproved
                            ? alpha(theme.palette.success.main, 1)
                            : alpha(theme.palette.primary.main, 1)
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}{' '}
        </Grid>
      )}

      {/* Unified action dialog */}
      <Dialog open={dialogOpen} onClose={() => !submitting && setDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            bgcolor:
              actionType === 'reject' ? alpha(theme.palette.error.main, 0.05) : alpha(theme.palette.success.main, 0.05)
          }}
        >
          {actionType === 'approve'
            ? (t?.safetyManager?.dialogApproveTitle ?? 'Approve Finding Correction')
            : actionType === 'reject'
              ? (t?.safetyManager?.dialogRejectTitle ?? 'Reject Correction')
              : (t?.safetyManager?.dialogCloseTitle ?? 'Final Inspection Closing')}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 4 }}>
          {actionType === 'reject' ? (
            <TextField
              fullWidth
              multiline
              rows={4}
              label={t?.safetyManager?.rejectReasonLabel ?? 'Reject Reason'}
              value={reason}
              onChange={e => {
                setReason(e.target.value)
                setError('')
              }}
              error={!!error}
              helperText={error}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '0px !important',
                  '& fieldset': {
                    borderRadius: '0px !important'
                  }
                },
                '& .MuiFilledInput-root': {
                  borderRadius: '3px !important'
                }
              }}
            />
          ) : (
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 3 }}>
                {actionType === 'final_close'
                  ? (t?.safetyManager?.signatureConfirmClose ??
                    'Please Sign Below To Confirm The Final Inspection Closing And Compliance.')
                  : (t?.safetyManager?.signatureConfirmApprove ??
                    'By Providing Your Signature, You Acknowledge That The Correction Was Correctly Implemented And Approved.')}
              </Typography>
              <SignaturePadField
                value={signature}
                onChange={val => {
                  setSignature(val)
                  setError('')
                }}
              />
              {error && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 2.5 }}>
                  {error}
                </FormHelperText>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, mt: 2.7 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={submitting}>
            {t?.safetyManager?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant='contained'
            color={actionType === 'reject' ? 'error' : 'success'}
            disabled={submitting}
            sx={{ display: 'flex', gap: 2 }}
          >
            {submitting ? (t?.safetyManager?.saving ?? 'Saving...') : (t?.safetyManager?.save ?? 'Save')}
            {submitting && <CircularProgress size={24} color='inherit' />}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign dialog */}
      <Dialog open={!!assignDialog} onClose={() => !assigning && setAssignDialog(null)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {t?.safetyManager?.assignTitle ?? 'Assign Finding'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 4 }}>
          {assignDialog && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <FormControl>
                <FormLabel>{t?.safetyManager?.assignType ?? 'Assign To'}</FormLabel>
                <RadioGroup
                  row
                  value={assignDialog.type}
                  onChange={(e) =>
                    setAssignDialog({ ...assignDialog, type: e.target.value as 'User' | 'Department', selectedId: '' })
                  }
                >
                  <FormControlLabel value='User' control={<Radio />} label={t?.safetyManager?.user ?? 'User'} />
                  <FormControlLabel value='Department' control={<Radio />} label={t?.safetyManager?.department ?? 'Department'} />
                </RadioGroup>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>
                  {assignDialog.type === 'User'
                    ? (t?.safetyManager?.selectUser ?? 'Select User')
                    : (t?.safetyManager?.selectDepartment ?? 'Select Department')}
                </InputLabel>
                <Select
                  value={assignDialog.selectedId}
                  label={assignDialog.type === 'User' ? 'Select User' : 'Select Department'}
                  onChange={(e) => setAssignDialog({ ...assignDialog, selectedId: e.target.value })}
                >
                  {assignDialog.type === 'User'
                    ? users.map((u) => (
                        <MenuItem key={u.id} value={u.id}>
                          {isAr ? u.fullNameAr || u.fullName : u.fullName}
                        </MenuItem>
                      ))
                    : departments.map((d) => (
                        <MenuItem key={d.id} value={d.id}>
                          {isAr ? d.nameAr || d.name : d.name}
                        </MenuItem>
                      ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, mt: 2.7 }}>
          <Button onClick={() => setAssignDialog(null)} disabled={assigning}>
            {t?.safetyManager?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            disabled={assigning || !assignDialog?.selectedId}
            onClick={async () => {
              if (!assignDialog) return
              setAssigning(true)
              try {
                if (assignDialog.type === 'User') {
                  await findingUserAssigning(assignDialog.findingId, assignDialog.selectedId)
                } else {
                  await findingDepartmentAssigning(assignDialog.findingId, assignDialog.selectedId)
                }
                setAssignDialog(null)
                await loadData(true)
                showToast(t?.messages?.actionSuccess || 'Assigned successfully', 'success')
              } catch {
                showToast(t?.messages?.actionFailed || 'Assignment failed', 'error')
              } finally {
                setAssigning(false)
              }
            }}
          >
            {assigning
              ? (t?.safetyManager?.saving ?? 'Saving...')
              : (t?.safetyManager?.assignButton ?? 'Assign')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Mark Complete dialog */}
      <Dialog open={!!completeDialog} onClose={() => !completing && setCompleteDialog(null)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 'bold' }}>
          {t?.safetyManager?.markComplete ?? 'Mark Complete'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t?.corrector?.completionNote ?? 'Completion Note (English)'}
              value={completeNote}
              onChange={(e) => setCompleteNote(e.target.value)}
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t?.corrector?.completionNoteAr ?? 'Completion Note (Arabic)'}
              value={completeNoteAr}
              onChange={(e) => setCompleteNoteAr(e.target.value)}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Button
                variant='outlined'
                component='label'
                startIcon={<CloudUpload size={18} />}
              >
                {completeFile ? completeFile.name : (t?.corrector?.uploadAttachment ?? 'Upload Attachment')}
                <input
                  type='file'
                  hidden
                  accept='image/*,.pdf'
                  onChange={(e) => setCompleteFile(e.target.files?.[0] || null)}
                />
              </Button>
              {completeFile && (
                <IconButton size='small' color='error' onClick={() => setCompleteFile(null)}>
                  <X size={16} />
                </IconButton>
              )}
            </Box>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
              {t?.safetyManager?.signatureConfirmApprove ?? 'Please sign below to confirm completion.'}
            </Typography>
            <SignaturePadField
              value={completeSignature}
              onChange={setCompleteSignature}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, mt: 2.7 }}>
          <Button onClick={() => setCompleteDialog(null)} disabled={completing}>
            {t?.safetyManager?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='warning'
            disabled={completing || !completeSignature}
            onClick={async () => {
              if (!completeDialog) return
              setCompleting(true)
              try {
                let attachmentPayload = undefined
                if (completeFile) {
                  const uploadRes = await InspectionsUpload(completeFile)
                  attachmentPayload = {
                    fileName: completeFile.name,
                    fileUrl: uploadRes.fileUrl || uploadRes.url || '',
                    fileType: completeFile.type,
                    fileSize: completeFile.size
                  }
                }
                if (adminUserId && completeDialog.assignedToUserId !== adminUserId) {
                  await findingUserAssigning(completeDialog.id, adminUserId)
                }
                await findingComplete(
                  completeDialog.id,
                  completeSignature,
                  completeNote,
                  completeNoteAr,
                  attachmentPayload as any
                )
                setCompleteDialog(null)
                await loadData(true)
                showToast(t?.messages?.actionSuccess || 'Completed successfully', 'success')
              } catch {
                showToast(t?.messages?.actionFailed || 'Failed to complete', 'error')
              } finally {
                setCompleting(false)
              }
            }}
          >
            {completing
              ? (t?.safetyManager?.saving ?? 'Saving...')
              : (t?.safetyManager?.markComplete ?? 'Mark Complete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* موديول المعاينة العالمي - يوضع خارج الـ map */}
      <Dialog open={Boolean(previewImage)} onClose={handleClosePreview} maxWidth='md'>
        <Box className='relative p-1 bg-white'>
          <IconButton
            className='absolute top-2 right-2 bg-black/20 hover:bg-black/40 text-white'
            onClick={handleClosePreview}
            sx={{ zIndex: 10 }} // لضمان ظهوره فوق الصورة
          >
            <X size={18} /> {/* أو أي أيقونة إغلاق مناسبة */}
          </IconButton>

          {previewImage && <img src={previewImage} alt='Full Preview' className='max-w-full h-auto rounded' />}
        </Box>
      </Dialog>

      {ToastElement}
    </Box>
  )
}

export default SafetyManager
