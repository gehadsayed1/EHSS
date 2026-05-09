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
import type { FindingType } from '@/services/operations-safety-services/inspections'
import {
  getInspectionCorrectorFindings,
  findingComplete,
  InspectionsUpload
} from '@/services/operations-safety-services/inspections'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useToast } from '../../useToast'

const Corrector = () => {
  const dictionary = useDictionary()
  const t = useInspectionTranslations()
  const theme = useTheme()
  const [findings, setFindings] = useState<FindingType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { showToast, ToastElement } = useToast()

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

  const loadData = useCallback(async (isSilent = false) => {
    // لا نشغل اللودينغ الكبير إذا كان الطلب "صامتاً"
    if (!isSilent) setLoading(true)

    try {
      const findingsRes = await getInspectionCorrectorFindings()

      const filtered = findingsRes.filter(
        (f: FindingType) =>
          (f.correctiveStatus === 1 || f.correctiveStatus === 2 || f.correctiveStatus === 3) &&
          (f.assignedToUserId || f.assignedToDepartmentId)
      )

      setFindings(filtered)
    } catch (error) {
      console.error('Fetch Error:', error)
    } finally {
      if (!isSilent) setLoading(false)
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
      setError(`${t?.validation?.signatureRequired || 'Signature is required'}`)

      return
    }

    setSubmitting(true) // اللودينغ داخل الزر يبقى فعالاً ليضمن المستخدم نجاح الطلب

    try {
      let attachmentData = null

      // 1. رفع الملف
      if (selectedFile) {
        const uploadRes = await InspectionsUpload(selectedFile)

        attachmentData = {
          fileName: uploadRes.fileName,
          fileUrl: uploadRes.fileUrl,
          fileType: selectedFile.type,
          fileSize: selectedFile.size
        }
      }

      // 2. إرسال الطلب الأساسي وانتظار النجاح
      await findingComplete(selectedFinding.id, signature, completionNote, completionNoteAr, attachmentData as any)

      // 3. نجح الطلب؟ الآن نغلق النافذة
      handleCloseDialog()

      // 4. السحر هنا: نعيد جلب البيانات "بصمت" بدون شاشة لودينغ كبيرة
      // الكاردز ستتحدث خلف النافذة التي أُغلقت فوراً
      await loadData(true)
    } catch (err) {
      console.error('Action Error:', err)
      showToast(t?.messages?.actionFailed || 'Operation failed, please try again', 'error')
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
        <Typography sx={{ mt: 2 }}>{t?.common?.loading || 'Loading...'}</Typography>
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
              {t?.corrector?.title || 'Corrective Actions List'}
            </h1>
          </div>
        </div>
      </div>
      <Box sx={{ p: 2, px: 4 }}>
        <Box sx={{ mb: 6 }}>
          <Typography variant='h5' color='primary' sx={{ fontWeight: 700 }}>
            {t?.corrector?.subtitle || 'Findings Requiring Correction'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.corrector?.description || 'Review and complete corrective actions for assigned findings'}
          </Typography>
        </Box>

        {findings.length === 0 ? (
          <Card sx={{ p: 10, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
            <Typography color='text.secondary'>{t?.corrector?.noFindings || 'No findings awaiting completion at this time.'}</Typography>
          </Card>
        ) : (
          <Grid container spacing={4}>
            {findings

              /* الترتيب لضمان ظهور الحالات 1 و 2 (بانتظار الإكمال) قبل الحالة 3 (المنجز) */
              .sort((a, b) => a.correctiveStatus - b.correctiveStatus)
              .map(finding => {
                // تحديد إذا كانت المخالفة منجزة
                const isCompleted = finding.correctiveStatus === 3

                return (
                  <Grid size={{ xs: 12 }} key={finding.id}>
                    <Card
                      sx={{
                        // اللون الأزرق للحالة 1 و 2، والأخضر للحالة 3
                        borderRight: `6px solid ${isCompleted ? theme.palette.success.main : theme.palette.info.main}`,
                        boxShadow: theme.shadows[10],
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          transform: 'scale(1.02)',
                          boxShadow: theme.shadows[12],
                          borderRightColor: isCompleted ? theme.palette.success.dark : theme.palette.info.dark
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
                              <strong> {t?.corrector?.correctiveAction || 'Corrective Action'}:</strong> {finding.correctiveActionAr}
                            </Typography>

                            <Chip
                              label={t?.corrector?.severity || 'Severity'}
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
                          </Box>

                          <Box sx={{ minWidth: '140px' }}>
                            {isCompleted ? (
                              /* في حال المنجز يظهر أيقونة نجاح */
                              <Box sx={{ textAlign: 'center', color: 'success.main' }}>
                                <CheckCircle size={32} />
                                <Typography variant='caption' display='block' sx={{ fontWeight: 600 }}>
                                  {t?.corrector?.completed || 'Completed'}{' '}
                                </Typography>
                              </Box>
                            ) : (
                              /* في حال بانتظار الإكمال يظهر الزر */
                              <Button
                                variant='contained'
                                color='success'
                                fullWidth
                                startIcon={<CheckCircle size={18} />}
                                onClick={() => handleOpenDialog(finding)}
                              >
                                {t?.corrector?.markComplete || 'Mark Complete'}{' '}
                              </Button>
                            )}
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
          </Grid>
        )}

        {/* نافذة التوقيع والتأكيد */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth='md'>
          <DialogTitle sx={{ fontWeight: 'bold', bgcolor: alpha(theme.palette.success.main, 0.05) }}>
            {t?.corrector?.dialogTitle || 'Complete Corrective Action'}{' '}
          </DialogTitle>

          <DialogContent dividers sx={{ py: 4 }}>
            <Grid container spacing={4}>
              {/* قسم الملاحظات */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700 }}>
                  {t?.corrector?.notesAr || 'Notes (Arabic)'}{' '}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={1.5}
                  placeholder={t?.corrector?.notesPlaceholder || 'Enter completion notes...'}
                  value={completionNoteAr}
                  onChange={e => setCompletionNoteAr(e.target.value)}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='subtitle2' sx={{ mb: 1.5, fontWeight: 700 }}>
                  {t?.corrector?.notes || 'Notes (English)'}{' '}
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={1.5}
                  placeholder={t?.corrector?.notesPlaceholder || 'Enter completion notes...'}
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
                      {selectedFile ? t?.corrector?.fileSelected || 'File Selected' : t?.corrector?.selectFile || 'Select File'}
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
                    {t?.corrector?.signatureRequired || 'Digital Signature Required'}{' '}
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
              {t?.common?.cancel || 'Cancel'}{' '}
            </Button>
            <Button
              onClick={handleConfirmCompletion}
              variant='contained'
              color='success'
              disabled={submitting}
              sx={{ minWidth: 120 }}
            >
              {t?.corrector?.confirmCompletion || 'Confirm Completion'}{' '}
              {submitting && <CircularProgress size={24} color='inherit' sx={{ ml: 2 }} />}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>

      {ToastElement}
    </div>
  )
}

export default Corrector
