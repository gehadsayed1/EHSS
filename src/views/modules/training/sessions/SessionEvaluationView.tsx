'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  Grid,
  Rating
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import BilingualField from '@/components/form/BilingualField'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createEvaluation, deleteEvaluation, getEvaluationsForSession, updateEvaluation } from '@/services/training/evaluation'
import {
  evaluationRatingFromApi,
  evaluationDisplayName,
  type TrainingEvaluation,
  type EvaluationRatingUi
} from '@/types/training'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const RATINGS: EvaluationRatingUi[] = ['Poor', 'Fair', 'Good', 'VeryGood', 'Excellent']

const RATING_TO_STARS: Record<EvaluationRatingUi, number> = {
  Poor: 1,
  Fair: 2,
  Good: 3,
  VeryGood: 4,
  Excellent: 5
}

type EvalForm = {
  trainerPerformance: string
  contentQuality: string
  overallSatisfaction: string
  notes: string
  notesAr: string
}

const DEFAULT_EVAL_FORM: EvalForm = {
  trainerPerformance: 'Good',
  contentQuality: 'Good',
  overallSatisfaction: 'Good',
  notes: '',
  notesAr: ''
}

/** Prefer backend `message` (e.g. `{ message: "You have already evaluated this session" }`). */
const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const res = (error as { response?: { data?: unknown } }).response
    const data = res?.data

    if (typeof data === 'string' && data.trim()) return data.trim()

    if (data && typeof data === 'object') {
      const msg = (data as { message?: unknown }).message

      if (msg != null && String(msg).trim()) return String(msg).trim()
    }
  }

  return fallback
}

export type SessionEvaluationViewProps = {
  sessionId?: string
  onEmbeddedClose?: () => void
}

