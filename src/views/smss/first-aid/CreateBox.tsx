'use client'

import { useState, useEffect } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Plus, Trash2 } from 'lucide-react'
import { Controller, useForm, useFieldArray } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Autocomplete from '@mui/material/Autocomplete'
import type { FilterOptionsState } from '@mui/material'

import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { generateBoxNumber, createBox, getItemsCatalogDropdown, type ItemCatalog } from '@/services/firstAidService'
import { getSites, type Site } from '@/services/sitesService'
import { getUsers, type User } from '@/services/usersService'
import SearchableSelect from './SearchableSelect'

const filterCatalogOptions = (options: ItemCatalog[], { inputValue }: FilterOptionsState<ItemCatalog>): ItemCatalog[] => {
  const input = inputValue.trim().toLowerCase()

  if (!input) return options

  return options.filter(opt => opt.name.toLowerCase().includes(input) || opt.nameAr.toLowerCase().includes(input))
}

const createBoxSchema = (t: any) =>
  v.object({
    locationId: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.location)),
    responsibleUserId: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.responsible_user)),
    lastInspectionDate: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.last_inspection_date)),
    items: v.array(
      v.object({
        name: v.pipe(v.string(), v.nonEmpty(t.items.validation.name)),
        nameAr: v.pipe(v.string(), v.nonEmpty(t.items.validation.name_ar)),
        requiredQuantity: v.pipe(v.number(), v.minValue(1, t.items.validation.required_quantity)),
        availableQuantity: v.pipe(v.number(), v.minValue(0, t.items.validation.available_quantity)),
        expiryDate: v.pipe(v.string(), v.nonEmpty(t.items.validation.expiry_date))
      })
    )
  })

type FormValues = {
  locationId: string
  responsibleUserId: string
  lastInspectionDate: string
  items: {
    name: string
    nameAr: string
    requiredQuantity: number
    availableQuantity: number
    expiryDate: string
  }[]
}

