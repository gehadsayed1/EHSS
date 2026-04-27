'use client'

import React, { useEffect, useState, useCallback } from 'react'

// MUI Imports
import {
  Card,
  Typography,
  CardContent,
  Button,
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormHelperText,
  Grid,
  Chip,
  TextField,
  Divider
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { CheckCircle, User, Users, Calendar, ClipboardCheck, Upload, FileText, X } from 'lucide-react'

// Components & Services
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FindingType } from '@/services/operationsSafetyServices'
import { getInspectionCorrectorFindings, findingComplete, InspectionsUpload } from '@/services/operationsSafetyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

const Corrector = () => {
  const dictionary = useDictionary()
  const theme = useTheme()
  const [findings, setFindings] = useState<FindingType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // حالات التحكم في النافذة المنبثقة
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedFinding, setSelectedFinding] = useState<FindingType | null>(null)

  // حالات الإدخال والتحقق
  const [signature, setSignature] = useState<any>(null)
  const [completionNote, setCompletionNote] = useState('')
  const [completionNoteAr, setCompletionNoteAr] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)

    try {
      const findingsRes = await getInspectionCorrectorFindings()

      // الفلترة: الحالة 1 أو 2 + ضمان وجود إسناد (UserId أو DepartmentId)
      const filtered = findingsRes.filter(
        (f: FindingType) =>
          (f.correctiveStatus === 1 || f.correctiveStatus === 2) && (f.assignedToUserId || f.assignedToDepartmentId)
      )

      setFindings(filtered)
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleOpenDialog = (finding: FindingType) => {
    setSelectedFinding(finding)
    setSignature(null)
    setCompletionNote('')
    setCompletionNoteAr('')
    setSelectedFile(null)
    setError('')
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    if (submitting) return
    setDialogOpen(false)
    setSelectedFinding(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleConfirmCompletion = async () => {
    if (!selectedFinding) return

    if (!signature) {
      setError('التوقيع مطلوب لإتمام عملية الإكمال')

      return
    }

    setSubmitting(true)

    try {
      let attachmentData = null

      // 1. رفع الملف أولاً إذا تم اختياره
      if (selectedFile) {
        const uploadRes = await InspectionsUpload(selectedFile) // نفترض أن الخدمة تعيد بيانات الملف المرفوع

        attachmentData = {
          fileName: uploadRes.fileName,
          fileUrl: uploadRes.fileUrl,
          fileType: selectedFile.type,
          fileSize: selectedFile.size
        }
      }

      // 3. إرسال البيانات للـ API
      await findingComplete(selectedFinding.id, signature, completionNote, completionNoteAr, attachmentData as any)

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
      <Box
        sx={{
          p: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%'
        }}
      >
        <CircularProgress size={50} />
        <Typography sx={{ mt: 2 }}>جاري جلب المخالفات...</Typography>
      </Box>
    )
  }

  return (
    <div>
      <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
        <div className='flex justify-start items-center gap-[8px]'>
          {/* ✅ التعديل هنا: تم تغيير items-start إلى items-center لجعل الأيقونة في الوسط */}
          <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <CheckCircle className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
              {dictionary['navigation'].module2_services['corrective-lists']}
            </h1>
          </div>
        </div>
      </div>
      <Box sx={{ p: 2, px: 4 }}>
        <Box sx={{ mb: 6 }}>
          <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
            إكمال معالجة المخالفات
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            قم بمراجعة المخالفات المسندة إليك وتوقيع إقرار الإكمال.
          </Typography>
        </Box>

        {findings.length === 0 ? (
          <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
            <Typography color='text.secondary'>لا توجد مخالفات بانتظار الإكمال حالياً.</Typography>
          </Card>
        ) : (
          <Grid container spacing={4}>
            {findings.map(finding => (
              <Grid size={{ xs: 12 }} key={finding.id}>
                <Card
                  sx={{
                    borderRight: `6px solid ${theme.palette.info.main}`,
                    boxShadow: theme.shadows[10],
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', // منحنى حركة طبيعي أكثر
                    '&:hover': {
                      transform: 'scale(1.02)', // تكبير بسيط جداً بنسبة 2%
                      boxShadow: theme.shadows[12],

                      // تحويل لون البرودر ليعطي طابعاً حيوياً
                      borderRightColor: theme.palette.info.dark
                    }
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 3
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography variant='h6' sx={{ fontWeight: 'bold' }}>
                          {finding.descriptionAr}
                        </Typography>
                        <Typography variant='body2' sx={{ my: 3, color: 'text.secondary' }}>
                          <strong>الإجراء المطلوب:</strong> {finding.correctiveActionAr}
                        </Typography>
                        <Chip
                          label={`الخطورة: ${finding.severity || 'غير محدد'}`}
                          size='small'
                          variant='filled'
                          sx={{
                            mt: 1.8,
                            fontWeight: 'bold',
                            backgroundColor:
                              finding.severity === 'عالي'
                                ? theme.palette.error.dark
                                : finding.severity === 'متوسط'
                                  ? theme.palette.warning.dark
                                  : theme.palette.success.dark,
                            color: '#fff'
                          }}
                        />

                        {/* <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {finding.assignedToUserName ? <User size={14} /> : <Users size={14} />}
                          <Typography variant='caption' sx={{ fontWeight: 600 }}>
                            {finding.assignedToUserName || finding.assignedToDepartmentName}
                          </Typography>
                        </Box>
                        {finding.completedAt && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Calendar size={14} />
                            <Typography variant='caption'>
                              {new Date(finding.completedAt).toLocaleDateString('ar-EG')}
                            </Typography>
                          </Box>
                        )}
                      </Box> */}
                      </Box>

                      <Box sx={{ minWidth: '140px' }}>
                        <Button
                          variant='contained'
                          color='success'
                          fullWidth
                          startIcon={<CheckCircle size={18} />}
                          onClick={() => handleOpenDialog(finding)}
                        >
                          إكمال
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* نافذة التوقيع والتأكيد */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth='md'>
          <DialogTitle sx={{ fontWeight: 'bold', bgcolor: alpha(theme.palette.success.main, 0.05) }}>
            إرسال إثبات إكمال المعالجة
          </DialogTitle>

          <DialogContent dividers sx={{ py: 4 }}>
            <Grid container spacing={4}>
              {/* قسم الملاحظات */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700 }}>
                  ملاحظات الإكمال (عربي)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={1.5}
                  placeholder='صف الإجراءات التي قمت بها...'
                  value={completionNoteAr}
                  onChange={e => setCompletionNoteAr(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700 }}>
                  ملاحظات الإكمال (انكليزي)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={1.5}
                  placeholder='Describe actions taken...'
                  value={completionNote}
                  onChange={e => setCompletionNote(e.target.value)}
                  sx={{ '& .MuiInputBase-root': { direction: 'ltr' } }}
                />
              </Grid>

              {/* قسم رفع الملف */}
              <Grid size={{ xs: 12 }}>
                {/* <Divider sx={{ my: 2 }}>المرفقات والتوقيع</Divider> */}
                <Box sx={{ mb: 2, mt: 4 }}>
                  <input
                    accept='image/*,application/pdf'
                    style={{ display: 'none' }}
                    id='raised-button-file'
                    type='file'
                    onChange={handleFileChange}
                  />
                  <label htmlFor='raised-button-file'>
                    <Button
                      variant='outlined'
                      component='span'
                      startIcon={<Upload size={18} />}
                      color={selectedFile ? 'success' : 'primary'}
                    >
                      {selectedFile ? 'تغيير الملف' : 'رفع ملف إثبات (اختياري)'}
                    </Button>
                  </label>
                  {selectedFile && (
                    <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FileText size={16} color={theme.palette.success.main} />
                      <Typography variant='caption'>{selectedFile.name}</Typography>
                      <X size={14} style={{ cursor: 'pointer', color: 'red' }} onClick={() => setSelectedFile(null)} />
                    </Box>
                  )}
                </Box>

                {/* التوقيع */}
                <Box textAlign='center'>
                  <Typography variant='body2' sx={{ mb: 2, fontWeight: 600 }}>
                    التوقيع الإلكتروني (مطلوب)
                  </Typography>
                  <SignaturePadField
                    value={signature}
                    onChange={val => {
                      setSignature(val)
                      setError('')
                    }}
                  />
                  {error && (
                    <FormHelperText error sx={{ textAlign: 'center', mt: 2 }}>
                      {error}
                    </FormHelperText>
                  )}
                </Box>
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1, mt: 2.5 }}>
            <Button onClick={handleCloseDialog} color='inherit' disabled={submitting}>
              إلغاء
            </Button>
            <Button
              onClick={handleConfirmCompletion}
              variant='contained'
              color='success'
              disabled={submitting}
              sx={{ minWidth: 150 }}
            >
              {submitting ? <CircularProgress size={24} color='inherit' /> : 'إرسال الإغلاق'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </div>
  )
}

export default Corrector
