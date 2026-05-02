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
  Divider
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
      notes: ''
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
        notes: data.notes || undefined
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

      <Typography variant='subtitle1' fontWeight={700}>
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
          {evaluations.map(ev => (
            <Card key={ev.id} variant='outlined' sx={{ borderRadius: onEmbeddedClose ? 0 : 2 }}>
              <CardContent>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                  {ev.createdAt ? new Date(ev.createdAt).toLocaleString(locale === 'ar' ? 'ar-EG' : undefined) : ev.id}
                </Typography>
                <Typography variant='body2'>
                  <strong>{t.trainerPerformance || 'Trainer'}:</strong>{' '}
                  {evaluationRatingLabel(ev.trainerPerformance)}
                </Typography>
                <Typography variant='body2'>
                  <strong>{t.contentQuality || 'Content'}:</strong> {evaluationRatingLabel(ev.contentQuality)}
                </Typography>
                <Typography variant='body2'>
                  <strong>{t.overallSatisfaction || 'Satisfaction'}:</strong>{' '}
                  {evaluationRatingLabel(ev.overallSatisfaction)}
                </Typography>
                {ev.notes ? (
                  <Typography variant='body2' sx={{ mt: 1 }}>
                    <strong>{t.notes || 'Notes'}:</strong> {ev.notes}
                  </Typography>
                ) : null}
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
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          width: '100%',
          maxWidth: onEmbeddedClose ? '100%' : 520,
          alignSelf: onEmbeddedClose ? 'stretch' : 'flex-start'
        }}
      >
        <Controller
          name='trainerPerformance'
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <TextField {...field} select fullWidth label={t.trainerPerformance || 'Trainer performance'}>
              {RATINGS.map(r => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name='contentQuality'
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <TextField {...field} select fullWidth label={t.contentQuality || 'Content quality'}>
              {RATINGS.map(r => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name='overallSatisfaction'
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <TextField {...field} select fullWidth label={t.overallSatisfaction || 'Overall satisfaction'}>
              {RATINGS.map(r => (
                <MenuItem key={r} value={r}>
                  {r}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name='notes'
          control={control}
          render={({ field }) => (
            <TextField {...field} fullWidth multiline minRows={3} label={t.notes || 'Notes'} />
          )}
        />

        <Button
          type='submit'
          variant='contained'
          disabled={submitting}
          sx={{ alignSelf: onEmbeddedClose ? 'stretch' : 'flex-start', mt: 0.5 }}
        >
          {submitting ? <CircularProgress size={22} color='inherit' /> : (t.evaluationSubmit || 'Submit')}
        </Button>
      </Box>
    </Box>
  )
}

export default SessionEvaluationView
