'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import { useParams } from 'next/navigation'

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
  IconButton
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, XCircle, User, Users, Calendar, ShieldCheck, Lock, ClipboardCheck, X } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FindingType, InspectionDataType } from '@/services/operations-safety-services/inspections'
import {
  getInspectionFindings,
  findingCorrectApprove,
  findingCorrectReject,
  findingClose // افترضت وجود هذا الـ API
} from '@/services/operations-safety-services/inspections'
import { useToast } from '../../useToast'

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
  const { lang } = useParams()
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isAr = langValue === 'ar'

  const { showToast, ToastElement } = useToast()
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

  const loadData = useCallback(
    async (isSilent = false) => {
      // لا تشغل اللودينغ الكبير إذا كان الجلب "صامتاً"
      if (!isSilent) setLoading(true)
      setFetchError(null)

      try {
        const findingsRes = await getInspectionFindings(inspectionId)

        setAllFindings(findingsRes)
      } catch (error) {
        // في حال فشل الجلب "الصامت"، نفضل إظهار الخطأ للمستخدم
        setFetchError(
          isAr
            ? 'تعذر جلب بيانات المخالفات المحدثة. يرجى إعادة المحاولة.'
            : 'Failed To Fetch Updated Finding data. Please Try Again.'
        )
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
  const approvedCount = allFindings.filter(f => f.correctiveStatus === 4).length
  const pendingCount = allFindings.filter(f => f.correctiveStatus === 3).length

  const completionRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0

  // استخراج المخالفات للعرض (المعتمدة + التي تنتظر المراجعة)
  const displayFindings = allFindings.filter(f => f.correctiveStatus === 3 || f.correctiveStatus === 4)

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
    // ... التحققات الأولية (Validation) كما هي ...

    setSubmitting(true)

    try {
      if (actionType === 'approve' && selectedFinding) {
        await findingCorrectApprove(selectedFinding.id, signature)

        // ✅ سيناريو الاعتماد: إغلاق فوري وجلب صامت
        setDialogOpen(false)
        await onSuccess(inspectionId)
        await loadData(true) // جلب صامت
      } else if (actionType === 'reject' && selectedFinding) {
        await findingCorrectReject(selectedFinding.id, reason)

        // ✅ سيناريو الرفض: إغلاق فوري وجلب صامت
        setDialogOpen(false)
        await onSuccess(inspectionId)
        await loadData(true) // جلب صامت
      } else if (actionType === 'final_close') {
        await findingClose(inspectionId, signature)

        // ⚠️ سيناريو الإغلاق النهائي: لا نغلق الديالوج بصمت
        // نطلب البيانات باللودينغ الكامل (Global Loading) للتأكد من الحالة الجديدة
        await onSuccess(inspectionId)
        await loadData(false) // جلب كامل مع شاشة لودينغ لضمان الانتقال للحالة النهائية
        setDialogOpen(false)
      }
    } catch (err: any) {
      // في حال الفشل: يبقى الديالوج مفتوحاً ويظهر التنبيه
      showToast(err?.response?.data?.message || (isAr ? 'فشلت العملية' : 'Operation Failed'), 'error')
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
          {' '}
          {isAr ? 'جاري التحقق من حالة المخالفات...' : 'Checking The Status Of Findings...'}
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
              await onSuccess(inspectionId)
              await loadData()
            } catch (updateErr) {
              setFetchError(
                isAr
                  ? 'تعذر جلب بيانات المخالفات المحدثة. يرجى إعادة المحاولة.'
                  : 'Failed To Fetch Updated Finding data. Please Try Again.'
              )
            }
          }}
        >
          {isAr ? 'إعادة محاولة الجلب' : 'Retry Fetching'}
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
              {isAr ? 'تم إغلاق هذا التفتيش بنجاح' : 'This Inspection Has Been Closed Successfully'}
            </Typography>

            <Typography variant='body1' color='text.secondary'>
              {isAr
                ? 'تمت مراجعة جميع الإصلاحات واعتمادها نهائياً من قبل مدير السلامة.'
                : 'All Corrections Have Been Reviewed And Finally Approved By The Safety Manager.'}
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
            {isAr ? 'مراجعة واعتماد التصحيحات ' : 'Review And Approve Findings'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {isAr
              ? 'إدارة المخالفات المنجزة وإغلاق ملف التفتيش.'
              : 'Managing Completed Findings And Closing The Inspection file.'}
          </Typography>
        </Box>
      </Box>

      {/* --- قسم الإحصائيات (إضافة جديدة) --- */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {[
          {
            label: `${isAr ? 'إجمالي المخالفات' : 'Total Findings'}`,
            count: totalCount,
            icon: <Users size={28} />,
            color: theme.palette.primary.main,
            bgColor: alpha(theme.palette.primary.main, 0.08)
          },
          {
            label: `${isAr ? 'المعتمدة' : 'Approved'}`,
            count: approvedCount,
            icon: <CheckCircle size={28} />,
            color: theme.palette.success.main,
            bgColor: alpha(theme.palette.success.main, 0.08)
          },
          {
            label: `${isAr ? 'بانتظار المراجعة' : 'Waiting For Review'}`,
            count: pendingCount,
            icon: <ClipboardCheck size={28} />,
            color: theme.palette.info.main,
            bgColor: alpha(theme.palette.info.main, 0.08)
          },
          {
            label: `${isAr ? 'نسبة الإنجاز' : 'completionRate'}`,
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
                {isAr ? 'جاهز للإغلاق النهائي' : 'Ready For Final Closing'}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {isAr
                  ? 'تم اعتماد جميع المخالفات الفردية. يرجى الضغط على الزر أدناه لإغلاق ملف التفتيش بالكامل.'
                  : 'All Individual Findings Were Approved. Please Click The Button Below To Close The Entire Inspection File.'}
              </Typography>
              <Button
                variant='contained'
                size='large'
                startIcon={<Lock size={20} />}
                onClick={() => handleOpenDialog(null, 'final_close')}
                sx={{ px: 10 }}
              >
                {isAr ? 'إغلاق التفتيش نهائياً' : 'Closing The Inspection permanently'}{' '}
              </Button>
            </Box>
          </Box>
        </Card>
      ) : displayFindings.length === 0 ? (
        // حالة انتظار قيام الفني بالإصلاح أصلاً (Status 1 or 2)
        <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
          <Typography color='text.secondary'>
            {isAr
              ? 'لا توجد مخالفات منجزة بانتظار مراجعتك حاليا '
              : 'There Are No Completed Findings Currently Awaiting Your Review'}
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {displayFindings.map(finding => {
            const isApproved = finding.correctiveStatus === 4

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
                              label={isAr ? 'معتمدة' : 'Approved'}
                              size='small'
                              color='success'
                              icon={<CheckCircle size={14} />}
                            />
                          )}
                        </Box>
                        <Typography variant='body2' sx={{ mb: 2 }}>
                          <strong>{isAr ? 'التصحيح المطلوب' : 'Required Correction'}:</strong>{' '}
                          {isAr ? finding.correctiveActionAr : finding.correctiveAction}
                        </Typography>

                        <Typography variant='body2' sx={{ mb: 2 }}>
                          <strong>{isAr ? 'ملاحظات التصحيح' : 'Correction Notes'}:</strong>{' '}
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
                        {isApproved ? (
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
                              تم الاعتماد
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
                              {isAr ? 'اعتماد' : 'Approve'}{' '}
                            </Button>
                            <Button
                              variant='outlined'
                              color='error'
                              startIcon={<XCircle size={18} />}
                              onClick={() => handleOpenDialog(finding, 'reject')}
                            >
                              {isAr ? 'رفض' : 'Reject'}{' '}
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
            ? isAr
              ? 'اعتماد تصحيح المخالفة'
              : 'Approve Finding Correction'
            : actionType === 'reject'
              ? isAr
                ? 'رفض التصحيح'
                : 'Reject Correction'
              : isAr
                ? 'الإغلاق النهائي للتفتيش'
                : 'Final Inspection Closing'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 4 }}>
          {actionType === 'reject' ? (
            <TextField
              fullWidth
              multiline
              rows={4}
              label={isAr ? 'سبب الرفض' : 'Reject Reason'}
              value={reason}
              onChange={e => {
                setReason(e.target.value)
                setError('')
              }}
              error={!!error}
              helperText={error}
              // التعديل القوي هنا
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '0px !important', // لإلغاء الانحناء من الحاوية
                  '& fieldset': {
                    borderRadius: '0px !important' // لإلغاء الانحناء من الخط المحيط (المهم جداً)
                  }
                },

                // احتياطاً في حال كنت تستخدم الـ filled variant
                '& .MuiFilledInput-root': {
                  borderRadius: '3px !important'
                }
              }}
            />
          ) : (
            <Box textAlign='center'>
              <Typography variant='body2' sx={{ mb: 3 }}>
                {actionType === 'final_close'
                  ? isAr
                    ? 'يرجى التوقيع أدناه لتأكيد إغلاق ملف التفتيش بالكامل وأنه مطابق للمواصفات.'
                    : 'Please Sign Below To Confirm The Final Inspection Closing And Compliance.'
                  : isAr
                    ? 'بوضع توقيعك، أنت تقر بأن الإصلاح تم تنفيذه بشكل صحيح و تم اعتماده.'
                    : 'By Providing Your Signature, You Acknowledge That The Correction Was Correctly Implemented And Approved.'}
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
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant='contained'
            color={actionType === 'reject' ? 'error' : 'success'}
            disabled={submitting}
            sx={{ display: 'flex', gap: 2 }}
          >
            {submitting ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ' : 'Save'}{' '}
            {submitting && <CircularProgress size={24} color='inherit' />}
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
