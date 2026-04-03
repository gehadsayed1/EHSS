'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import type { ButtonProps } from '@mui/material'
import { Autocomplete, Button, TextField } from '@mui/material'
import { Building2 } from 'lucide-react'
import * as v from 'valibot'

import classNames from 'classnames'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import type { ThemeColor } from '@/@core/types'
import MapPicker, { DynamicMap, getAddressFromCoords } from '@/components/ssmsComponents/MapPicker'

export const companyInfoSchema = v.object({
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

export type CompanyInfoSchema = v.InferInput<typeof companyInfoSchema>

export default function CompanyInfo() {
  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  const dictionary = useDictionary()
  const { settings } = useSettings()

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<CompanyInfoSchema>({
    resolver: valibotResolver(companyInfoSchema),
    defaultValues: {
      companyName: '',
      companyActivity: '',
      commercialRegister: '',
      industrialLicense: '',
      companyAddress: '',
      city: '',
      region: '',
      postalCode: '',
      mapLocation: '',
      employeeCount: 0,
      companyLogo: undefined,
      latitude: '',
      longitude: ''
    }
  })

  const onSubmit = (data: CompanyInfoSchema) => {
    console.log(data)
  }

  const defaultPos: [number, number] = [30.0444, 31.2357]
  const [pos, setPos] = useState<[number, number]>(defaultPos)
  const params = useParams()

  const { lang: locale } = params

  console.log(locale)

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

  const handleMapUpdate = async (lat: number, lng: number) => {
    if (lat) setValue('latitude', lat as any)
    if (lng) setValue('longitude', lng as any)

    if (lat && lng) {
      const address = await getAddressFromCoords(lat, lng, locale as string)

      setValue('mapLocation', address as any)
    }
  }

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
            onSubmit={handleSubmit(onSubmit)}
            className='grid grid-cols-1 gap-5 p-6 m-auto flex-1 w-full max-w-[920px]'
          >
            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
              <Controller
                name='companyName'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.companyName}
                    {...(errors.companyName && {
                      error: true,
                      helperText: errors.companyName.message
                    })}
                  />
                )}
              />

              <Controller
                name='companyActivity'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    freeSolo={false}
                    options={[
                      dictionary['module_1'].companyInfo.activities.manufacturing,
                      dictionary['module_1'].companyInfo.activities.services,
                      dictionary['module_1'].companyInfo.activities.trading
                    ]}
                    onChange={(_, value) => field.onChange(value)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.companyActivity}
                        {...(errors.city && {
                          error: true,
                          helperText: errors.city.message
                        })}
                      />
                    )}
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
                name='industrialLicense'
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label={dictionary['module_1'].companyInfo.industrialLicense} />
                )}
              />
              <div className='md:col-span-2'>
                <Controller
                  name='companyAddress'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label={dictionary['module_1'].companyInfo.companyAddress}
                      {...(errors.companyAddress && {
                        error: true,
                        helperText: errors.companyAddress.message
                      })}
                    />
                  )}
                />
              </div>
              <Controller
                name='city'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    freeSolo={false}
                    options={['Cairo', 'Riyadh', 'Dubai']}
                    onChange={(_, value) => field.onChange(value)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.city}
                        {...(errors.city && {
                          error: true,
                          helperText: errors.city.message
                        })}
                      />
                    )}
                  />
                )}
              />

              <Controller
                name='region'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    freeSolo={false}
                    options={[
                      dictionary['module_1'].companyInfo.regions.eastern,
                      dictionary['module_1'].companyInfo.regions.western,
                      dictionary['module_1'].companyInfo.regions.central
                    ]}
                    onChange={(_, value) => field.onChange(value)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.region}
                        {...(errors.city && {
                          error: true,
                          helperText: errors.city.message
                        })}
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

              <Controller
                name='employeeCount'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type='number'
                    fullWidth
                    label={dictionary['module_1'].companyInfo.employeeCount}
                    {...(errors.employeeCount && {
                      error: true,
                      helperText: errors.employeeCount.message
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
