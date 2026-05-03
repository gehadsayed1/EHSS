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
  Chip
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createEvaluation, getEvaluationsForSession } from '@/services/training/evaluation'
import { evaluationRatingLabel, type TrainingEvaluation } from '@/types/training'

const RATINGS = ['Poor', 'Fair', 'Good', 'VeryGood', 'Excellent']

type EvalForm = {
  trainerPerformance: string
  contentQuality: string
  overallSatisfaction: string
  notes: string
  notesAr: string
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
  const shared = (dictionary as any)?.shared || {}

  const [submitting, setSubmitting] = useState(false)
  const [listLoading, setListLoading] = useState(true)
  const [evaluations, setEvaluations] = useState<TrainingEvaluation[]>([])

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

  const { control, handleSubmit, reset } = useForm<EvalForm>({
    defaultValues: {
      trainerPerformance: 'Good',
      contentQuality: 'Good',
      overallSatisfaction: 'Good',
      notes: '',
      notesAr: ''
    }
  })

  const onSubmit = async (data: EvalForm) => {
    try {
      setSubmitting(true)
      await createEvaluation({
        sessionId,
        trainerPerformance: data.trainerPerformance,
        contentQuality: data.contentQuality,
        overallSatisfaction: data.overallSatisfaction,
        notes: data.notes || undefined,
        notesAr: data.notesAr || undefined
      })
      toast.success(shared.messages?.success || 'Evaluation submitted')
      reset()
      await loadEvaluations()
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to submit evaluation')
    } finally {
      setSubmitting(false)
    }
  }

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
        {t.evaluationsListTitle || 'Submitted evaluations'}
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
            <Card key={ev.id} variant='outlined' sx={{ borderRadius: onEmbeddedClose ? 0 : 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant='subtitle2' color='text.primary' sx={{ fontWeight: 700 }}>
                    {t.evaluation || 'Evaluation'} #{evaluations.length - index}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 500 }}>
                    {ev.createdAt ? new Date(ev.createdAt).toLocaleString(locale === 'ar' ? 'ar-EG' : undefined) : ev.id}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: ev.notes || ev.notesAr ? 2 : 0 }}>
                  <Chip size='small' variant='tonal' color='primary' label={`${t.trainerPerformance || 'Trainer'}: ${evaluationRatingLabel(ev.trainerPerformance)}`} sx={{ fontWeight: 600 }} />
                  <Chip size='small' variant='tonal' color='info' label={`${t.contentQuality || 'Content'}: ${evaluationRatingLabel(ev.contentQuality)}`} sx={{ fontWeight: 600 }} />
                  <Chip size='small' variant='tonal' color='success' label={`${t.overallSatisfaction || 'Satisfaction'}: ${evaluationRatingLabel(ev.overallSatisfaction)}`} sx={{ fontWeight: 600 }} />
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

      <Divider sx={{ my: 1 }} />

      {!onEmbeddedClose ? (
        <Typography variant='subtitle1' fontWeight={700}>
          {t.evaluationFormHeading || 'Add evaluation'}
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
          <Grid size={{ xs: 4 }}>
            <Controller
              name='trainerPerformance'
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <TextField {...field} select fullWidth size='small' label={t.trainerPerformance || 'Trainer performance'}>
                  {RATINGS.map(r => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Controller
              name='contentQuality'
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <TextField {...field} select fullWidth size='small' label={t.contentQuality || 'Content quality'}>
                  {RATINGS.map(r => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
          <Grid size={{ xs: 4 }}>
            <Controller
              name='overallSatisfaction'
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <TextField {...field} select fullWidth size='small' label={t.overallSatisfaction || 'Overall satisfaction'}>
                  {RATINGS.map(r => (
                    <MenuItem key={r} value={r}>
                      {r}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>

          <Grid size={{ xs: 6 }}>
            <Controller
              name='notes'
              control={control}
              render={({ field }) => (
                <TextField {...field} fullWidth size='small' multiline minRows={3} label={locale === 'ar' ? 'ملاحظات (إنجليزي)' : (t.notes || 'Notes (English)')} />
              )}
            />
          </Grid>
          <Grid size={{ xs: 6 }}>
            <Controller
              name='notesAr'
              control={control}
              render={({ field }) => (
                <TextField {...field} fullWidth size='small' multiline minRows={3} label={locale === 'ar' ? 'ملاحظات (عربي)' : (t.notesAr || 'Notes (Arabic)')} />
              )}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Button
              type='submit'
              variant='contained'
              disabled={submitting}
              sx={{ width: onEmbeddedClose ? '100%' : 'auto', minWidth: 150 }}
            >
              {submitting ? <CircularProgress size={22} color='inherit' /> : (t.evaluationSubmit || 'Submit')}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}

export default SessionEvaluationView
