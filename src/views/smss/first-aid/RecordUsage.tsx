'use client'

import { useState, useEffect } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Plus, Trash2 } from 'lucide-react'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Divider from '@mui/material/Divider'

import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { FirstAidItem } from '@/services/firstAidService'
import { getBoxItems, recordUsage } from '@/services/firstAidService'
import { getUsers, type User } from '@/services/usersService'

type Props = { boxId: string }

type FormValues = {
  usageDate: string
  isEmployee: boolean
  employeeId: string
  injuredPersonName: string
  injuredPersonNameAr: string
  injuredPersonIdNumber: string
  injuredPersonCompany: string
  itemsUsed: { itemId: string; itemName: string; quantity: number }[]
  notes: string
  usedBySignature: string
}

const RecordUsage = ({ boxId }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']

  const [items, setItems] = useState<FirstAidItem[]>([])
  const [employees, setEmployees] = useState<User[]>([])

  const schema = v.object({
    usageDate: v.pipe(v.string(), v.nonEmpty(t.usage.validation.usage_date)),
    isEmployee: v.boolean(),
    employeeId: v.string(),
    injuredPersonName: v.string(),
    injuredPersonNameAr: v.string(),
    injuredPersonIdNumber: v.string(),
    injuredPersonCompany: v.string(),
    itemsUsed: v.pipe(
      v.array(
        v.object({
          itemId: v.string(),
          itemName: v.string(),
          quantity: v.pipe(v.number(), v.minValue(1, t.usage.validation.quantity))
        })
      ),
      v.minLength(1, t.usage.validation.items_used)
    ),
    notes: v.string(),
    usedBySignature: v.pipe(v.string(), v.nonEmpty(t.usage.validation.signature))
  })

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      usageDate: new Date().toISOString().slice(0, 16),
      isEmployee: true,
      employeeId: '',
      injuredPersonName: '',
      injuredPersonNameAr: '',
      injuredPersonIdNumber: '',
      injuredPersonCompany: '',
      itemsUsed: [{ itemId: '', itemName: '', quantity: 1 }],
      notes: '',
      usedBySignature: ''
    }
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'itemsUsed' })
  const isEmployee = watch('isEmployee')

  useEffect(() => {
    getBoxItems(boxId)
      .then(setItems)
      .catch(() => setItems([]))

    getUsers().then(setEmployees).catch(() => setEmployees([]))
  }, [boxId])

  const onSubmit = async (data: FormValues) => {
    await recordUsage({ firstAidBoxId: boxId, ...data })
    router.push(`/${locale}/first-aid/boxes/${boxId}`)
  }

  if (!hasPermission(PERMISSIONS.FIRST_AID.USE)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.record_usage}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.usage.title}</h1>
              </div>
              <Button
                variant='outlined'
                color='secondary'
                onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}`)}
              >
                {dictionary['shared'].mainPage}
              </Button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className='p-6 pt-0 flex flex-col gap-6'>
            {/* Usage Date & Person Type */}
            <Card sx={{ boxShadow: 0 }}>
              <CardContent className='flex flex-col gap-4'>
                <Controller
                  name='usageDate'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      type='datetime-local'
                      fullWidth
                      label={t.usage.fields.usage_date}
                      InputLabelProps={{ shrink: true }}
                      error={!!errors.usageDate}
                      helperText={errors.usageDate?.message}
                      {...field}
                    />
                  )}
                />

                <div>
                  <Typography variant='body2' className='mb-2'>
                    {t.usage.person_type}
                  </Typography>
                  <ToggleButtonGroup
                    exclusive
                    value={isEmployee}
                    onChange={(_, v) => v !== null && setValue('isEmployee', v)}
                    size='small'
                    sx={{
                      borderRadius: '100px',
                      overflow: 'hidden',
                      '& .MuiToggleButton-root': {
                        borderColor: 'var(--mui-palette-divider)',
                        textTransform: 'none',
                        fontSize: '0.875rem'
                      },
                      '& .MuiToggleButton-root:first-of-type': { borderRadius: '100px 0 0 100px' },
                      '& .MuiToggleButton-root:last-of-type': { borderRadius: '0 100px 100px 0' }
                    }}
                  >
                    <ToggleButton value={true}>{t.usage.employee}</ToggleButton>
                    <ToggleButton value={false}>{t.usage.external}</ToggleButton>
                  </ToggleButtonGroup>
                </div>

                {/* Employee fields */}
                {isEmployee ? (
                  <Controller
                    name='employeeId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        select
                        fullWidth
                        label={t.usage.fields.employee}
                        error={!!errors.employeeId}
                        helperText={errors.employeeId?.message}
                        {...field}
                      >
                        {employees.map(e => (
                          <MenuItem key={e.id} value={e.id}>
                            {locale === 'ar' ? (e.fullNameAr || e.fullName) : e.fullName}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                ) : (
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <Controller
                      name='injuredPersonName'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          fullWidth
                          label={t.usage.fields.person_name}
                          error={!!errors.injuredPersonName}
                          helperText={errors.injuredPersonName?.message}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name='injuredPersonNameAr'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          fullWidth
                          label={t.usage.fields.person_name_ar}
                          error={!!errors.injuredPersonNameAr}
                          helperText={errors.injuredPersonNameAr?.message}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name='injuredPersonIdNumber'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          fullWidth
                          label={t.usage.fields.id_number}
                          error={!!errors.injuredPersonIdNumber}
                          helperText={errors.injuredPersonIdNumber?.message}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name='injuredPersonCompany'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          fullWidth
                          label={t.usage.fields.company}
                          error={!!errors.injuredPersonCompany}
                          helperText={errors.injuredPersonCompany?.message}
                          {...field}
                        />
                      )}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Items Used */}
            <Card sx={{ boxShadow: 0 }}>
              <CardContent>
                <div className='flex justify-between items-center mb-4'>
                  <Typography variant='h6'>{t.usage.fields.items_used}</Typography>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<Plus size={16} />}
                    onClick={() => append({ itemId: '', itemName: '', quantity: 1 })}
                  >
                    {t.usage.actions.add_item}
                  </Button>
                </div>
                {errors.itemsUsed && !Array.isArray(errors.itemsUsed) && (
                  <Typography variant='caption' color='error' className='mb-2 block'>
                    {(errors.itemsUsed as any)?.message}
                  </Typography>
                )}
                <div className='flex flex-col gap-3'>
                  {fields.map((field, index) => (
                    <div key={field.id} className='grid grid-cols-[1fr_120px_auto] gap-3 items-start'>
                      <Controller
                        name={`itemsUsed.${index}.itemId`}
                        control={control}
                        render={({ field: f }) => (
                          <TextField
                            select
                            fullWidth
                            size='small'
                            label={t.usage.fields.item}
                            {...f}
                            onChange={e => {
                              f.onChange(e.target.value)
                              const found = items.find(i => i.id === e.target.value)

                              if (found) setValue(`itemsUsed.${index}.itemName`, locale === 'ar' ? (found.nameAr || found.name) : found.name)
                            }}
                          >
                            {items.map(i => (
                              <MenuItem key={i.id} value={i.id}>
                                {locale === 'ar' ? (i.nameAr || i.name) : i.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                      <Controller
                        name={`itemsUsed.${index}.quantity`}
                        control={control}
                        render={({ field: f }) => (
                          <TextField
                            fullWidth
                            size='small'
                            type='number'
                            label={t.usage.fields.quantity}
                            error={!!errors.itemsUsed?.[index]?.quantity}
                            helperText={errors.itemsUsed?.[index]?.quantity?.message}
                            {...f}
                            onChange={e => f.onChange(Number(e.target.value))}
                          />
                        )}
                      />
                      {fields.length > 1 && (
                        <IconButton color='error' size='small' onClick={() => remove(index)}>
                          <Trash2 size={16} />
                        </IconButton>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Notes & Signature */}
            <Card sx={{ boxShadow: 0 }}>
              <CardContent className='flex flex-col gap-4'>
                <Controller
                  name='notes'
                  control={control}
                  render={({ field }) => (
                    <TextField fullWidth multiline rows={3} label={t.usage.fields.notes} {...field} />
                  )}
                />
                <Divider />
                <div>
                  <Typography variant='body2' className='mb-2'>
                    {t.usage.fields.signature}
                  </Typography>
                  <Controller
                    name='usedBySignature'
                    control={control}
                    render={({ field }) => <SignaturePadField value={field.value} onChange={field.onChange} />}
                  />
                  {errors.usedBySignature && (
                    <Typography variant='caption' color='error'>
                      {errors.usedBySignature.message}
                    </Typography>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className='flex justify-end gap-3'>
              <Button
                variant='outlined'
                color='secondary'
                onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}`)}
                disabled={isSubmitting}
              >
                {t.usage.actions.cancel}
              </Button>
              <Button variant='contained' type='submit' disabled={isSubmitting}>
                {t.usage.actions.submit}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RecordUsage
