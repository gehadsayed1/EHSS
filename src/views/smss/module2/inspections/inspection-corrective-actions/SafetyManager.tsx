'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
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
  FormHelperText
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, XCircle, User, Users, Calendar, ClipboardCheck } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FindingType } from '@/services/operationsSafetyServices'
import { getInspectionFindings, findingCorrectApprove, findingCorrectReject } from '@/services/operationsSafetyServices'

const SafetyManager = ({ inspectionId }: { inspectionId: string }) => {
  const theme = useTheme()
  const [findings, setFindings] = useState<FindingType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // حالات التحكم في النافذة المنبثقة (Dialog)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedFinding, setSelectedFinding] = useState<FindingType | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)

  // حالات الإدخال والتحقق
  const [reason, setReason] = useState('')
  const [signature, setSignature] = useState<any>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      const findingsRes = await getInspectionFindings(inspectionId)

      // جلب الملاحظات التي حالتها "منجز" بانتظار المراجعة (Status 3)
      const filtered = findingsRes.filter((f: FindingType) => f.correctiveStatus === 3)

      setFindings(filtered)
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setLoading(false)
    }
  }, [inspectionId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleOpenDialog = (finding: FindingType, type: 'approve' | 'reject') => {
    setSelectedFinding(finding)
    setActionType(type)
    setReason('')
    setSignature(null)
    setError('')
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    if (submitting) return
    setDialogOpen(false)
    setSelectedFinding(null)
    setActionType(null)
  }

  const handleConfirmAction = async () => {
    if (!selectedFinding) return

    // التحقق من المدخلات قبل الإرسال
    if (actionType === 'reject' && !reason.trim()) {
      setError('يرجى توضيح سبب الرفض')

      return
    }

    if (actionType === 'approve' && !signature) {
      setError('التوقيع مطلوب لإتمام عملية الاعتماد')

      return
    }

    setSubmitting(true)

    try {
      if (actionType === 'approve') {
        await findingCorrectApprove(selectedFinding.id, signature)
      } else {
        await findingCorrectReject(selectedFinding.id, reason)
      }

      // إعادة تحميل البيانات بعد النجاح وإغلاق النافذة
      await loadData()
      handleCloseDialog()
    } catch (err) {
      console.error('Action Error:', err)
      alert('فشلت العملية، يرجى المحاولة مرة أخرى')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ p: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CircularProgress size={50} />
        <Typography sx={{ mt: 2 }}>جاري جلب الملاحظات بانتظار المراجعة...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 8 }}>
        <Box>
          <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
            مراجعة واعتماد الإصلاحات
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            يمكنك اعتماد الإغلاق النهائي للمخالفات أو رفضها لإعادة المعالجة.
          </Typography>
        </Box>
      </Box>

      {findings.length === 0 ? (
        <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color='text.secondary'>لا توجد ملاحظات منجزة تنتظر المراجعة حالياً.</Typography>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {findings.map(finding => (
            <Grid size={{ xs: 12 }} key={finding.id}>
              <Card
                sx={{
                  borderRight: `6px solid ${theme.palette.info.main}`,
                  boxShadow: theme.shadows[6],
                  '&:hover': { boxShadow: theme.shadows[8] }
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 1, color: 'text.primary' }}>
                        {finding.descriptionAr}
                      </Typography>
                      <Typography variant='body2' sx={{ mb: 3, color: 'text.secondary' }}>
                        <strong>الإصلاح المنفذ:</strong> {finding.correctiveActionAr}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {finding.assignedToUserName ? <User size={16} /> : <Users size={16} />}
                          <Typography variant='caption'>
                            <strong>بواسطة:</strong>{' '}
                            {finding.assignedToUserName || finding.assignedToDepartmentName || 'غير محدد'}
                          </Typography>
                        </Box>
                        {finding.completedAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Calendar size={16} />
                            <Typography variant='caption'>
                              <strong>تاريخ الإنجاز:</strong>{' '}
                              {new Date(finding.completedAt).toLocaleDateString('ar-EG')}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minWidth: '160px' }}>
                      {/* <Chip label='بانتظار قرارك' color='info' size='small' sx={{ fontWeight: 600 }} /> */}
                      <Button
                        variant='contained'
                        color='success'
                        fullWidth
                        startIcon={<CheckCircle size={18} />}
                        onClick={() => handleOpenDialog(finding, 'approve')}
                      >
                        اعتماد
                      </Button>
                      <Button
                        variant='outlined'
                        color='error'
                        fullWidth
                        startIcon={<XCircle size={18} />}
                        onClick={() => handleOpenDialog(finding, 'reject')}
                      >
                        رفض
                      </Button>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* النافذة المنبثقة للإجراءات */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth='sm'
        sx={{ '& .MuiDialog-paper': { borderRadius: 0.15 } }}
      >
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            bgcolor:
              actionType === 'approve' ? alpha(theme.palette.success.main, 0.05) : alpha(theme.palette.error.main, 0.05)
          }}
        >
          {actionType === 'approve' ? 'اعتماد إصلاح المخالفة' : 'رفض الإصلاح'}
        </DialogTitle>

        <DialogContent dividers sx={{ py: 4 }}>
          {actionType === 'reject' ? (
            <Box>
              <Typography variant='body2' sx={{ mb: 2, fontWeight: 500 }}>
                يرجى كتابة سبب الرفض لتوضيح ما يجب تعديله:
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                label='سبب الرفض'
                placeholder='مثال: الإصلاح غير مكتمل، يرجى إعادة التأكد من...'
                value={reason}
                onChange={e => {
                  setReason(e.target.value)
                  setError('')
                }}
                error={!!error}
                helperText={error}
                sx={{
                  '& .MuiFilledInput-root': {
                    borderRadius: '7px !important',
                    backgroundColor: 'var(--c1-bg-color)',
                    '&:before, &:after': {
                      borderRadius: 0
                    }
                  }
                }}
              />
            </Box>
          ) : (
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 3, fontWeight: 500 }}>
                بوضع توقيعك هنا، أنت تقر بأن الإصلاح تم تنفيذه بشكل صحيح ومطابق للمواصفات:
              </Typography>
              <SignaturePadField
                value={signature}
                onChange={val => {
                  setSignature(val)
                  setError('')
                }}
              />
              {error && (
                <FormHelperText error sx={{ textAlign: 'center', mt: 1, fontSize: '0.9rem' }}>
                  {error}
                </FormHelperText>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1, marginTop: 3 }}>
          <Button onClick={handleCloseDialog} color='inherit' disabled={submitting}>
            إلغاء
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant='contained'
            color={actionType === 'approve' ? 'success' : 'error'}
            disabled={submitting}
            sx={{ minWidth: 120 }}
          >
            {submitting ? <CircularProgress size={24} color='inherit' /> : 'تأكيد وإرسال'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default SafetyManager
