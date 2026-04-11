'use client'

import { useState, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Button, TextField, MenuItem, Box } from '@mui/material'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createIncident } from '@/services/incidentService'
import { getDepartments } from '@/services/departmentService'

export const reportIncidentSchema = v.object({
  type: v.pipe(v.number('Type is required'), v.minValue(0, 'Type is required')),
  incidentDateTime: v.pipe(v.string(), v.nonEmpty('Date and time are required')),
  workStartTime: v.pipe(v.string(), v.nonEmpty('Work start time is required')),
  departmentId: v.pipe(v.string(), v.nonEmpty('Location is required')),
  description: v.pipe(v.string(), v.nonEmpty('Description is required'))
})

export type ReportIncidentSchema = v.InferInput<typeof reportIncidentSchema>

type IncidentFormProps = {
  onCancel?: () => void
  onSuccess?: () => void
}

const IncidentForm = ({ onCancel, onSuccess }: IncidentFormProps) => {
  const dictionary = useDictionary()
  const params = useParams()
  const router = useRouter()
  const { lang: locale } = params

  const [loading, setLoading] = useState(false)
  const [departments, setDepartments] = useState<any[]>([])

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await getDepartments()
        const data = Array.isArray(response) ? response : response.items || []

        setDepartments(data)
      } catch (error) {
        console.error('Failed to fetch departments', error)
      }
    }

    fetchDepartments()
  }, [])

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<ReportIncidentSchema>({
    resolver: valibotResolver(reportIncidentSchema),
    defaultValues: {
      type: '' as unknown as number,
      incidentDateTime: '',
      workStartTime: '',
      departmentId: '',
      description: ''
    }
  })

  const onSubmit = async (data: ReportIncidentSchema) => {
    setLoading(true)

    const selectedDept = departments.find(d => d.id === data.departmentId)

    try {
      await createIncident({
        type: data.type,
        incidentDateTime: data.incidentDateTime,
        workStartTime: data.workStartTime,
        departmentId: data.departmentId,
        location: selectedDept?.name || '',
        locationAr: selectedDept?.nameAr || '',
        description: data.description,
        descriptionAr: data.description
      })

      if (onSuccess) {
        onSuccess()
      } else {
        router.push(`/${locale}/incidents`)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      router.push(`/${locale}/incidents`)
    }
  }

  return (
    <form noValidate autoComplete='off' onSubmit={handleSubmit(onSubmit)}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
        <Controller
          name='type'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              label={dictionary['shared'].Type}
              error={Boolean(errors.type)}
              helperText={errors.type?.message}
            >
              <MenuItem value={0}>{dictionary['module_3'].incidents.types.incident}</MenuItem>
              <MenuItem value={1}>{dictionary['module_3'].incidents.types.workInjury}</MenuItem>
              <MenuItem value={2}>{dictionary['module_3'].incidents.types.nearMiss}</MenuItem>
              <MenuItem value={3}>{dictionary['module_3'].incidents.types.propertyDamage}</MenuItem>
            </TextField>
          )}
        />

        <Controller
          name='incidentDateTime'
          control={control}
          render={({ field }) => (
            <AppReactDatepicker
              selected={field.value ? new Date(field.value) : null}
              onChange={(date: Date | null) => field.onChange(date?.toISOString() || '')}
              showTimeSelect
              dateFormat='Pp'
              customInput={
                <TextField
                  fullWidth
                  label={dictionary['shared'].Date}
                  error={Boolean(errors.incidentDateTime)}
                  helperText={errors.incidentDateTime?.message}
                />
              }
            />
          )}
        />

        <Controller
          name='workStartTime'
          control={control}
          render={({ field }) => (
            <AppReactDatepicker
              selected={field.value ? new Date(field.value) : null}
              onChange={(date: Date | null) => field.onChange(date?.toISOString() || '')}
              showTimeSelect
              dateFormat='Pp'
              customInput={
                <TextField
                  fullWidth
                  label={`${dictionary['shared'].Date} (Work Start Time)`}
                  error={Boolean(errors.workStartTime)}
                  helperText={errors.workStartTime?.message}
                />
              }
            />
          )}
        />

        <Controller
          name='departmentId'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              label={dictionary['shared'].Location}
              error={Boolean(errors.departmentId)}
              helperText={errors.departmentId?.message}
            >
              <MenuItem value='' disabled>
                {dictionary['shared'].Location}
              </MenuItem>
              {departments.map(dept => (
                <MenuItem key={dept.id} value={dept.id}>
                  {locale === 'ar' ? dept.nameAr : dept.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <Controller
            name='description'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={4}
                label={(dictionary['shared'] as any)?.details || 'Description'}
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
              />
            )}
          />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button variant='outlined' color='secondary' onClick={handleCancel}>
          {dictionary['shared'].Cancel}
        </Button>
        <Button variant='contained' type='submit' disabled={loading}>
          {loading ? dictionary['shared'].Loading : dictionary['shared'].Confirm || 'Submit'}
        </Button>
      </Box>
    </form>
  )
}

export default IncidentForm
