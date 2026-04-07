'use client'

import { useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Card, CardContent, CardHeader, Button, TextField, MenuItem, Box } from '@mui/material'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { createIncident } from '@/services/incidentService'

export const reportIncidentSchema = v.object({
  type: v.pipe(v.number('Type is required'), v.minValue(0, 'Type is required')),
  incidentDateTime: v.pipe(v.string(), v.nonEmpty('Date and time are required')),
  workStartTime: v.pipe(v.string(), v.nonEmpty('Work start time is required')),
  location: v.pipe(v.string(), v.nonEmpty('Location is required')),
  description: v.pipe(v.string(), v.nonEmpty('Description is required'))
})

export type ReportIncidentSchema = v.InferInput<typeof reportIncidentSchema>

const IncidentForm = () => {
  const dictionary = useDictionary()
  const params = useParams()
  const router = useRouter()
  const { lang: locale } = params

  const [loading, setLoading] = useState(false)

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
      location: '',
      description: ''
    }  })

  const onSubmit = async (data: ReportIncidentSchema) => {

    setLoading(true)

    try {
      await createIncident({
        type: data.type,
        incidentDateTime: data.incidentDateTime,
        workStartTime: data.workStartTime,
        location: data.location,
        locationAr: data.location,
        description: data.description,
        descriptionAr: data.description
      })
      router.push(`/${locale}/incidents`)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ boxShadow: '0 0 12px 2px rgba(0,0,0,0.08)' }}>
      <CardHeader title={dictionary['navigation'].module3_services?.report_incident || 'Report Incident'} />
      <CardContent>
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
              name='location'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label={dictionary['shared'].Location}
                  error={Boolean(errors.location)}
                  helperText={errors.location?.message}
                />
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
            <Button variant='outlined' color='secondary' onClick={() => router.push(`/${locale}/incidents`)}>
              {dictionary['shared'].Cancel}
            </Button>
            <Button variant='contained' type='submit' disabled={loading}>
              {loading ? dictionary['shared'].Loading : dictionary['shared'].Confirm || 'Submit'}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  )
}

export default IncidentForm