const CreateBox = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']

  const [boxNumber, setBoxNumber] = useState<string>('')
  const [sites, setSites] = useState<Site[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [catalogItems, setCatalogItems] = useState<ItemCatalog[]>([])

  useEffect(() => {
    generateBoxNumber()
      .then(num => setBoxNumber(num ?? ''))
      .catch(() => {})

    getSites()
      .then(setSites)
      .catch(() => setSites([]))
    getUsers()
      .then(setUsers)
      .catch(() => setUsers([]))
    getItemsCatalogDropdown()
      .then(setCatalogItems)
      .catch(() => setCatalogItems([]))
  }, [])

  const schema = createBoxSchema(t)

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(schema),
    defaultValues: {
      locationId: '',
      responsibleUserId: '',
      lastInspectionDate: '',
      items: [{ name: '', nameAr: '', requiredQuantity: 1, availableQuantity: 1, expiryDate: '' }]
    }
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const [lockedRows, setLockedRows] = useState<boolean[]>([false])

  const onSubmit = async (data: FormValues) => {
    await createBox(data)
    router.push(`/${locale}/first-aid/boxes`)
  }

  if (!hasPermission(PERMISSIONS.FIRST_AID.CREATE)) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          gap: 2
        }}
      >
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.create_box}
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
            <div className='flex items-center gap-3'>
              <Button
                variant='text'
                color='inherit'
                startIcon={<i className='ri-arrow-left-line' />}
                onClick={() => router.push(`/${locale}/first-aid/boxes`)}
                sx={{ minWidth: 'unset', px: 1, mr: 1 }}
              />
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.boxes.create_title}</h1>
                {boxNumber && (
                  <Typography variant='body2' color='text.secondary'>
                    {t.boxes.box_number}: <span className='font-medium'>{boxNumber}</span>
                  </Typography>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className='p-6 pt-0 flex flex-col gap-6'>
            {/* Box Info Card */}
            <Card sx={{ boxShadow: 0 }}>
              <CardContent>
                <Typography variant='h6' className='mb-4'>
                  {t.boxes.details_title}
                </Typography>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <Controller
                    name='locationId'
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={sites.map(s => ({
                          value: s.id,
                          label: locale === 'ar' ? s.nameAr || s.name : s.name
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        label={t.boxes.fields.location}
                        error={!!errors.locationId}
                        helperText={errors.locationId?.message}
                      />
                    )}
                  />

                  <Controller
                    name='responsibleUserId'
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={users.map(e => ({
                          value: e.id,
                          label: locale === 'ar' ? e.fullNameAr || e.fullName : e.fullName
                        }))}
                        value={field.value}
                        onChange={field.onChange}
                        label={t.boxes.fields.responsible_user}
                        error={!!errors.responsibleUserId}
                        helperText={errors.responsibleUserId?.message}
                      />
                    )}
                  />

                  <Controller
                    name='lastInspectionDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        type='date'
                        fullWidth
                        label={t.boxes.fields.last_inspection_date}
                        InputLabelProps={{ shrink: true }}
                        error={!!errors.lastInspectionDate}
                        helperText={errors.lastInspectionDate?.message}
                        {...field}
                      />
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Items Card */}
            <Card sx={{ boxShadow: 0 }}>
              <CardContent>
                <Typography variant='h6' className='mb-4'>
                  {t.items.list_title}
                </Typography>

                <div className='flex flex-col gap-4'>
                  {fields.map((field, index) => (
                    <div key={field.id}>
                      {index > 0 && <Divider className='mb-4' />}
                      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>
                        <div className='md:col-span-2 lg:col-span-3'>
                          <Autocomplete
                            options={catalogItems}
                            getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || opt.name : opt.name)}
                            filterOptions={filterCatalogOptions}
                            onChange={(_, selected) => {
                              if (selected) {
                                setValue(`items.${index}.name`, selected.name, { shouldValidate: true })
                                setValue(`items.${index}.nameAr`, selected.nameAr, { shouldValidate: true })
                                setLockedRows(prev => {
                                  const next = [...prev]

                                  next[index] = true

                                  return next
                                })
                              } else {
                                setLockedRows(prev => {
                                  const next = [...prev]

                                  next[index] = false

                                  return next
                                })
                              }
                            }}
                            renderOption={(props, opt) => (
                              <li {...props} key={opt.id}>
                                {locale === 'ar' ? opt.nameAr || opt.name : opt.name}
                              </li>
                            )}
                            renderInput={params => (
                              <TextField
                                {...params}
                                size='small'
                                label={(t as any).item_catalog?.select_from_catalog || 'Select from catalog'}
                                placeholder={(t as any).item_catalog?.search_placeholder || 'Search...'}
                              />
                            )}
                          />
                        </div>
                        <Controller
                          name={`items.${index}.name`}
                          control={control}
                          render={({ field: f }) => (
                            <TextField
                              fullWidth
                              size='small'
                              label={t.items.fields.name}
                              error={!!errors.items?.[index]?.name}
                              helperText={errors.items?.[index]?.name?.message}
                              disabled={!!lockedRows[index]}
                              {...f}
                            />
                          )}
                        />
                        <Controller
                          name={`items.${index}.nameAr`}
                          control={control}
                          render={({ field: f }) => (
                            <TextField
                              fullWidth
                              size='small'
                              label={t.items.fields.name_ar}
                              error={!!errors.items?.[index]?.nameAr}
                              helperText={errors.items?.[index]?.nameAr?.message}
                              disabled={!!lockedRows[index]}
                              {...f}
                            />
                          )}
                        />
                        <Controller
                          name={`items.${index}.requiredQuantity`}
                          control={control}
                          render={({ field: f }) => (
                            <TextField
                              fullWidth
                              size='small'
                              type='number'
                              label={t.items.fields.required_quantity}
                              error={!!errors.items?.[index]?.requiredQuantity}
                              helperText={errors.items?.[index]?.requiredQuantity?.message}
                              {...f}
                              onChange={e => f.onChange(Number(e.target.value))}
                            />
                          )}
                        />
                        <Controller
                          name={`items.${index}.availableQuantity`}
                          control={control}
                          render={({ field: f }) => (
                            <TextField
                              fullWidth
                              size='small'
                              type='number'
                              label={t.items.fields.available_quantity}
                              error={!!errors.items?.[index]?.availableQuantity}
                              helperText={errors.items?.[index]?.availableQuantity?.message}
                              {...f}
                              onChange={e => f.onChange(Number(e.target.value))}
                            />
                          )}
                        />
                        <Controller
                          name={`items.${index}.expiryDate`}
                          control={control}
                          render={({ field: f }) => (
                            <TextField
                              fullWidth
                              size='small'
                              type='date'
                              label={t.items.fields.expiry_date}
                              InputLabelProps={{ shrink: true }}
                              error={!!errors.items?.[index]?.expiryDate}
                              helperText={errors.items?.[index]?.expiryDate?.message}
                              {...f}
                            />
                          )}
                        />
                        {fields.length > 1 && (
                          <div className='flex items-center'>
                            <IconButton
                              color='error'
                              onClick={() => {
                                remove(index)
                                setLockedRows(prev => prev.filter((_, i) => i !== index))
                              }}
                            >
                              <Trash2 size={18} />
                            </IconButton>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className='mt-4'>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<Plus size={16} />}
                    onClick={() => {
                      append({ name: '', nameAr: '', requiredQuantity: 1, availableQuantity: 1, expiryDate: '' })
                      setLockedRows(prev => [...prev, false])
                    }}
                  >
                    {t.items.actions.add}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className='flex justify-end gap-3'>
              <Button
                variant='outlined'
                color='secondary'
                onClick={() => router.push(`/${locale}/first-aid/boxes`)}
                disabled={isSubmitting}
              >
                {t.boxes.actions.cancel}
              </Button>
              <Button variant='contained' type='submit' disabled={isSubmitting}>
                {t.boxes.actions.save}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateBox
