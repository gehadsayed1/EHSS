'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'

import { useRouter, useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import {
  TextField,
  Box,
  FormControlLabel,
  Checkbox,
  MenuItem,
  CircularProgress
} from '@mui/material'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import StandardForm from '@components/form/StandardForm'
import { useDictionary } from '@/contexts/DictionaryContext'
import { createProgram, updateProgram } from '@/services/training/programs'
import {
  fetchDepartmentsForPrograms,
  fetchExternalEntitiesForPrograms,
  type ProgramLookupItem
} from '@/services/training/programLookups'
import {
  PROGRAM_CATEGORY_API,
  PROGRAM_DELIVERY_API,
  programCategoryToApi,
  programDeliveryToApi,
  type CreateProgramRequest,
  type TrainingProgram,
  type UpdateProgramRequest
} from '@/types/training'

interface ProgramFormProps {
  program?: TrainingProgram
  onSuccess?: () => void
  onCancel?: () => void
}

const CATEGORY_LABEL_KEY: Record<(typeof PROGRAM_CATEGORY_API)[number], '0' | '1' | '2' | '5'> = {
  Developmental: '0',
  Qualification: '1',
  Specialized: '2',
  Workshops: '5'
}
const ENGLISH_TEXT_REGEX = /^[A-Za-z0-9\s.,'()\-&/:]+$/
const ARABIC_TEXT_REGEX = /^[\u0600-\u06FF0-9\s.,،'()\-&/:]+$/

const ProgramForm = ({ program, onSuccess, onCancel }: ProgramFormProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [departments, setDepartments] = useState<ProgramLookupItem[]>([])
  const [externalEntities, setExternalEntities] = useState<ProgramLookupItem[]>([])
  const [lookupsLoading, setLookupsLoading] = useState(true)

  const t = (dictionary as any)?.training?.programs || {}
  const shared = (dictionary as any)?.shared || {}

  const categoryPicklist = v.picklist(PROGRAM_CATEGORY_API, t.validation?.categoryRequired || 'Category is required')
  const deliveryPicklist = v.picklist(PROGRAM_DELIVERY_API, t.validation?.deliveryTypeRequired || 'Delivery Type is required')

  const schema = v.object({
    name: v.pipe(
      v.string(),
      v.nonEmpty(t.validation?.nameRequired || 'Name is required'),
      v.regex(ENGLISH_TEXT_REGEX, t.validation?.nameEnglishOnly || 'English letters only')
    ),
    nameAr: v.pipe(
      v.string(),
      v.nonEmpty(t.validation?.nameArRequired || 'Arabic Name is required'),
      v.regex(ARABIC_TEXT_REGEX, t.validation?.nameArabicOnly || 'Arabic letters only')
    ),
    category: categoryPicklist,
    deliveryType: deliveryPicklist,
    targetDepartmentId: v.optional(v.nullable(v.string())),
    durationHours: v.pipe(v.number(), v.minValue(1, t.validation?.durationMin || 'Duration must be at least 1 hour')),
    objective: v.pipe(
      v.string(),
      v.nonEmpty(t.validation?.objectiveRequired || 'Objective is required'),
      v.regex(ENGLISH_TEXT_REGEX, t.validation?.objectiveEnglishOnly || 'English letters only')
    ),
    objectiveAr: v.pipe(
      v.string(),
      v.nonEmpty(t.validation?.objectiveArRequired || 'Arabic Objective is required'),
      v.regex(ARABIC_TEXT_REGEX, t.validation?.objectiveArabicOnly || 'Arabic letters only')
    ),
    providerId: v.optional(v.nullable(v.string())),
    hasPreTest: v.boolean(),
    hasPostTest: v.boolean(),
    passingScore: v.pipe(
      v.number(),
      v.minValue(0, t.validation?.passingScoreMin || 'Passing score cannot be negative'),
      v.maxValue(100, t.validation?.passingScoreMax || 'Max 100')
    )
  })

  type Schema = v.InferInput<typeof schema>

  const defaultCategory = useMemo(() => programCategoryToApi(program?.category), [program?.category])
  const defaultDelivery = useMemo(() => programDeliveryToApi(program?.deliveryType), [program?.deliveryType])

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<Schema>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: program?.name || '',
      nameAr: program?.nameAr || '',
      category: defaultCategory,
      deliveryType: defaultDelivery,
      targetDepartmentId: program?.targetDepartmentId ?? '',
      durationHours: program?.durationHours || 0,
      objective: program?.objective || '',
      objectiveAr: program?.objectiveAr || '',
      providerId: program?.providerId ?? '',
      hasPreTest: program?.hasPreTest || false,
      hasPostTest: program?.hasPostTest || false,
      passingScore: program?.passingScore || 0
    }
  })

  const loadLookups = useCallback(async () => {
    try {
      setLookupsLoading(true)
      const [deps, ents] = await Promise.all([fetchDepartmentsForPrograms(), fetchExternalEntitiesForPrograms()])
      setDepartments(deps)
      setExternalEntities(ents)
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || 'Failed to load options')
    } finally {
      setLookupsLoading(false)
    }
  }, [shared.messages?.error])

  useEffect(() => {
    loadLookups()
  }, [loadLookups])

  const lookupLabel = useCallback(
    (row: ProgramLookupItem) => {
      if (locale === 'ar' && row.nameAr) return row.nameAr
      return row.name || row.label
    },
    [locale]
  )

  const deliveryLabel = useCallback(
    (code: (typeof PROGRAM_DELIVERY_API)[number]) => {
      switch (code) {
        case 'InPerson':
          return t.deliveryInPerson || 'In person'
        case 'Online':
          return t.deliveryOnline || 'Online'
        case 'Practical':
          return t.deliveryPractical || 'Practical'
        case 'Workshop':
          return t.deliveryWorkshop || 'Workshop'
        default:
          return code
      }
    },
    [t]
  )

  const categoryMenuLabel = useCallback(
    (code: (typeof PROGRAM_CATEGORY_API)[number]) => {
      const key = CATEGORY_LABEL_KEY[code]
      const fromDict = t.categories?.[key]
      return fromDict || code
    },
    [t]
  )

  const onSubmit = async (data: Schema) => {
    setLoading(true)

    const payload: CreateProgramRequest = {
      name: data.name.trim(),
      nameAr: data.nameAr.trim(),
      category: data.category,
      deliveryType: data.deliveryType,
      targetDepartmentId: data.targetDepartmentId?.trim() ? data.targetDepartmentId.trim() : null,
      objective: data.objective.trim(),
      objectiveAr: data.objectiveAr.trim(),
      durationHours: data.durationHours,
      providerId: data.providerId?.trim() ? data.providerId.trim() : null,
      hasPreTest: data.hasPreTest,
      hasPostTest: data.hasPostTest,
      passingScore: data.passingScore
    }

    try {
      if (program?.id) {
        const updateBody: UpdateProgramRequest = { ...payload, status: program.status }
        await updateProgram(program.id, updateBody)
        toast.success(shared.messages?.success || 'Program updated successfully')
      } else {
        await createProgram(payload)
        toast.success(shared.messages?.success || 'Program created successfully')
      }

      if (onSuccess) onSuccess()
      else router.push(`/${locale}/training/programs`)
    } catch (error) {
      console.error(error)
      toast.error(shared.messages?.error || 'Failed to save program')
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
            label={t.programTitleEn || `${t.programTitle} (EN)`}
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
            label={t.programTitleAr || `${t.programTitle} (AR)`}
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
            error={Boolean(errors.category)}
            helperText={errors.category?.message}
          >
            {PROGRAM_CATEGORY_API.map(code => (
              <MenuItem key={code} value={code}>
                {categoryMenuLabel(code)}
              </MenuItem>
            ))}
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
            error={Boolean(errors.deliveryType)}
            helperText={errors.deliveryType?.message}
          >
            {PROGRAM_DELIVERY_API.map(code => (
              <MenuItem key={code} value={code}>
                {deliveryLabel(code)}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name='targetDepartmentId'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            value={field.value ?? ''}
            select
            fullWidth
            variant='filled'
            label={t.targetDepartment || 'Target department'}
            disabled={lookupsLoading}
            error={Boolean(errors.targetDepartmentId)}
            helperText={errors.targetDepartmentId?.message}
            slotProps={{
              select: {
                displayEmpty: true,
                renderValue: (v: unknown) => {
                  const id = String(v ?? '')
                  if (!id) return '—'
                  const row = departments.find(d => d.id === id)
                  return row ? lookupLabel(row) : id
                }
              }
            }}
          >
            <MenuItem value=''>
              <em>—</em>
            </MenuItem>
            {departments.map(d => (
              <MenuItem key={d.id} value={d.id}>
                {lookupLabel(d)}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name='providerId'
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            value={field.value ?? ''}
            select
            fullWidth
            variant='filled'
            label={t.externalProvider || 'External provider'}
            disabled={lookupsLoading}
            error={Boolean(errors.providerId)}
            helperText={errors.providerId?.message}
            slotProps={{
              select: {
                displayEmpty: true,
                renderValue: (v: unknown) => {
                  const id = String(v ?? '')
                  if (!id) return t.providerNone || 'None (internal)'
                  const row = externalEntities.find(e => e.id === id)
                  return row ? lookupLabel(row) : id
                }
              }
            }}
          >
            <MenuItem value=''>
              <em>{t.providerNone || 'None (internal)'}</em>
            </MenuItem>
            {externalEntities.map(e => (
              <MenuItem key={e.id} value={e.id}>
                {lookupLabel(e)}
              </MenuItem>
            ))}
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
              label={t.objectiveEn || `${t.objective} (EN)`}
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
              label={t.objectiveAr || `${t.objective} (AR)`}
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