const SessionEvaluationView = ({ sessionId: sessionIdProp, onEmbeddedClose }: SessionEvaluationViewProps = {}) => {
  const params = useParams()
  const locale = params.lang as string
  const sessionId = sessionIdProp ?? (params.id as string)
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const evalLabels = (dictionary as any)?.training?.evaluation || {}
  const shared = (dictionary as any)?.shared || {}

  const ratingWordLocalized = (word: string): string => {
    const m: Record<string, string> = {
      Poor: evalLabels.poor || 'Poor',
      Fair: evalLabels.fair || 'Fair',
      Good: evalLabels.good || 'Good',
      VeryGood: evalLabels.veryGood || 'Very good',
      Excellent: evalLabels.excellent || 'Excellent'
    }

    return m[word] ?? word
  }


  // Convert API/UI rating value to a numeric star count (1-5).
  const ratingToStars = (value: string | number | null | undefined): number => {
    const ui = evaluationRatingFromApi(value)

    return RATING_TO_STARS[ui]
  }

  const [submitting, setSubmitting] = useState(false)
  const [listLoading, setListLoading] = useState(true)
  const [evaluations, setEvaluations] = useState<TrainingEvaluation[]>([])
  const [editingEvaluationId, setEditingEvaluationId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TrainingEvaluation | null>(null)

  const loadEvaluations = useCallback(async () => {
    if (!sessionId) return

    try {
      setListLoading(true)
      const data = await getEvaluationsForSession(sessionId)

      setEvaluations(data)
    } catch (error) {
      console.error(error)
      toast.error(t.loadFailed || 'Failed to load evaluations')
      setEvaluations([])
    } finally {
      setListLoading(false)
    }
  }, [sessionId, t.loadFailed])

  useEffect(() => {
    loadEvaluations()
  }, [loadEvaluations])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<EvalForm>({
    defaultValues: DEFAULT_EVAL_FORM
  })

  const startEdit = useCallback(
    (ev: TrainingEvaluation) => {
      setEditingEvaluationId(ev.id)
      reset({
        trainerPerformance: evaluationRatingFromApi(ev.trainerPerformance),
        contentQuality: evaluationRatingFromApi(ev.contentQuality),
        overallSatisfaction: evaluationRatingFromApi(ev.overallSatisfaction),
        notes: ev.notes ?? '',
        notesAr: ev.notesAr ?? ''
      })
    },
    [reset]
  )

  const cancelEdit = useCallback(() => {
    setEditingEvaluationId(null)
    reset(DEFAULT_EVAL_FORM)
  }, [reset])

  const onSubmit = async (data: EvalForm) => {
    const payload = {
      sessionId,
      trainerPerformance: data.trainerPerformance,
      contentQuality: data.contentQuality,
      overallSatisfaction: data.overallSatisfaction,
      notes: data.notes || undefined,
      notesAr: data.notesAr || undefined
    }

    try {
      setSubmitting(true)

      if (editingEvaluationId) {
        await updateEvaluation(editingEvaluationId, payload)
        toast.success(shared.messages?.success || 'Evaluation updated')
      } else {
        await createEvaluation(payload)
        toast.success(shared.messages?.success || 'Evaluation submitted')
      }

      setEditingEvaluationId(null)
      reset(DEFAULT_EVAL_FORM)
      await loadEvaluations()
    } catch (error) {
      console.error(error)
      const fallback = editingEvaluationId ? 'Failed to update evaluation' : 'Failed to submit evaluation'
      const msg = getApiErrorMessage(error, shared.messages?.error || fallback)

      toast.error(msg)

      if (!editingEvaluationId && msg.toLowerCase().includes('already')) {
        await loadEvaluations()
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      setSubmitting(true)
      await deleteEvaluation(deleteTarget.id)
      toast.success(shared.messages?.success || 'Evaluation deleted')
      setDeleteTarget(null)
      await loadEvaluations()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to delete evaluation')
    } finally {
      setSubmitting(false)
    }
  }

  const hasEvaluation = evaluations.length > 0
  const showEvaluationForm = (!listLoading && !hasEvaluation) || editingEvaluationId !== null

  const onePerSessionHint =
    t.evaluationOnePerSessionHint ||
    (locale === 'ar'
      ? 'يمكنك تقديم تقييم واحد لهذه الدورة. استخدم «تعديل» لتحديث التقييم.'
      : 'You can submit one evaluation for this session. Use Edit to update it.')

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, width: onEmbeddedClose ? '100%' : undefined }}>
      {!onEmbeddedClose ? (
        <Button
          component={Link}
          href={`/${locale}/training/sessions/${sessionId}`}
          variant='text'
          startIcon={<i className='ri-arrow-left-line' />}
          sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
        >
          {t.backToSession || 'Back to session'}
        </Button>
      ) : null}
      {!onEmbeddedClose ? (
        <Typography variant='h5' fontWeight={800}>
          {t.openEvaluation || 'Training evaluation'}
        </Typography>
      ) : null}

      <Typography variant='subtitle1' fontWeight={700} sx={{ mt: 3 }}>
        {hasEvaluation && evaluations.length === 1
          ? (t.evaluationSingleBlockTitle || (locale === 'ar' ? 'تقييم الدورة' : 'Session evaluation'))
          : (t.evaluationsListTitle || 'Submitted evaluations')}
      </Typography>
      {listLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress size={32} />
        </Box>
      ) : evaluations.length === 0 ? (
        <Typography color='text.secondary'>{t.noEvaluationsYet || 'No evaluations submitted for this session yet.'}</Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {evaluations.map((ev, index) => (
            <Card
              key={ev.id}
              elevation={0}
              sx={{
                border: onEmbeddedClose ? 'none' : '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
                bgcolor: onEmbeddedClose ? 'transparent' : 'background.paper',
                borderRadius: onEmbeddedClose ? 0 : 2
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant='subtitle2' color='text.primary' sx={{ fontWeight: 700 }}>
                      {evaluations.length === 1
                        ? (t.evaluationSingleCardTitle || (locale === 'ar' ? 'التقييم' : 'Evaluation'))
                        : `${t.evaluation || 'Evaluation'} #${evaluations.length - index}`}
                    </Typography>
                    {ev.evaluatedByName ? (
                      <Typography variant='body2' color='text.secondary' sx={{ mt: 1, lineHeight: 1.5 }}>
                        <Box component='span' sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          {t.evaluatedBy || (locale === 'ar' ? 'قيم بواسطة' : 'Evaluated by')}
                        </Box>{' '}
                        <Box component='span' sx={{ fontWeight: 700, color: 'text.primary' }}>
                          {ev.evaluatedByName}
                        </Box>
                      </Typography>
                    ) : null}
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
                      {ev.createdAt ? new Date(ev.createdAt).toLocaleString(locale === 'ar' ? 'ar-EG' : undefined) : ev.id}
                    </Typography>
                    <PermissionGate permission={PERMISSIONS.TRAINING_EVALUATION.VIEW}>
                      <Button
                        type='button'
                        size='small'
                        variant='outlined'
                        disabled={submitting}
                        onClick={() => startEdit(ev)}
                      >
                        {t.editEvaluation || (locale === 'ar' ? 'تعديل' : 'Edit')}
                      </Button>
                    </PermissionGate>
                    <PermissionGate permission={PERMISSIONS.TRAINING_EVALUATION.CREATE}>
                      <Button
                        type='button'
                        size='small'
                        variant='outlined'
                        color='error'
                        disabled={submitting}
                        onClick={() => setDeleteTarget(ev)}
                      >
                        {t.deleteEvaluation || (locale === 'ar' ? 'حذف' : 'Delete')}
                      </Button>
                    </PermissionGate>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    mb: ev.notes || ev.notesAr ? 2 : 0
                  }}
                >
                  {(
                    [
                      {
                        label: t.trainerPerformance || 'Trainer',
                        value: ev.trainerPerformance,
                        name: ev.trainerPerformanceName
                      },
                      {
                        label: t.contentQuality || 'Content',
                        value: ev.contentQuality,
                        name: ev.contentQualityName
                      },
                      {
                        label: t.overallSatisfaction || 'Satisfaction',
                        value: ev.overallSatisfaction,
                        name: ev.overallSatisfactionName
                      }
                    ] as const
                  ).map((row, idx) => {
                    const stars = ratingToStars(row.value)
                    const displayRaw = evaluationDisplayName(row.value, row.name)

                    const displayText = RATINGS.includes(displayRaw as EvaluationRatingUi)
                      ? ratingWordLocalized(displayRaw)
                      : displayRaw

                    return (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 1.5,
                          py: 0.75,
                          px: 0
                        }}
                      >
                        <Typography variant='subtitle1' component='span' sx={{ fontWeight: 700 }}>
                          {row.label}
                          {': '}
                        </Typography>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            direction: 'ltr',
                            flexWrap: 'wrap'
                          }}
                        >
                          <Rating
                            value={stars}
                            max={5}
                            readOnly
                            size='medium'
                            precision={1}
                            sx={{
                              '& .MuiRating-icon': { fontSize: '1.35rem' },
                              '& .MuiRating-iconFilled': { color: 'warning.main' }
                            }}
                          />
                          <Typography
                            variant='subtitle1'
                            component='span'
                            color='text.secondary'
                            sx={{ fontWeight: 700, lineHeight: 1.2 }}
                          >
                            {displayText}
                          </Typography>
                        </Box>
                      </Box>
                    )
                  })}
                </Box>
                {(ev.notes || ev.notesAr) && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography variant='body2'>
                      <strong>{t.notes || 'Notes'}:</strong> {locale === 'ar' ? (ev.notesAr || ev.notes) : (ev.notes || ev.notesAr)}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {showEvaluationForm ? (
        <>
          <Divider sx={{ my: 1 }} />

          {onEmbeddedClose && editingEvaluationId ? (
            <Typography variant='body2' fontWeight={700} color='primary'>
              {t.editEvaluation || (locale === 'ar' ? 'تعديل التقييم' : 'Update evaluation')}
            </Typography>
          ) : null}
          {!onEmbeddedClose ? (
            <Typography variant='subtitle1' fontWeight={700}>
              {editingEvaluationId
                ? (t.editEvaluation || (locale === 'ar' ? 'تعديل التقييم' : 'Update evaluation'))
                : (t.evaluationFormHeading || 'Add evaluation')}
            </Typography>
          ) : null}

          <Box
            component='form'
            onSubmit={handleSubmit(onSubmit)}
            sx={{
              width: '100%',
              maxWidth: onEmbeddedClose ? '100%' : 700,
              alignSelf: onEmbeddedClose ? 'stretch' : 'flex-start'
            }}
          >
            <Grid container spacing={3}>
              {(
                [
                  { name: 'trainerPerformance', label: t.trainerPerformance || 'Trainer performance' },
                  { name: 'contentQuality', label: t.contentQuality || 'Content quality' },
                  { name: 'overallSatisfaction', label: t.overallSatisfaction || 'Overall satisfaction' }
                ] as const
              ).map(spec => (
                <Grid key={spec.name} size={{ xs: 12, md: 4 }}>
                  <Controller
                    name={spec.name}
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <TextField {...field} select fullWidth size='small' label={spec.label}>
                        {RATINGS.map(r => (
                          <MenuItem key={r} value={r}>
                            {r}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>
              ))}

              <Grid size={{ xs: 12 }}>
                <BilingualField
                  label={t.notes || (locale === 'ar' ? 'ملاحظات' : 'Notes')}
                  enName='notes'
                  arName='notesAr'
                  control={control}
                  enError={errors.notes?.message as string | undefined}
                  arError={errors.notesAr?.message as string | undefined}
                  enRules={{
                    validate: (v: string) => {
                      const s = (v ?? '').trim()
                      if (!s) return true
                      if (!ENGLISH_REGEX.test(s)) return locale === 'ar' ? 'يجب الإكمال بالإنجليزية فقط' : 'Must be in English characters only'
                      return true
                    }
                  }}
                  arRules={{
                    validate: (v: string) => {
                      const s = (v ?? '').trim()
                      if (!s) return true
                      if (!ARABIC_REGEX.test(s)) return locale === 'ar' ? 'يجب الإكمال بالعربية فقط' : 'Must be in Arabic characters only'
                      return true
                    }
                  }}
                  multiline
                  rows={3}
                  defaultLang={(locale === 'ar' ? 'ar' : 'en') as 'ar' | 'en'}
                  variant='outlined'
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                  <PermissionGate permission={PERMISSIONS.TRAINING_EVALUATION.CREATE}>
                    <Button
                      type='submit'
                      variant='contained'
                      disabled={submitting}
                      sx={{ width: onEmbeddedClose && !editingEvaluationId ? '100%' : 'auto', minWidth: 150 }}
                    >
                      {submitting ? (
                        <CircularProgress size={22} color='inherit' />
                      ) : editingEvaluationId ? (
                        t.saveEvaluation || (locale === 'ar' ? 'حفظ' : 'Save')
                      ) : (
                        t.evaluationSubmit || 'Submit'
                      )}
                    </Button>
                  </PermissionGate>
                  {editingEvaluationId ? (
                    <Button type='button' variant='outlined' disabled={submitting} onClick={cancelEdit}>
                      {shared.cancel || (locale === 'ar' ? 'إلغاء' : 'Cancel')}
                    </Button>
                  ) : null}
                </Box>
              </Grid>
            </Grid>
          </Box>
        </>
      ) : hasEvaluation ? (
        <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
          {onePerSessionHint}
        </Typography>
      ) : null}

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        itemName={t.evaluation || 'Evaluation'}
        deleting={submitting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  )
}

export default SessionEvaluationView
