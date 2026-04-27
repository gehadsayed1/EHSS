'use client'

import { useState, useEffect, useCallback } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Card,
  CardContent,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  Box,
  FormHelperText,
  CircularProgress,
  Alert
} from '@mui/material'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Play, CheckCircle2, AlertCircle } from 'lucide-react'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import {
  getInspectionChecklistItems,
  getInspectionTemplate,
  inspectionEnd,
  inspectionResults,
  inspectionStart,
  InspectionsUpload
} from '@/services/operationsSafetyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

// --- الشيمات ---
const ItemResultSchema = v.object({
  inspectionItemId: v.string(),
  value: v.string(),
  isCompliant: v.boolean(),
  note: v.optional(v.string(), ''),
  noteAr: v.optional(v.string(), ''),
  imageUrl: v.optional(v.any()),
  isAcceptedLocally: v.boolean(), // تمييز إذا ضغط "اعتماد"
  isSavedInDB: v.boolean() // تمييز إذا كان موجوداً في الـ Database
})

const InspectionPerformFormSchema = v.object({
  results: v.array(ItemResultSchema),
  signature: v.pipe(
    v.any(),
    v.check(input => !!input, 'التوقيع مطلوب')
  )
})

type InspectionFormType = v.InferInput<typeof InspectionPerformFormSchema>

