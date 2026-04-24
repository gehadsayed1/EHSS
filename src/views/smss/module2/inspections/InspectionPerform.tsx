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
  LinearProgress,
  Box,
  FormHelperText,
  CircularProgress,
  Alert
} from '@mui/material'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'

import { Play } from 'lucide-react'

import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import type { InspectionDataType } from '@/services/operationsSafetyServices'
import {
  getInspectionChecklistItems,
  getInspectionTemplate,
  inspectionEnd,
  inspectionResults,
  inspectionStart
} from '@/services/operationsSafetyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

const ItemResultSchema = v.pipe(
  v.object({
    inspectionItemId: v.string(),
    value: v.string(),
    isCompliant: v.boolean(),
    note: v.optional(v.string(), ''),
    noteAr: v.optional(v.string(), ''),
    imageUrl: v.optional(v.any())
  }),
  v.forward(
    v.check(input => {
      const hasNoteEn = !!input.note?.trim()
      const hasNoteAr = !!input.noteAr?.trim()

      return hasNoteEn === hasNoteAr
    }, 'يجب إدخال الملاحظة باللغتين معاً'),
    ['note']
  )
)

const InspectionPerformFormSchema = v.object({
  results: v.array(ItemResultSchema),
  signature: v.pipe(
    v.any(),
    v.description('التوقيع مطلوب'),
    v.check(input => !!input, 'التوقيع مطلوب لإنهاء التفتيش وإرسال التقرير')
  )
})

type InspectionFormType = v.InferInput<typeof InspectionPerformFormSchema>

interface Question {
  id: string
  text: string
  textAr: string
}

