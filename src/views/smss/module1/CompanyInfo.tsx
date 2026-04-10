'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import type { ButtonProps } from '@mui/material'
import { Autocomplete, Button, CircularProgress, TextField } from '@mui/material'
import { Building2 } from 'lucide-react'
import * as v from 'valibot'

import classNames from 'classnames'

import { useMap } from 'react-leaflet'

import { useMap } from 'react-leaflet'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import type { ThemeColor } from '@/@core/types'
import MapPicker, { DynamicMap, getAddressFromCoords } from '@/components/ssmsComponents/MapPicker'
import {
  createCompany,
  getActivities,
  getCities,
  getCompany,
  getRegions,
  updateCompany,
  uploadCompanyLogo
} from '@/services/(companyDataModule)/companyInfoService'

export const companyInfoSchemaOld = v.object({
export const companyInfoSchemaOld = v.object({
  latitude: v.optional(v.string()),
  longitude: v.optional(v.string()),
  companyName: v.pipe(v.string(), v.nonEmpty('Company name is required')),

  companyActivity: v.pipe(v.string(), v.nonEmpty('Company activity is required')),

  commercialRegister: v.pipe(v.string(), v.nonEmpty('Commercial register is required')),

  industrialLicense: v.optional(v.string()),

  companyAddress: v.pipe(v.string(), v.nonEmpty('Company address is required')),

  city: v.pipe(v.string(), v.nonEmpty('City is required')),

  region: v.pipe(v.string(), v.nonEmpty('Region is required')),

  postalCode: v.optional(v.string()),

  mapLocation: v.optional(v.string()),

  employeeCount: v.pipe(v.number(), v.minValue(1, 'Employee count must be greater than 0')),
  companyLogo: v.optional(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  )
})

export const companyInfoSchema = v.object({
  latitude: v.optional(v.string()),
  longitude: v.optional(v.string()),
  name: v.pipe(v.string(), v.nonEmpty('Company name is required')),
  nameAr: v.pipe(v.string(), v.nonEmpty('Company name (Arabic) is required')),

  commercialRegister: v.pipe(v.string(), v.nonEmpty('Commercial register is required')),

  taxNumber: v.optional(v.string()),

  industrialLicense: v.optional(v.string()),

  activityId: v.pipe(v.number(), v.minValue(1, 'Company activity is required')),

  address: v.optional(v.string()),
  addressAr: v.pipe(v.string(), v.nonEmpty('Company address (Arabic) is required')),

  cityId: v.optional(v.number()),
  regionId: v.optional(v.number()),

  postalCode: v.optional(v.string()),

  mapLocation: v.optional(v.string()),

  phoneNumber: v.optional(v.string()),

  email: v.optional(v.string()),

  website: v.optional(v.string()),

  totalEmployees: v.optional(v.number()),

  companyLogo: v.optional(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  )
})

export const companyInfoSchema = v.object({
  latitude: v.optional(v.number()),
  longitude: v.optional(v.number()),
  name: v.pipe(v.string(), v.nonEmpty('Company name is required')),
  nameAr: v.pipe(v.string(), v.nonEmpty('Company name (Arabic) is required')),

  commercialRegister: v.pipe(v.string(), v.nonEmpty('Commercial register is required')),

  taxNumber: v.optional(v.string()),

  industrialLicense: v.optional(v.string()),

  activityId: v.pipe(v.number(), v.minValue(1, 'Company activity is required')),

  address: v.optional(v.string()),
  addressAr: v.pipe(v.string(), v.nonEmpty('Company address (Arabic) is required')),

  cityId: v.optional(v.number()),
  regionId: v.optional(v.number()),

  postalCode: v.optional(v.string()),

  mapLocation: v.optional(v.string()),

  phoneNumber: v.optional(v.string()),

  email: v.optional(v.string()),

  website: v.optional(v.string()),

  totalEmployees: v.optional(v.string()),

  companyLogo: v.optional(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  )
})

export type CompanyInfoSchema = v.InferInput<typeof companyInfoSchema>

export default function CompanyInfo() {
  const [activityOptions, setActivityOptions] = useState<{ label: string; value: number }[]>([])
  const [regionOptions, setRegionOptions] = useState<{ label: string; value: number }[]>([])
  const [cityOptions, setCityOptions] = useState<{ label: string; value: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [existingCompanyId, setExistingCompanyId] = useState<string | null>(null)

  const dictionary = useDictionary()
  const { settings } = useSettings()

  // CHECK IF THERE'S COMPANY
  useEffect(() => {
    const loadCompanyData = async () => {
      try {
        const companyData = await getCompany()

        if (companyData && companyData.id) {
          setExistingCompanyId(companyData.id)

          reset({
            ...companyData,
            totalEmployees: String(companyData.totalEmployees ?? '0'),
            activityId: companyData.activityId,
            regionId: companyData.regionId,
            cityId: companyData.cityId
          })
        }
      } catch (error) {
        console.error('No existing company found or error occurred')
      }
    }

    loadCompanyData()
  }, [])

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm<CompanyInfoSchema>({
    resolver: valibotResolver(companyInfoSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      name: '',
      nameAr: '',
      commercialRegister: '',
      taxNumber: '',
      taxNumber: '',
      industrialLicense: '',
      activityId: 0,
      address: '',
      addressAr: '',
      cityId: 0,
      regionId: 0,
      activityId: 0,
      address: '',
      addressAr: '',
      cityId: 0,
      regionId: 0,
      postalCode: '',
      mapLocation: '',
      phoneNumber: '',
      email: '',
      website: '',
      totalEmployees: 0,
      companyLogo: undefined,
      latitude: 0,
      longitude: 0
    }
  })

  const onSubmit = async (data: CompanyInfoSchema) => {
    console.log(data)

    try {
      let companyId = existingCompanyId

      if (companyId) {
        await updateCompany(companyId, data)
        console.log('Company updated successfully!')
      } else {
        const newCompany = await createCompany(data)

        companyId = newCompany.id
        setExistingCompanyId(companyId)
        console.log('Company created successfully!')
      }

      if (data.companyLogo && companyId) {
        const logoFormData = new FormData()

        logoFormData.append('companyId', companyId)

        logoFormData.append('logo', data.companyLogo)
        console.log(Object.fromEntries(logoFormData.entries()))
        await uploadCompanyLogo(companyId, logoFormData)
        console.log('Company created and logo uploaded successfully!')
      }
    } catch (error) {
      console.error('Workflow failed:', error)
    }
  }

  const onError = (errors: any) => {
    console.error('Form Errors:', errors)
  }

  const defaultPos: [number, number] = [30.0444, 31.2357]
  const [pos, setPos] = useState<[number, number]>(defaultPos)
  const params = useParams()

  const { lang: locale } = params

  useEffect(() => {
    const initLocation = async () => {
      const setDefaultData = async (lat: number, lng: number) => {
        setPos([lat, lng])
        setValue('latitude', lat as any)
        setValue('longitude', lng as any)

        try {
          const address = await getAddressFromCoords(lat, lng, locale as string)

          setValue('mapLocation', address as any)
        } catch (error) {
          setValue('mapLocation', `${lat}, ${lng}` as any)
        }
      }

      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async position => {
            await setDefaultData(position.coords.latitude, position.coords.longitude)
          },
          async error => {
            await setDefaultData(defaultPos[0], defaultPos[1])
          }
        )
      } else {
        await setDefaultData(defaultPos[0], defaultPos[1])
      }
    }

    initLocation()
  }, [setValue])

  function ChangeView({ center }: { center: any }) {
    const map = useMap()

    map.setView(center, map.getZoom())

    return null
  }

  const handleMapUpdate = async (lat: number, lng: number) => {
    if (lat) setValue('latitude', lat as any)
    if (lng) setValue('longitude', lng as any)

    if (lat && lng) {
      const address = await getAddressFromCoords(lat, lng, locale as string)

      setValue('mapLocation', address as any)
    }
  }

  const options = [
    {
      label: dictionary['module_1'].companyInfo.activities.manufacturing,
      value: 1
    },
    {
      label: dictionary['module_1'].companyInfo.activities.services,
      value: 2
    },
    {
      label: dictionary['module_1'].companyInfo.activities.trading,
      value: 3
    }
  ]

  const cityOptions = [
    { label: 'Cairo', value: 1 },
    { label: 'Riyadh', value: 2 },
    { label: 'Dubai', value: 3 }
  ]

  const regionOptions = [
    {
      label: dictionary['module_1'].companyInfo.regions.eastern,
      value: 1
    },
    {
      label: dictionary['module_1'].companyInfo.regions.western,
      value: 2
    },
    {
      label: dictionary['module_1'].companyInfo.regions.central,
      value: 3
    }
  ]

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Building2 className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].companyInfo.title}
                </h1>
              </div>
            </div>
          </div>
          <form
            noValidate
            autoComplete='off'
            onSubmit={handleSubmit(onSubmit, onError)}
            className='grid grid-cols-1 gap-5 p-6 m-auto flex-1 w-full max-w-[920px]'
          >
            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
              <div className='relative md:col-span-2 flex py-1 items-center'>
                <div className='flex-grow border-t border-gray-300'></div>
                <span className='flex-shrink mx-4 text-gray-400 text-sm font-medium uppercase tracking-wider'>
                  {dictionary['module_1'].companyInfo.companyInformation || 'Company Information'}
                </span>
                <div className='flex-grow border-t border-gray-300'></div>
              </div>

              <Controller
                name='name'
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.companyName}
                    {...(errors.name && {
                    {...(errors.name && {
                      error: true,
                      helperText: errors.name.message
                      helperText: errors.name.message
                    })}
                  />
                )}
              />
              <Controller
                name='nameAr'
                name='nameAr'
                control={control}
                render={({ field }) => (
                  <TextField
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.companyNameAr}
                    {...(errors.nameAr && {
                      error: true,
                      helperText: errors.nameAr.message
                    })}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.companyNameAr}
                    {...(errors.nameAr && {
                      error: true,
                      helperText: errors.nameAr.message
                    })}
                  />
                )}
              />
              <Controller
                name='commercialRegister'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.commercialRegister}
                    {...(errors.commercialRegister && {
                      error: true,
                      helperText: errors.commercialRegister.message
                    })}
                  />
                )}
              />
              <Controller
                name='taxNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.taxNumber}
                    {...(errors.taxNumber && {
                      error: true,
                      helperText: errors.taxNumber.message
                    })}
                  />
                )}
              />
              <Controller
                name='taxNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.taxNumber}
                    {...(errors.taxNumber && {
                      error: true,
                      helperText: errors.taxNumber.message
                    })}
                  />
                )}
              />

              <Controller
                name='activityId'
                name='activityId'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    value={options.find(opt => opt.value === field.value) || null}
                    options={[
                      { label: dictionary['module_1'].companyInfo.activities.manufacturing, value: 1 },
                      { label: dictionary['module_1'].companyInfo.activities.services, value: 2 },
                      { label: dictionary['module_1'].companyInfo.activities.trading, value: 3 }
                    ]}
                    getOptionLabel={option => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    onChange={(_, value) => {
                      field.onChange(value ? value.value : 0)
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.companyActivity}
                        error={!!errors.activityId}
                        helperText={errors.activityId?.message}
                      />
                    )}
                  />
                )}
              />

              <div className='md:col-span-2'>
                <Controller
                  name='addressAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label={dictionary['module_1'].companyInfo.companyAddressAr}
                      {...(errors.addressAr && {
                        error: true,
                        helperText: errors.addressAr.message
                      })}
                    />
                  )}
                />
              </div>
              <div className='md:col-span-2'>
                <Controller
                  name='address'
                  name='address'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label={dictionary['module_1'].companyInfo.companyAddress}
                      {...(errors.address && {
                      {...(errors.address && {
                        error: true,
                        helperText: errors.address.message
                        helperText: errors.address.message
                      })}
                    />
                  )}
                />
              </div>
              <Controller
                name='cityId'
                name='cityId'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={cityOptions}
                    value={cityOptions.find(opt => opt.value === field.value) || null}
                    getOptionLabel={option => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    onChange={(_, value) => {
                      field.onChange(value ? value.value : 0)
                    }}
                    options={cityOptions}
                    value={cityOptions.find(opt => opt.value === field.value) || null}
                    getOptionLabel={option => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    onChange={(_, value) => {
                      field.onChange(value ? value.value : 0)
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.city}
                        error={!!errors.cityId}
                        helperText={errors.cityId?.message}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name='regionId'
                name='regionId'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    options={regionOptions}
                    value={regionOptions.find(opt => opt.value === field.value) || null}
                    getOptionLabel={option => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    onChange={(_, value) => {
                      field.onChange(value ? value.value : 0)
                    }}
                    options={regionOptions}
                    value={regionOptions.find(opt => opt.value === field.value) || null}
                    getOptionLabel={option => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    onChange={(_, value) => {
                      field.onChange(value ? value.value : 0)
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.region}
                        error={!!errors.regionId}
                        helperText={errors.regionId?.message}
                      />
                    )}
                  />
                )}
              />


              <div className='md:col-span-2 grid'>
                <div className='col-span-2 flex flex-col gap-1'>
                  <label className='text-sm font-medium text-[var(--mui-palette-text-secondary)]'>
                    {dictionary['module_1'].companyInfo.mapLocation}
                  </label>
                  <div className='flex gap-2'>
                    <Controller
                      name='mapLocation'
                      control={control}
                      render={({ field }) => <TextField {...field} fullWidth className='flex-[4]' />}
                    />
                    {/* <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        ...buttonProps(dictionary['shared'].pick, 'primary', 'contained'),
                        className: 'flex-[1] h-full rounded-[50px]'
                      }}
                      dialog={MapPicker}
                      dialogProps={{
                        setValue,
                        latField: 'latitude',
                        lngField: 'longitude',
                        addressField: 'mapLocation'
                      }}
                    /> */}
                  </div>
                </div>
                <div className='grid grid-cols-1 p-[16px] rounded-[24px] bg-[var(--c1-bg-color)] col-span-2 mt-[8px] gap-4'>
                  <div className='overflow-hidden rounded-[24px]'>
                    <DynamicMap onChange={handleMapUpdate} />
                  </div>
                </div>

                <div className='grid grid-cols-2 col-span-2 mt-[8px] gap-4'>
                  <Controller
                    name='latitude'
                    control={control}
                    render={({ field }) => <input type='hidden' {...field} />}
                  />

                  <Controller
                    name='longitude'
                    control={control}
                    render={({ field }) => <input type='hidden' {...field} />}
                  />
                </div>
              </div>
              <Controller
                name='postalCode'
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label={dictionary['module_1'].companyInfo.postalCode} />
                )}
              />

              <div className='relative md:col-span-2 flex py-1 items-center'>
                <div className='flex-grow border-t border-gray-300'></div>
                <span className='flex-shrink mx-4 text-gray-400 text-sm font-medium uppercase tracking-wider'>
                  {dictionary['module_1'].companyInfo.companyContactInfo || 'Company Contact'}
                </span>
                <div className='flex-grow border-t border-gray-300'></div>
              </div>

              <Controller
                name='phoneNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.phoneNumber}
                    {...(errors.phoneNumber && {
                      error: true,
                      helperText: errors.phoneNumber.message
                    })}
                  />
                )}
              />
              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.email}
                    {...(errors.email && {
                      error: true,
                      helperText: errors.email.message
                    })}
                  />
                )}
              />
              <Controller
                name='website'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.website}
                    {...(errors.website && {
                      error: true,
                      helperText: errors.website.message
                    })}
                  />
                )}
              />
              <Controller
                name='phoneNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.phoneNumber}
                    {...(errors.phoneNumber && {
                      error: true,
                      helperText: errors.phoneNumber.message
                    })}
                  />
                )}
              />
              <Controller
                name='email'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.email}
                    {...(errors.email && {
                      error: true,
                      helperText: errors.email.message
                    })}
                  />
                )}
              />
              <Controller
                name='website'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.website}
                    {...(errors.website && {
                      error: true,
                      helperText: errors.website.message
                    })}
                  />
                )}
              />
              <Controller
                name='totalEmployees'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type='number'
                    fullWidth
                    label={dictionary['module_1'].companyInfo.employeeCount}
                    {...(errors.totalEmployees && {
                    {...(errors.totalEmployees && {
                      error: true,
                      helperText: errors.totalEmployees.message
                      helperText: errors.totalEmployees.message
                    })}
                  />
                )}
              />
              <div className='md:col-span-2'>
                <Controller
                  name='companyLogo'
                  control={control}
                  render={({ field, fieldState }) => (
                    <FileUploader
                      value={field.value}
                      onChange={field.onChange}
                      error={fieldState.error?.message}
                      label={dictionary['module_1'].companyInfo.companyLogo}
                    />
                  )}
                />{' '}
              </div>
            </div>
            <Button fullWidth variant='contained' type='submit'>
              {dictionary['module_1'].companyInfo.submit}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
