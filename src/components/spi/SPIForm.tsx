'use client'

import { useState, useEffect, useCallback } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, string, number, pipe, minValue, optional } from 'valibot'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Alert from '@mui/material/Alert'
import type { SPIType, SPIFormInputs } from '@/types/spi'

interface SPIFormProps {
  type: SPIType
  dictionary: Record<string, any>
  formulaDescription: string
  fields: {
    name: string
    label: string
    required?: boolean
    adornment?: string
  }[]
  dateRangeField?: string
  dateRangeLabel?: string
  onSubmit: (data: SPIFormInputs) => Promise<void>
  loading?: boolean
}

const SPIForm = ({ dictionary, formulaDescription, fields, dateRangeField, dateRangeLabel, onSubmit, loading }: SPIFormProps) => {
  const [calcMode, setCalcMode] = useState<'manual' | 'auto'>('manual')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [hoursPerDay, setHoursPerDay] = useState('8')
  const [calculatedValue, setCalculatedValue] = useState<number | null>(null)

  useEffect(() => {
    if (calcMode === 'auto' && fromDate && toDate && hoursPerDay) {
      const from = new Date(fromDate)
      const to = new Date(toDate)
      if (to >= from) {
        const diffTime = Math.abs(to.getTime() - from.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        setCalculatedValue(diffDays * parseFloat(hoursPerDay))
      }
    }
  }, [fromDate, toDate, hoursPerDay, calcMode])

  const schema = object(
    fields.reduce(
      (acc, field) => {
        if (field.required === false) {
          acc[field.name] = optional(string())
        } else {
          acc[field.name] = pipe(
            number(),
            minValue(0, 'Value must be 0 or more')
          )
        }
        return acc
      },
      {} as Record<string, any>
    )
  )

  const { control, handleSubmit, formState: { errors }, setValue } = useForm<Record<string, any>>({
    resolver: valibotResolver(schema),
    defaultValues: fields.reduce((acc, f) => ({ ...acc, [f.name]: '' }), {})
  })

  useEffect(() => {
    if (dateRangeField && calcMode === 'auto' && calculatedValue !== null) {
      setValue(dateRangeField as any, calculatedValue)
    }
  }, [calculatedValue, calcMode, dateRangeField, setValue])

  const onSubmitForm = useCallback(
    async (data: any) => {
      const parsed: SPIFormInputs = {
        period: '',
        department: '',
        currency: 'SAR',
        ...Object.keys(data).reduce((acc, key) => {
          const val = data[key]
          acc[key] = typeof val === 'string' ? parseFloat(val) || 0 : val || 0
          return acc
        }, {} as Record<string, any>)
      }
      if (dateRangeField && calcMode === 'auto' && calculatedValue !== null) {
        ;(parsed as any)[dateRangeField] = calculatedValue
      }
      await onSubmit(parsed)
    },
    [onSubmit, dateRangeField, calcMode, calculatedValue]
  )

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} noValidate>
      <Grid container spacing={2}>
        {fields.map(field => (
          <Grid size={{ xs: 12, sm: 6 }} key={field.name}>
            {field.name === dateRangeField ? (
              <>
                <Box className='mb-1.5'>
                  <ToggleButtonGroup
                    value={calcMode}
                    exclusive
                    onChange={(_, newMode) => { if (newMode !== null) { setCalcMode(newMode); setCalculatedValue(null) } }}
                    fullWidth
                    size='small'
                  >
                    <ToggleButton value='manual' sx={{ py: 0.5, fontSize: '0.75rem' }}>
                      <i className='ri-edit-line' style={{ marginInlineEnd: 4, fontSize: '0.85rem' }} />
                      {dictionary?.spi?.manual || 'Manual'}
                    </ToggleButton>
                    <ToggleButton value='auto' sx={{ py: 0.5, fontSize: '0.75rem' }}>
                      <i className='ri-calendar-line' style={{ marginInlineEnd: 4, fontSize: '0.85rem' }} />
                      {dictionary?.spi?.auto || 'Auto'}
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>
                {calcMode === 'manual' ? (
                  <Controller
                    name={field.name}
                    control={control}
                    render={({ field: controllerField }) => (
                      <TextField
                        id={field.name}
                        {...controllerField}
                        fullWidth
                        label={field.label}
                        type='number'
                        error={!!errors[field.name]}
                        helperText={errors[field.name]?.message as string}
                        size='small'
                        slotProps={{
                          htmlInput: { min: 0, step: 'any' },
                          input: field.adornment ? { startAdornment: <InputAdornment position='start'>{field.adornment}</InputAdornment> } : undefined
                        }}
                        onChange={e => {
                          const raw = e.target.value
                          controllerField.onChange(raw === '' ? '' : Number(raw))
                        }}
                      />
                    )}
                  />
                ) : (
                  <Box className='flex flex-col gap-1.5'>
                    <Box className='flex gap-1.5'>
                      <TextField id='fromDate' fullWidth type='date' label={dictionary?.spi?.fromDate || 'From'} value={fromDate} onChange={e => setFromDate(e.target.value)} size='small' slotProps={{ inputLabel: { shrink: true } }} />
                      <TextField id='toDate' fullWidth type='date' label={dictionary?.spi?.toDate || 'To'} value={toDate} onChange={e => setToDate(e.target.value)} size='small' slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: fromDate || undefined } }} />
                    </Box>
                    <Box className='flex gap-1.5 items-center'>
                      <TextField id='hoursPerDay' type='number' label={dictionary?.spi?.hoursPerDay || 'Hrs/Day'} value={hoursPerDay} onChange={e => { const val = parseFloat(e.target.value); if (e.target.value === '' || (val >= 0.5 && val <= 24)) setHoursPerDay(e.target.value) }} size='small' sx={{ width: 110 }} slotProps={{ htmlInput: { min: 0.5, max: 24, step: 0.5 } }} />
                      {fromDate && toDate && calculatedValue !== null && (
                        <Alert severity='info' icon={<i className='ri-information-line' />} sx={{ py: 0, px: 1.5, flex: 1 }}>
                          <Typography variant='caption' sx={{ fontSize: '0.7rem' }}>{calculatedValue.toFixed(0)}</Typography>
                        </Alert>
                      )}
                    </Box>
                  </Box>
                )}
              </>
            ) : (
              <Controller
                name={field.name}
                control={control}
                render={({ field: controllerField }) => (
                  <TextField
                    id={field.name}
                    {...controllerField}
                    fullWidth
                    label={field.label}
                    type='number'
                    error={!!errors[field.name]}
                    helperText={errors[field.name]?.message as string}
                    size='small'
                    slotProps={{
                      htmlInput: { min: 0, step: 'any' },
                      input: field.adornment ? { startAdornment: <InputAdornment position='start'>{field.adornment}</InputAdornment> } : undefined
                    }}
                    onChange={e => {
                      const raw = e.target.value
                      controllerField.onChange(raw === '' ? '' : Number(raw))
                    }}
                  />
                )}
              />
            )}
          </Grid>
        ))}
      </Grid>
      <Box className='flex justify-center mt-3'>
        <Button
          type='submit'
          variant='contained'
          disabled={loading}
          size='small'
          startIcon={loading ? <CircularProgress size={14} color='inherit' /> : <i className='ri-calculator-line' />}
          sx={{ minWidth: 140 }}
        >
          {loading ? (dictionary?.spi?.loading || 'Loading...') : (dictionary?.spi?.calculate || 'Calculate')}
        </Button>
      </Box>
    </form>
  )
}

export default SPIForm