const InspectionPerform = ({
  open,
  setOpen,
  inspectionData
}: {
  open: boolean
  setOpen: any
  inspectionData: InspectionDataType
}) => {
  const { lang } = useParams()
  const dictionary = useDictionary()
  const { id: inspectionId, templateId } = inspectionData

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [loadingMessage, setLoadingMessage] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [lockedIds, setLockedIds] = useState<string[]>([])
  const [loadingId, setLoadingId] = useState<string | null>(null)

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

  const { fields } = useFieldArray({ control, name: 'results' })

  const startAndFetchData = useCallback(async () => {
    if (!templateId) return

    setStatus('loading')

    setLockedIds([])

    try {
      setLoadingMessage(dictionary['module_2'].inspections['inspection-perform-loading'])

      await inspectionStart(inspectionId)

      const { checklistId } = await getInspectionTemplate(templateId)

      const questionsRes = await getInspectionChecklistItems(checklistId)

      setQuestions(questionsRes)

      reset({
        results: questionsRes.map(q => ({
          inspectionItemId: q.id,
          value: '',
          isCompliant: true,
          note: '',
          noteAr: '',
          imageUrl: ''
        })),
        signature: null
      })

      setStatus('success')
    } catch (error) {
      console.error('Initialization Error:', error)
      setStatus('error')
    }
  }, [templateId, inspectionId, reset])

  useEffect(() => {
    if (open) startAndFetchData()
  }, [open, startAndFetchData])

  const handleSaveQuestion = async (index: number) => {
    const questionId = questions[index].id
    const isValid = await trigger(`results.${index}`)

    if (!isValid) return

    setLoadingId(questionId)

    try {
      const data = getValues(`results.${index}`)

      const formattedImageUrl = data.imageUrl && typeof data.imageUrl === 'object' ? data.imageUrl.path : data.imageUrl

      await inspectionResults(inspectionId, {
        ...data,
        isCompliant: data.value === 'Yes' ? true : false,
        imageUrl: formattedImageUrl || ''
      })
      setLockedIds(prev => [...prev, questionId])
    } catch (error) {
      alert('حدث خطأ أثناء حفظ الإجابة، يرجى المحاولة مرة أخرى.')
    } finally {
      setLoadingId(null)
    }
  }

  const onFinalSubmit = async (data: InspectionFormType) => {
    try {
      await inspectionEnd(inspectionId, data.signature)
      setOpen(false)
    } catch (error) {
      alert('فشل في إنهاء التفتيش.')
    }
  }

  const handleClose = () => {
    setOpen(false)
  }

  console.log(errors)

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      sx={{ '& .MuiDialog-paper': { background: 'var(--c1-bg-color)' } }}
    >
      <div className='[background:var(--c1-bg-linear)]'>
        <DialogTitle>
          <Box display='flex' justifyContent='space-between' alignItems='center'>
            <div className='flex items-center gap-3'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Play className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <Typography variant='h4' fontWeight='bold'>
                {dictionary['module_2'].inspections['inspection-perform']}
              </Typography>
            </div>

            {status === 'success' && (
              <Box display='flex' flexDirection='column' alignItems='flex-end' gap={1}>
                <Typography
                  variant='caption'
                  sx={{
                    fontWeight: 600,
                    color: 'inherit',
                    fontSize: '1rem',
                    display: 'flex',
                    flexDirection: 'row'
                  }}
                >
                  {dictionary['module_2'].inspections['items-closed']} {lockedIds.length}{' '}
                  {dictionary['module_2'].inspections['from']} {questions.length}
                </Typography>
              </Box>
            )}
          </Box>
        </DialogTitle>

        <DialogContent dividers>
          {/* شاشة التحميل */}
          {status === 'loading' && (
            <Box py={10} display='flex' flexDirection='column' alignItems='center'>
              <CircularProgress size={60} thickness={4} />
              <Typography sx={{ mt: 3, color: 'text.secondary' }}>{loadingMessage}</Typography>
            </Box>
          )}

          {/* شاشة الخطأ */}
          {status === 'error' && (
            <Box py={8} textAlign='center'>
              <Alert severity='error' variant='outlined' sx={{ mb: 4, justifyContent: 'center' }}>
                {dictionary['module_2'].inspections['inspection-perform-error']}
              </Alert>
              <Button variant='contained' onClick={startAndFetchData} startIcon={<i className='ri-refresh-line' />}>
                {dictionary['module_2'].inspections.retry}
              </Button>
            </Box>
          )}

          {/* عرض الأسئلة عند النجاح */}
          {status === 'success' && (
            <div className='space-y-5 h-[30rem]'>
              {fields.map((field, index) => {
                const isLocked = lockedIds.includes(questions[index]?.id)
                const selectedValue = watch(`results.${index}.value`)

                return (
                  <Card
                    key={field.id}
                    variant='outlined'
                    sx={{
                      borderColor: isLocked ? 'success.main' : 'divider',
                      transition: '0.3s'
                    }}
                  >
                    <CardContent>
                      <Typography variant='body1' sx={{ mb: 2, fontWeight: 500 }}>
                        {index + 1}. {lang === 'ar' ? questions[index]?.textAr : questions[index]?.text}
                      </Typography>

                      <Controller
                        name={`results.${index}.value`}
                        control={control}
                        render={({ field }) => (
                          <RadioGroup {...field} row>
                            <FormControlLabel value='Yes' control={<Radio />} label='نعم' disabled={isLocked} />
                            <FormControlLabel value='No' control={<Radio />} label='لا' disabled={isLocked} />
                          </RadioGroup>
                        )}
                      />

                      {selectedValue && (
                        <Box mt={3} className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                          {/* English Note Field */}
                          <Controller
                            name={`results.${index}.note`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                fullWidth
                                multiline
                                rows={2}
                                label='Note (EN)'
                                size='small'
                                disabled={isLocked}
                                onChange={e => {
                                  field.onChange(e) // تحديث القيمة العادية
                                  trigger(`results.${index}.noteAr`) // تفعيل فحص الحقل المقابل
                                }}
                                error={!!errors.results?.[index]?.note}
                                helperText={errors.results?.[index]?.note?.message}
                              />
                            )}
                          />

                          {/* Arabic Note Field */}
                          <Controller
                            name={`results.${index}.noteAr`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                fullWidth
                                multiline
                                rows={2}
                                label='الملاحظة (AR)'
                                size='small'
                                disabled={isLocked}
                                onChange={e => {
                                  field.onChange(e) // تحديث القيمة العادية
                                  trigger(`results.${index}.note`) // تفعيل فحص الحقل الذي يحمل الخطأ (مهم جداً)
                                }}
                                error={!!errors.results?.[index]?.note}
                                helperText={errors.results?.[index]?.note?.message}
                              />
                            )}
                          />

                          <Box className='md:col-span-2' sx={{ opacity: isLocked ? 0.6 : 1 }}>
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
                            variant='contained'
                            color='primary'
                            onClick={() => handleSaveQuestion(index)}
                            disabled={loadingId === questions[index]?.id || !selectedValue}
                            size='small'
                          >
                            {loadingId === questions[index]?.id ? (
                              <CircularProgress size={18} color='inherit' />
                            ) : (
                              'اعتماد الإجابة'
                            )}
                          </Button>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                )
              })}

              <Box mt={4} p={4} sx={{ borderRadius: 2, textAlign: 'center' }}>
                <Typography variant='h6' gutterBottom>
                  توقيع المفتش المسؤول
                </Typography>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                  بالتوقيع هنا، أنت تؤكد صحة البيانات التي تم رصدها في هذا التفتيش.
                </Typography>
                <Controller
                  name='signature'
                  control={control}
                  render={({ field, fieldState }) => (
                    <Box mb={4}>
                      <SignaturePadField value={field.value} onChange={field.onChange} />
                      {fieldState.error && (
                        <FormHelperText error sx={{ textAlign: 'center' }}>
                          {fieldState.error.message}
                        </FormHelperText>
                      )}
                    </Box>
                  )}
                />
              </Box>
            </div>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 4 }}>
          <div className='mt-4'>
            <Button onClick={() => setOpen(false)} color='inherit'>
              {dictionary['module_2'].inspections.cancel}
            </Button>
            {status === 'success' && (
              <Button variant='contained' color='primary' onClick={handleSubmit(onFinalSubmit)} disabled={isSubmitting}>
                {isSubmitting
                  ? dictionary['module_2'].inspections.saving
                  : dictionary['module_2'].inspections['ending-inspection']}
              </Button>
            )}
          </div>
        </DialogActions>
      </div>
    </Dialog>
  )
}

export default InspectionPerform
