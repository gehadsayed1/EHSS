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
import { CheckCircle, XCircle, User, Users, Calendar, ShieldCheck, Lock, ClipboardCheck } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FindingType, InspectionDataType } from '@/services/operationsSafetyServices'
import {
  getInspectionFindings,
  findingCorrectApprove,
  findingCorrectReject,
  findingClose // افترضت وجود هذا الـ API
} from '@/services/operationsSafetyServices'
import { useErrorToast } from '../../useErrorToast'

// أضفت inspectionData و onSuccess للـ Props
const SafetyManager = ({
  inspectionId,
  inspectionData,
  onSuccess
}: {
  inspectionId: string
  inspectionData: InspectionDataType
  onSuccess: (id: string) => Promise<void>
}) => {
  const { showError, ErrorToast } = useErrorToast()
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

  const loadData = useCallback(async () => {
    setLoading(true)
    setFetchError(null) // تصفير الخطأ عند المحاولة الجديدة

    try {
      const findingsRes = await getInspectionFindings(inspectionId)

      setAllFindings(findingsRes) // نخزن الكل هنا
    } catch (error) {
      setFetchError('تعذر جلب بيانات المخالفات المحدثة. يرجى إعادة المحاولة.')
    } finally {
      setLoading(false)
    }
  }, [inspectionId])

  useEffect(() => {
    loadData()
  }, [loadData])

  // استخراج المخالفات التي تنتظر المراجعة (Status 3)
  const pendingFindings = allFindings.filter(f => f.correctiveStatus === 3)

  // هل جميع المخالفات تم اعتمادها (Status 4)؟
  const isAllApproved = allFindings.length > 0 && allFindings.every(f => f.correctiveStatus === 4)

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
    if (actionType === 'reject' && !reason.trim()) return setError('يرجى توضيح سبب الرفض')
    if ((actionType === 'approve' || actionType === 'final_close') && !signature) return setError('التوقيع مطلوب')

    setSubmitting(true)

    try {
      if (actionType === 'approve' && selectedFinding) {
        await findingCorrectApprove(selectedFinding.id, signature)
      } else if (actionType === 'reject' && selectedFinding) {
        await findingCorrectReject(selectedFinding.id, reason)
      } else if (actionType === 'final_close') {
        await findingClose(inspectionId, signature)
      }

      // ✅ إذا نجحت العملية فقط نقوم بالإغلاق والتحديث
      setDialogOpen(false)

      try {
        await onSuccess(inspectionId)
        await loadData()
      } catch (updateErr) {
        // إذا فشل التحديث بعد نجاح العملية، نظهر خطأ في التبويب
        setFetchError('تمت العملية بنجاح، ولكن فشل تحديث القائمة. يرجى تحديث الصفحة.')
      }
    } catch (err: any) {
      // ✅ هنا يبقى الـ Dialog مفتوحاً ويظهر تنبيه فقط
      console.error('Action Error:', err)
      showError(err?.response?.data?.message || 'فشلت العملية، يرجى المحاولة مرة أخرى')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ p: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <CircularProgress size={50} />
        <Typography sx={{ mt: 2 }}>جاري التحقق من حالة المخالفات...</Typography>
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
              await onSuccess(inspectionId)
              await loadData()
            } catch (updateErr) {
              setFetchError('تعذر جلب بيانات المخالفات المحدثة. يرجى إعادة المحاولة.')
            }
          }}
        >
          إعادة محاولة الجلب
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
              تم إغلاق هذا التفتيش بنجاح
            </Typography>
            <Typography variant='body1' color='text.secondary'>
              تمت مراجعة جميع الإصلاحات واعتمادها نهائياً من قبل مدير السلامة.
            </Typography>
          </Box>
        </Box>
      </Card>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
            مراجعة واعتماد الإصلاحات
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            إدارة المخالفات المنجزة وإغلاق ملف التفتيش.
          </Typography>
        </Box>
      </Box>

      {/* --- سيناريو 2: جميع المخالفات معتمدة لكن التفتيش لم يغلق بعد --- */}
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
                جاهز للإغلاق النهائي
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                تم اعتماد جميع المخالفات الفردية. يرجى الضغط على الزر أدناه لإغلاق ملف التفتيش بالكامل.
              </Typography>
              <Button
                variant='contained'
                size='large'
                startIcon={<Lock size={20} />}
                onClick={() => handleOpenDialog(null, 'final_close')}
                sx={{ px: 10 }}
              >
                إغلاق التفتيش نهائياً
              </Button>
            </Box>
          </Box>
        </Card>
      ) : pendingFindings.length === 0 ? (
        // حالة انتظار قيام الفني بالإصلاح أصلاً (Status 1 or 2)
        <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color='text.secondary'>لا توجد مخالفات منجزة بانتظار مراجعتك حالياً.</Typography>
        </Card>
      ) : (
        // --- سيناريو 3: توجد مخالفات بانتظار الاعتماد أو الرفض ---
        <Grid container spacing={4}>
          {pendingFindings.map(finding => (
            <Grid size={{ xs: 12 }} key={finding.id}>
              <Card sx={{ borderRight: `6px solid ${theme.palette.info.main}`, boxShadow: theme.shadows[3] }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant='h6' sx={{ fontWeight: 'bold', mb: 1 }}>
                        {finding.descriptionAr}
                      </Typography>
                      <Typography variant='body2' sx={{ mb: 2 }}>
                        <strong>الإصلاح:</strong> {finding.correctiveActionAr}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 3 }}>
                        <Typography variant='caption' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <User size={14} /> {finding.assignedToUserName || 'غير محدد'}
                        </Typography>
                        {finding.completedAt && (
                          <Typography variant='caption' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Calendar size={14} /> {new Date(finding.completedAt).toLocaleDateString('ar-EG')}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: '140px' }}>
                      <Button
                        variant='contained'
                        color='success'
                        startIcon={<CheckCircle size={18} />}
                        onClick={() => handleOpenDialog(finding, 'approve')}
                      >
                        اعتماد
                      </Button>
                      <Button
                        variant='outlined'
                        color='error'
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

      {/* Dialog الموحد للإجراءات */}
      <Dialog open={dialogOpen} onClose={() => !submitting && setDialogOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            bgcolor:
              actionType === 'reject' ? alpha(theme.palette.error.main, 0.05) : alpha(theme.palette.success.main, 0.05)
          }}
        >
          {actionType === 'approve'
            ? 'اعتماد إصلاح المخالفة'
            : actionType === 'reject'
              ? 'رفض الإصلاح'
              : 'الإغلاق النهائي للتفتيش'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 4 }}>
          {actionType === 'reject' ? (
            <TextField
              fullWidth
              multiline
              rows={4}
              label='سبب الرفض'
              value={reason}
              onChange={e => {
                setReason(e.target.value)
                setError('')
              }}
              error={!!error}
              helperText={error}
            />
          ) : (
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 3 }}>
                {actionType === 'final_close'
                  ? 'يرجى التوقيع أدناه لتأكيد إغلاق ملف التفتيش بالكامل وأنه مطابق للمواصفات.'
                  : 'بوضع توقيعك، أنت تقر بأن الإصلاح تم تنفيذه بشكل صحيح و تم اعتماده.'}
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
            إلغاء
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant='contained'
            color={actionType === 'reject' ? 'error' : 'success'}
            disabled={submitting}
          >
            {submitting ? <CircularProgress size={24} color='inherit' /> : 'تأكيد وإرسال'}
          </Button>
        </DialogActions>
      </Dialog>

      {ErrorToast}
    </Box>
  )
}

export default SafetyManager