const InspectionPerform = ({ open, setOpen, inspectionData, localAnswers, setLocalAnswers, onSuccess }: any) => {
  const { lang } = useParams()
  const dictionary = useDictionary()
  const { id: inspectionId, templateId } = inspectionData

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [questions, setQuestions] = useState<any[]>([])
  const [currentStep, setCurrentStep] = useState({ message: '', total: 0, current: 0 })

  const {
    control,
    handleSubmit,
    watch,
    trigger,
    getValues,
    reset,
    formState: { isSubmitting, errors }
  } = useForm<InspectionFormType>({
    resolver: valibotResolver(InspectionPerformFormSchema),
    mode: 'onChange',
    defaultValues: { results: [], signature: null }
  })

  const { fields, update } = useFieldArray({ control, name: 'results' })

  // داخل مكون InspectionPerform
  const startAndFetchData = useCallback(async () => {
    setStatus('loading')

    try {
      await inspectionStart(inspectionId)
      const { checklistId } = await getInspectionTemplate(templateId)
      const questionsRes = await getInspectionChecklistItems(checklistId)

      setQuestions(questionsRes)

      // --- الإضافة هنا: جلب أحدث مسودة من التخزين المحلي مباشرة ---
      const savedDraft = localStorage.getItem(`inspection_draft_${inspectionId}`)
      const latestLocalAnswers = savedDraft ? JSON.parse(savedDraft) : []

      const initialResults = questionsRes.map((q: any) => {
        const dbAnswer = inspectionData.results?.find((r: any) => r.inspectionItemId === q.id)

        // نستخدم latestLocalAnswers التي جلبناها للتو بدلاً من localAnswers القادمة من الـ props
        const localAnswer = latestLocalAnswers.find((r: any) => r.inspectionItemId === q.id)

        return {
          inspectionItemId: q.id,
          value: dbAnswer?.value || localAnswer?.value || '',
          isCompliant: dbAnswer ? dbAnswer.isCompliant : (localAnswer?.isCompliant ?? true),
          note: dbAnswer?.note || localAnswer?.note || '',
          noteAr: dbAnswer?.noteAr || localAnswer?.noteAr || '',
          imageUrl: dbAnswer?.imageUrl || localAnswer?.imageUrl || '',
          isAcceptedLocally: !!(dbAnswer || localAnswer?.isAcceptedLocally),
          isSavedInDB: !!dbAnswer
        }
      })

      reset({ results: initialResults, signature: null })
      setStatus('success')
    } catch (error) {
      setStatus('error')
    }
  }, [inspectionId, templateId, reset, inspectionData.results])

  useEffect(() => {
    if (open) {
      startAndFetchData()
    } else {
      // اختياري: تفريغ الأسئلة عند الإغلاق لمنع الـ Flash عند الفتح القادم
      // setQuestions([]);
    }
  }, [open, startAndFetchData])

  const handleLocalAccept = async (index: number) => {
    // 1. جلب أحدث القيم من الحقول مباشرة (بما فيها note و imageUrl)
    const allCurrentValues = getValues('results')
    const currentItem = allCurrentValues[index]

    const isCurrentlyAccepted = currentItem.isAcceptedLocally

    if (isCurrentlyAccepted) {
      const updatedItem = { ...currentItem, isAcceptedLocally: false }

      update(index, updatedItem)

      // تحديث الأب بأحدث نسخة من كل الحقول
      const newResults = [...allCurrentValues]

      newResults[index] = updatedItem
      setLocalAnswers(newResults)

      return
    }

    // 2. التحقق من الصحة
    const isValid = await trigger(`results.${index}`)
    const hasValue = !!currentItem.value

    if (isValid && hasValue) {
      const updatedItem = { ...currentItem, isAcceptedLocally: true }

      // تحديث الـ Field Array داخلياً
      update(index, updatedItem)

      // 3. تحديث الأب والمخزن المحلي بكامل البيانات (Value + Notes + Image)
      const newResults = [...allCurrentValues]

      newResults[index] = updatedItem
      setLocalAnswers(newResults)
    } else if (!hasValue) {
      alert(lang === 'ar' ? 'يرجى اختيار إجابة أولاً' : 'Please select an answer first')
    }
  }

  const onFinalSubmit = async (formData: InspectionFormType) => {
    const allDone = formData.results.every(r => r.isAcceptedLocally || r.isSavedInDB)

    if (!allDone) {
      alert('يرجى اعتماد جميع الأسئلة أولاً قبل الإنهاء.')

      return
    }

    try {
      const pendingResults = formData.results.filter(r => !r.isSavedInDB)

      setCurrentStep({ message: 'جاري رفع الإجابات والصور...', total: pendingResults.length, current: 0 })

      for (let i = 0; i < pendingResults.length; i++) {
        const item = pendingResults[i]
        let finalImageUrl = ''

        // 1. إذا كانت الصورة عبارة عن ملف (File) لم يُرفع بعد
        if (item.imageUrl instanceof File) {
          try {
            const uploadRes = await InspectionsUpload(item.imageUrl)

            finalImageUrl = uploadRes.fileUrl // الرابط القادم من السيرفر
          } catch (uploadError) {
            console.error('فشل رفع الصورة للسؤال:', item.inspectionItemId, uploadError)

            // يمكنك اختيار التوقف هنا أو إكمال الرفع بدون صورة
          }
        } else if (typeof item.imageUrl === 'string') {
          // إذا كانت الصورة رابطاً موجوداً أصلاً
          finalImageUrl = item.imageUrl
        }

        // 2. إرسال النتيجة النهائية مع رابط الصورة الصحيح
        await inspectionResults(inspectionId, {
          ...item,
          isCompliant: item.value === 'Yes',
          imageUrl: finalImageUrl || ''
        })

        setCurrentStep(prev => ({ ...prev, current: i + 1 }))
      }

      // 3. الإنهاء النهائي والتوقيع
      setCurrentStep({ message: 'جاري إغلاق التفتيش والتوقيع...', total: 0, current: 0 })

      // ملاحظة: تأكد أن دالة inspectionEnd مهيئة لاستقبال ملف التوقيع (Blob/File)
      // إذا كان الـ signature من نوع Base64 قد تحتاج لتحويله.
      await inspectionEnd(inspectionId, formData.signature)

      setLocalAnswers([])
      onSuccess?.()
      setOpen(false)
    } catch (error) {
      alert('حدث خطأ أثناء الرفع، تم حفظ ما تم رفعه بنجاح، يمكنك المحاولة مرة أخرى لاحقاً.')
    }
  }

  const completedCount = watch('results')?.filter(r => r.isAcceptedLocally || r.isSavedInDB).length || 0

  return (
    <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='md' scroll='body'>
      <DialogTitle>
        <Box display='flex' justifyContent='space-between' alignItems='center'>
          <div className='flex items-center gap-3'>
            <div className='flex items-center justify-center aspect-square w-10 bg-[var(--mui-palette-primary-main)] rounded-full shadow-sm'>
              <Play size={20} className='text-[var(--mui-palette-primary-contrastText)] ' />
            </div>
            <Typography variant='h5' fontWeight='bold' sx={{ lineHeight: 1 }}>
              {dictionary['module_2'].inspections['inspection-perform']}
            </Typography>
          </div>
          <Typography variant='subtitle1' color='primary.main' fontWeight='bold'>
            المكتمل: {completedCount} / {questions.length}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {status === 'loading' && (
          <Box py={10} textAlign='center'>
            <CircularProgress />
            <Typography mt={2}>جاري التحضير...</Typography>
          </Box>
        )}

        {isSubmitting && (
          <Box py={5} textAlign='center'>
            <CircularProgress variant='determinate' value={(currentStep.current / currentStep.total) * 100} size={60} />
            <Typography mt={2} fontWeight='bold'>
              {currentStep.message}
            </Typography>
            {currentStep.total > 0 && (
              <Typography variant='caption'>
                {currentStep.current} من {currentStep.total}
              </Typography>
            )}
          </Box>
        )}

        {status === 'success' && !isSubmitting && (
          <div className='space-y-6'>
            {fields.map((field, index) => {
              const result = watch(`results.${index}`)
              const isLocked = result.isSavedInDB
              const isAccepted = result.isAcceptedLocally

              return (
                <Card
                  key={field.id}
                  variant='outlined'
                  sx={{ borderColor: isLocked ? 'success.main' : isAccepted ? 'primary.light' : 'divider' }}
                >
                  <CardContent>
                    <Typography variant='body1' fontWeight='600' mb={2}>
                      {index + 1}. {lang === 'ar' ? questions[index]?.textAr : questions[index]?.text}
                    </Typography>

                    <Controller
                      name={`results.${index}.value`}
                      control={control}
                      render={({ field }) => (
                        <RadioGroup {...field} row>
                          <FormControlLabel value='Yes' control={<Radio />} label='مطابق' disabled={isLocked} />
                          <FormControlLabel value='No' control={<Radio />} label='غير مطابق' disabled={isLocked} />
                        </RadioGroup>
                      )}
                    />

                    {isLocked && (
                      <Alert severity='success' icon={<CheckCircle2 size={18} />} sx={{ mt: 2 }}>
                        تم رفع هذه الإجابة مسبقاً بنجاح.
                      </Alert>
                    )}

                    {result.value && !isLocked && (
                      <Box mt={2} className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <Controller
                          name={`results.${index}.note`}
                          control={control}
                          render={({ field }) => (
                            <TextField {...field} fullWidth label='Note (EN)' size='small' disabled={isLocked} />
                          )}
                        />
                        <Controller
                          name={`results.${index}.noteAr`}
                          control={control}
                          render={({ field }) => (
                            <TextField {...field} fullWidth label='الملاحظة (AR)' size='small' disabled={isLocked} />
                          )}
                        />
                        <Box className='md:col-span-2'>
                          <Controller
                            name={`results.${index}.imageUrl`}
                            control={control}
                            render={({ field }) => (
                              <FileUploader value={field.value} onChange={field.onChange} label='صورة توثيقية' />
                            )}
                          />
                        </Box>
                      </Box>
                    )}

                    {!isLocked && (
                      <Box mt={2} display='flex' justifyContent='flex-end'>
                        <Button
                          variant={isAccepted ? 'outlined' : 'contained'}
                          color={isAccepted ? 'secondary' : 'primary'}
                          size='small'
                          onClick={() => handleLocalAccept(index)}
                          sx={{
                            visibility: result.value ? 'visible' : 'hidden',
                            transition: 'all 0.2s'
                          }}
                          startIcon={isAccepted ? <CheckCircle2 size={16} /> : null}
                        >
                          {isAccepted ? 'تعديل الإجابة' : 'اعتماد الإجابة'}
                        </Button>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              )
            })}

            <Box mt={4} p={4} border='1px dashed' borderColor='divider' textAlign='center'>
              <Typography variant='h6' fontWeight='bold' sx={{ mb: 1 }}>
                توقيع المفتش المسؤول
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 4 }}>
                بمجرد التوقيع هنا، أنت تؤكد إغلاق التفتيش واعتماد كافة الإجابات المرفوعة.
              </Typography>
              <Controller
                name='signature'
                control={control}
                render={({ field, fieldState }) => (
                  <Box>
                    <SignaturePadField value={field.value} onChange={field.onChange} />
                    {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                  </Box>
                )}
              />
            </Box>
          </div>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, mt: 4, mb: 1 }}>
        <Button onClick={() => setOpen(false)} color='inherit'>
          إلغاء
        </Button>
        <Button
          variant='contained'
          onClick={handleSubmit(onFinalSubmit)}
          disabled={isSubmitting || completedCount !== questions.length}
        >
          {isSubmitting ? 'جاري الرفع النهائي...' : 'إنهاء و حفظ التفتيش'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default InspectionPerform
