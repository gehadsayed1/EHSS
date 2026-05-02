'use client'

import { useState } from 'react'

import { useRouter, useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import {
  Button,
  TextField,
  Box,
  Typography,
  CircularProgress,
  MenuItem,
  FormControlLabel,
  Checkbox
} from '@mui/material'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import StandardForm from '@components/form/StandardForm'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createProgram, updateProgram } from '@/services/training/programs'
import type { TrainingProgram } from '@/types/training'

interface ProgramFormProps {
  program?: TrainingProgram
  onSuccess?: () => void
  onCancel?: () => void
}

const ProgramForm = ({ program, onSuccess, onCancel }: ProgramFormProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const t = (dictionary as any)?.training?.programs || {}
  const shared = (dictionary as any)?.shared || {}

  const schema = v.object({
    id: v.optional(v.string()),
    name: v.pipe(v.string(), v.nonEmpty(t.validation?.nameRequired || 'Name is required')),
    nameAr: v.pipe(v.string(), v.nonEmpty(t.validation?.nameArRequired || 'Arabic Name is required')),
    category: v.pipe(v.number(), v.minValue(0, t.validation?.categoryRequired || 'Category is required')),
    deliveryType: v.pipe(v.number(), v.minValue(0, t.validation?.deliveryTypeRequired || 'Delivery Type is required')),
    targetDepartmentId: v.optional(v.nullable(v.string())),
    durationHours: v.pipe(v.number(), v.minValue(1, t.validation?.durationMin || 'Duration must be at least 1 hour')),
    objective: v.pipe(v.string(), v.nonEmpty(t.validation?.objectiveRequired || 'Objective is required')),
    objectiveAr: v.pipe(v.string(), v.nonEmpty(t.validation?.objectiveArRequired || 'Arabic Objective is required')),
    providerId: v.optional(v.nullable(v.string())),
    status: v.optional(v.number()),
    hasPreTest: v.boolean(),
    hasPostTest: v.boolean(),
    passingScore: v.pipe(
      v.number(),
      v.minValue(0, t.validation?.passingScoreMin || 'Passing score cannot be negative'),
      v.maxValue(100, t.validation?.passingScoreMax || 'Max 100')
    )
  })

  type Schema = v.InferInput<typeof schema>

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<Schema>({
    resolver: valibotResolver(schema),
    defaultValues: {
      id: program?.id || '',
      name: program?.name || '',
      nameAr: program?.nameAr || '',
      category: program?.category ?? 0,
      deliveryType: program?.deliveryType ?? 0,
      targetDepartmentId: program?.targetDepartmentId || null,
      durationHours: program?.durationHours || 0,
      objective: program?.objective || '',
      objectiveAr: program?.objectiveAr || '',
      providerId: program?.providerId || null,
      status: program?.status ?? 0,
      hasPreTest: program?.hasPreTest || false,
      hasPostTest: program?.hasPostTest || false,
      passingScore: program?.passingScore || 0
    }
  })

  const onSubmit = async (data: Schema) => {
    setLoading(true)

    try {
      if (program?.id) {
        await updateProgram(program.id, data)
        toast.success('Program updated successfully')
      } else {
        await createProgram(data as any)
        toast.success('Program created successfully')
      }

      if (onSuccess) onSuccess()
      else router.push(`/${locale}/training/programs`)
    } catch (error) {
      console.error(error)
      toast.error('Failed to save program')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StandardForm
      title={program ? t.edit : t.addNew}
      icon='ri-book-open-line'
      loading={loading}
      onCancel={onCancel || (() => router.back())}
      onSubmit={handleSubmit(onSubmit)}
    >
      <Controller
        name='name'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            variant='filled'
            label={t.programTitle + ' (EN)'}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
        )}
      />
      <Controller
        name='nameAr'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            variant='filled'
            label={t.programTitle + ' (AR)'}
            dir='rtl'
            error={Boolean(errors.nameAr)}
            helperText={errors.nameAr?.message}
          />
        )}
      />
      <Controller
        name='category'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            fullWidth
            variant='filled'
            label={t.category}
            onChange={e => field.onChange(Number(e.target.value))}
            error={Boolean(errors.category)}
            helperText={errors.category?.message}
          >
            <MenuItem value={0}>{t.categories?.[0]}</MenuItem>
            <MenuItem value={1}>{t.categories?.[1]}</MenuItem>
            <MenuItem value={2}>{t.categories?.[2]}</MenuItem>
            <MenuItem value={5}>{t.categories?.[5]}</MenuItem>
          </TextField>
        )}
      />
      <Controller
        name='deliveryType'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            fullWidth
            variant='filled'
            label={t.deliveryType}
            onChange={e => field.onChange(Number(e.target.value))}
            error={Boolean(errors.deliveryType)}
            helperText={errors.deliveryType?.message}
          >
            <MenuItem value={0}>{locale === 'ar' ? 'حضوري' : 'In-person'}</MenuItem>
            <MenuItem value={1}>{locale === 'ar' ? 'أون لاين' : 'Online'}</MenuItem>
            <MenuItem value={2}>{locale === 'ar' ? 'عملي' : 'Practical'}</MenuItem>
            <MenuItem value={3}>{locale === 'ar' ? 'ورشة عمل' : 'Workshop'}</MenuItem>
          </TextField>
        )}
      />
      <Controller
        name='durationHours'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            type='number'
            variant='filled'
            label={t.duration}
            onChange={e => field.onChange(Number(e.target.value))}
            error={Boolean(errors.durationHours)}
            helperText={errors.durationHours?.message}
          />
        )}
      />
      <Controller
        name='passingScore'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            type='number'
            variant='filled'
            label={t.passingScore}
            onChange={e => field.onChange(Number(e.target.value))}
            error={Boolean(errors.passingScore)}
            helperText={errors.passingScore?.message}
          />
        )}
      />
      <Box
        className='full-width'
        sx={{
          display: 'flex',
          gap: 6,
          bgcolor: 'action.hover',
          p: 4,
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Controller
          name='hasPreTest'
          control={control}
          render={({ field }) => (
            <FormControlLabel control={<Checkbox checked={field.value} onChange={field.onChange} />} label={t.hasPreTest} />
          )}
        />
        <Controller
          name='hasPostTest'
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={<Checkbox checked={field.value} onChange={field.onChange} />}
              label={t.hasPostTest}
            />
          )}
        />
      </Box>
      <Box className='full-width'>
        <Controller
          name='objective'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              multiline
              rows={3}
              variant='filled'
              label={t.objective + ' (EN)'}
              error={Boolean(errors.objective)}
              helperText={errors.objective?.message}
            />
          )}
        />
      </Box>
      <Box className='full-width'>
        <Controller
          name='objectiveAr'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              multiline
              rows={3}
              variant='filled'
              label={t.objective + ' (AR)'}
              dir='rtl'
              error={Boolean(errors.objectiveAr)}
              helperText={errors.objectiveAr?.message}
            />
          )}
        />
      </Box>
    </StandardForm>
  )
}

export default ProgramForm
