'use client'

import React, { useEffect, useState } from 'react'

import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
  TextField,
  Grid,
  IconButton,
  CircularProgress,
  MenuItem
} from '@mui/material'
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import type {
  APIInterviewAnswer,
  InterviewPayload,
  CategoryFormItem,
  InterviewFormValues
} from '@/types/incidents'
import { saveInvestigationInterview } from '@/services/incident/investigations'
import { useDictionary } from '@/contexts/DictionaryContext'
import { W5H_SECTIONS, PREDEFINED_QUESTIONS } from '../constants'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { useAppPermission } from '@/hooks/usePermissions'

type Props = {
  taskId: string
  locale: string
  initialData?: APIInterviewAnswer[]
  onSuccess?: () => void
}


const QuestionRow = ({ nestIndex, localIndex, control, locale, remove, predefinedList, totalCount, disabled }: any) => {
  const { hasPermission, hasAnyPermission } = useAppPermission()
  const canEdit = hasAnyPermission(['Investigations.Edit', 'Investigations.Interview'])

  const selectedKey = useWatch({
    control,
    name: `answers.${nestIndex}.questions.${localIndex}.selectedKey`
  })

  const isCustom = selectedKey === 'custom'

  return (
    <Box
      sx={{
        mb: totalCount > 1 ? 4 : 2,
        p: 3,
        pt: 5,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 0,
        position: 'relative',
        bgcolor: 'background.paper'
      }}
    >
      {!disabled && (
        <IconButton
          onClick={() => remove(localIndex)}
          size="small"
          color="error"
          sx={{ position: 'absolute', top: 8, right: 8 }}
        >
          <i className="ri-delete-bin-line" />
        </IconButton>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Controller
            name={`answers.${nestIndex}.questions.${localIndex}.selectedKey`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                fullWidth
                variant="filled"
                label={locale === 'ar' ? 'اختر سؤالاً (أو اجعله مخصصًا)' : 'Select a question (or Custom)'}
                disabled={disabled}
                onChange={(e) => {
                  const val = e.target.value

                  field.onChange(val)
                }}
              >
                {predefinedList.map((opt: any) => (
                  <MenuItem key={opt.key} value={opt.key}>
                    {locale === 'ar' ? opt.ar : opt.en}
                  </MenuItem>
                ))}
                <MenuItem value="custom" sx={{ fontStyle: 'italic', color: 'primary.main', fontWeight: 600 }}>
                  <i className="ri-add-circle-line" style={{ marginRight: 8, marginLeft: locale === 'ar' ? 8 : 0 }} />
                  {locale === 'ar' ? 'سؤال آخر (مخصص)' : 'Another Question (Custom)'}
                </MenuItem>
              </TextField>
            )}
          />

          <Controller
            name={`answers.${nestIndex}.questions.${localIndex}`}
            control={control}
            render={({ field }) => {
              const currentVal = field.value

              if (!currentVal) return <></>

              // Auto populate if predefined
              if (!isCustom && currentVal.selectedKey) {
                const match = predefinedList.find((x: any) => x.key === currentVal.selectedKey)

                if (match && (currentVal.question !== match.en || currentVal.questionAr !== match.ar)) {
                  setTimeout(() => field.onChange({ ...currentVal, question: match.en, questionAr: match.ar }), 0)
                }
              }

              return (
                <Box sx={{ mt: isCustom ? 3 : 0, display: isCustom ? 'block' : 'none' }}>
                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        variant="filled"
                        label={locale === 'ar' ? 'السؤال (EN)' : 'Question (EN)'}
                        value={currentVal.question || ''}
                        disabled={!canEdit}
                        onChange={(e) => field.onChange({ ...currentVal, question: e.target.value })}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        fullWidth
                        variant="filled"
                        label={locale === 'ar' ? 'السؤال (AR)' : 'Question (AR)'}
                        value={currentVal.questionAr || ''}
                        disabled={!canEdit}
                        onChange={(e) => field.onChange({ ...currentVal, questionAr: e.target.value })}
                        dir="rtl"
                      />
                    </Grid>
                  </Grid>
                </Box>
              )
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name={`answers.${nestIndex}.questions.${localIndex}.answer`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                variant="filled"
                label={locale === 'ar' ? 'الإجابة (EN)' : 'Answer (EN)'}
                placeholder={locale === 'ar' ? 'ادخل الإجابة...' : 'Enter the answer...'}
                disabled={!canEdit}
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name={`answers.${nestIndex}.questions.${localIndex}.answerAr`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                variant="filled"
                label={locale === 'ar' ? 'الإجابة (AR)' : 'Answer (AR)'}
                placeholder={locale === 'ar' ? 'ادخل الإجابة بالعربية...' : 'Enter the Arabic answer...'}
                disabled={!canEdit}
                dir="rtl"
              />
            )}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Controller
            name={`answers.${nestIndex}.questions.${localIndex}.notes`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                variant="filled"
                label={locale === 'ar' ? 'ملاحظات إضافية' : 'Additional Notes'}
                multiline
                rows={2}
                disabled={!canEdit}
              />
            )}
          />
        </Grid>
      </Grid>
    </Box>
  )
}

// Subcomponent heavily isolates array handling context per Category
const CategoryAccordion = ({ nestIndex, control, locale, section, expanded, onChange }: { nestIndex: number, control: any, locale: string, section: typeof W5H_SECTIONS[0], expanded: boolean, onChange: (event: React.SyntheticEvent, isExpanded: boolean) => void }) => {
  const { hasPermission, hasAnyPermission } = useAppPermission()
  const canEdit = hasAnyPermission(['Investigations.Edit', 'Investigations.Interview'])

  const { fields, append, remove } = useFieldArray({
    control,
    name: `answers.${nestIndex}.questions`
  })

  // Lookup constants
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const predefinedList = PREDEFINED_QUESTIONS[section.type] || []

  return (
    <Accordion
      expanded={expanded}
      onChange={onChange}
      sx={{
        mb: 3,
        '&:before': { display: 'none' },
        boxShadow: 'none',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px !important'
      }}
    >
      <AccordionSummary
        expandIcon={<i className="ri-arrow-down-s-line" />}
        sx={{
          bgcolor: 'action.hover',
          borderRadius: '8px',
          '&.Mui-expanded': { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            bgcolor: 'primary.lighter',
            color: 'primary.main',
            borderRadius: '4px',
            px: 1.5,
            py: 0.5,
            fontWeight: 700
          }}>
            {section.type}
          </Box>
          <Box>
            <Typography variant="subtitle2" fontWeight={700}>
              {locale === 'ar' ? section.labelAr : section.labelEn}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {locale === 'ar' ? section.descAr : section.descEn}
            </Typography>
          </Box>
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ p: 4 }}>
        {fields.map((item: any, localIndex: number) => (
          <QuestionRow
            key={item.id}
            localIndex={localIndex}
            nestIndex={nestIndex}
            control={control}
            locale={locale}
            remove={remove}
            predefinedList={predefinedList}
            totalCount={fields.length}
            disabled={!canEdit}
          />
        ))}

         {canEdit && (
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<i className="ri-add-line" />}
              onClick={() => append({ isCustom: false, selectedKey: '', question: '', questionAr: '', answer: '', answerAr: '', notes: '' })}
              size="small"
              sx={{ borderStyle: 'dashed' }}
            >
              {locale === 'ar' ? 'إضافة سؤال سبق إعداده' : 'Add Predefined Question'}
            </Button>

            <Button
              variant="outlined"
              color="secondary"
              startIcon={<i className="ri-add-circle-line" />}
              onClick={() => append({ isCustom: true, selectedKey: 'custom', question: '', questionAr: '', answer: '', answerAr: '', notes: '' })}
              size="small"
              sx={{ borderStyle: 'dashed' }}
            >
              {locale === 'ar' ? 'إضافة سؤال مخصص' : 'Add Custom Question'}
            </Button>
          </Box>
        )}
      </AccordionDetails>
    </Accordion>
  )
}

const InterviewSection = ({ taskId, locale, initialData, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [expandedAccordion, setExpandedAccordion] = useState<number | false>(0)

  const { hasPermission, hasAnyPermission } = useAppPermission()
  const canEdit = hasAnyPermission(['Investigations.Edit', 'Investigations.Interview'])

  const { control, handleSubmit, reset } = useForm<InterviewFormValues>({
    defaultValues: {
      answers: []
    }
  })

  // Only master categories field array
  const { fields } = useFieldArray({
    control,
    name: 'answers'
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Always enforce exactly 6 categories to maintain the W5H visual structure
        const baseCategories: CategoryFormItem[] = W5H_SECTIONS.map(s => ({
          internalKey: s.type,
          category: s.labelEn,
          categoryAr: s.labelAr,
          questions: [] // defaults to empty
        }))

        // Use initialData instead of network GET because the GET method is strictly 405 Not Allowed
        if (initialData && initialData.length > 0) {
          // Merge API answers into predefined base structure
          initialData.forEach((apiAns: APIInterviewAnswer) => {
            const targetSection = baseCategories.find(c => c.category === apiAns.category || c.categoryAr === apiAns.categoryAr)

            if (targetSection) {
              targetSection.questions = apiAns.questions.map(q => {
                 // Try to match it back to predefined if string matches
                 const predefList = PREDEFINED_QUESTIONS[targetSection.internalKey] || []
                 const match = predefList.find(x => x.en === q.question || x.ar === q.questionAr)


return {
                   isCustom: !match,
                   selectedKey: match ? match.key : 'custom',
                   question: q.question,
                   questionAr: q.questionAr,
                   answer: q.answer,
                   answerAr: q.answerAr,
                   notes: q.notes || ''
                 }
              })
            }
          })
        }

        reset({ answers: baseCategories })
      } catch (error) {
        console.error('Failed to load interviews', error)


        // Fallback to empty 6 structures
        const baseCategories: CategoryFormItem[] = W5H_SECTIONS.map(s => ({
          internalKey: s.type,
          category: s.labelEn,
          categoryAr: s.labelAr,
          questions: []
        }))

        reset({ answers: baseCategories })
      } finally {
        setFetching(false)
      }
    }

    fetchData()
  }, [taskId, reset])

  const onSubmit = async (data: InterviewFormValues) => {
    let hasValidationErrors = false
    let langError = ''

    // Deep clean payload
    const finalAnswers: APIInterviewAnswer[] = []

    data.answers.forEach(categoryGroup => {
       const validQuestions: any[] = []

       categoryGroup.questions.forEach(q => {
          // Verify if it's completely blank
          const isBlank = !q.question.trim() && !q.questionAr.trim() && !q.answer.trim() && !q.answerAr.trim()

          if (!isBlank) {
            // Require BOTH languages for data integrity as per user's strict bilingual request
            if (!q.question.trim() || !q.questionAr.trim() || !q.answer.trim() || !q.answerAr.trim()) {
               hasValidationErrors = true
               langError = locale === 'ar' ? 'يرجى ملء جميع الحقول بالعربية والإنجليزية للحقول المعبأة' : 'Please fill all fields in both Arabic and English for the filled questions'
            }

            // Regex Check
            if (q.question && !ENGLISH_REGEX.test(q.question)) {
              hasValidationErrors = true
              langError = locale === 'ar' ? 'الأسئلة (EN) يجب أن تكون بالإنجليزية فقط' : 'Questions (EN) must be in English characters only'
            }

            if (q.questionAr && !ARABIC_REGEX.test(q.questionAr)) {
              hasValidationErrors = true
              langError = locale === 'ar' ? 'الأسئلة (AR) يجب أن تكون بالعربية فقط' : 'Questions (AR) must be in Arabic characters only'
            }

            if (q.answer && !ENGLISH_REGEX.test(q.answer)) {
              hasValidationErrors = true
              langError = locale === 'ar' ? 'الأجوبة (EN) يجب أن تكون بالإنجليزية فقط' : 'Answers (EN) must be in English characters only'
            }

            if (q.answerAr && !ARABIC_REGEX.test(q.answerAr)) {
              hasValidationErrors = true
              langError = locale === 'ar' ? 'الأجوبة (AR) يجب أن تكون بالعربية فقط' : 'Answers (AR) must be in Arabic characters only'
            }

            validQuestions.push({
               question: q.question,
               questionAr: q.questionAr,
               answer: q.answer,
               answerAr: q.answerAr,
               notes: q.notes
            })
          }
       })

       if (validQuestions.length > 0) {
         finalAnswers.push({
           category: categoryGroup.category,
           categoryAr: categoryGroup.categoryAr,
           questions: validQuestions
         })
       }
    })

    if (hasValidationErrors) {
      toast.error(langError || (locale === 'ar' ? 'خطأ في التحقق من البيانات' : 'Validation Error'))

return
    }

    if (finalAnswers.length === 0) {
      toast.error(locale === 'ar' ? 'يرجى إدخال تحليل واحد على الأقل قبل الحفظ' : 'Please provide at least one valid analysis entry')

return
    }

    const payload: InterviewPayload = {
      taskId: taskId,
      answers: finalAnswers
    }

    setLoading(true)

    try {
      await saveInvestigationInterview(taskId, payload)
      toast.success(shared.SavedSuccessfully || 'Saved Successfully')
      onSuccess?.()
    } catch (error) {
      console.error('Failed to save interview data:', error)
      toast.error(shared.ErrorSaving || 'Error saving interview data')
    } finally {
      setLoading(false)
    }
  }

  const handleAccordionChange = (panelIdx: number) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpandedAccordion(isExpanded ? panelIdx : false)
  }

  if (fetching) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ p: 0 }}>
      {/* Header handled inside Drawer Tabs area or as separate piece, but we put Title + Submit here */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4, px: 6, mt: 4 }}>
        <Box>
           <Typography variant="h6" fontWeight={700} color="primary.main">
             {locale === 'ar' ? 'تحليل 5W + H' : '5W + H Analysis'}
           </Typography>
           <Typography variant="body2" color="text.secondary">
             {locale === 'ar' ? 'يرجى إكمال هذا التحليل قبل إغلاق التحقيق' : 'Please complete this analysis before closing the investigation'}
           </Typography>
        </Box>
        {canEdit && (
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <i className="ri-save-3-line" />}
            sx={{ minWidth: 120, fontWeight: 700 }}
          >
            {shared.Save || 'Save Analysis'}
          </Button>
        )}
      </Box>

      <Box sx={{ px: 6, pb: 6 }}>
        {fields.map((categoryItem: any, idx: number) => {
          const section = W5H_SECTIONS.find(s => s.type === categoryItem.internalKey)

          if (!section) return null

          return (
            <CategoryAccordion
              key={categoryItem.id}
              nestIndex={idx}
              control={control}
              locale={locale}
              section={section}
              expanded={expandedAccordion === idx}
              onChange={handleAccordionChange(idx)}
            />
          )
        })}
      </Box>
    </Box>
  )
}

export default InterviewSection
