'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import type { ButtonProps } from '@mui/material'
import { Autocomplete, Button, CircularProgress, TextField } from '@mui/material'
import { Building2, Download } from 'lucide-react'
import * as v from 'valibot'

import classNames from 'classnames'

import { useMap } from 'react-leaflet'

import { toast } from 'react-toastify'

import { useSelector } from 'react-redux'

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
import type { Company, CompanyInfoSchemaType } from '@/types/smss/companyDataModule/companyInfoTypes'
import { companyInfoSchema } from '@/types/smss/companyDataModule/companyInfoTypes'

import GlobalFileUploader from './GlobalFileUploader'
import ExportCompanyInfoModal from '@/components/ssmsComponents/ExportCompanyInfoModal'
import { selectCompany } from '@/redux-store/slices/companySlice'
import { buttonProps } from './(employees)/UserRelatedDataDialog'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export default function CompanyInfo() {
  const [activityOptions, setActivityOptions] = useState<{ label: string; value: number }[]>([])
  const [regionOptions, setRegionOptions] = useState<{ label: string; value: number }[]>([])
  const [cityOptions, setCityOptions] = useState<{ label: string; value: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [existingCompanyId, setExistingCompanyId] = useState<string | null>(null)
  const [companyData, setCompanyData] = useState<CompanyInfoSchemaType>()
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const schema = companyInfoSchema(dictionary.module_1.companyInfo.validation)
  const company = useSelector(selectCompany)

  // CHECK IF THERE'S COMPANY
  useEffect(() => {
    function updateCompanyInfo(company: Company) {
      company.id && setExistingCompanyId(company.id)
      setCompanyData(company)
      console.log(company)
      if (company.latitude && company.longitude) setPos([company.latitude, company.longitude])
      reset({
        ...company,
        totalEmployees: String(company.totalEmployees ?? '0'),
        activityId: company.activityId,
        regionId: company.regionId,
        cityId: company.cityId
      })
    }

    const loadCompanyData = async () => {
      try {
        const companyData = await getCompany()

        if (companyData && companyData.id) {
          updateCompanyInfo(companyData)
        }
      } catch (error) {
        console.error('No existing company found or error occurred')
      }
    }

    if (company?.id) {
      updateCompanyInfo(company)
    } else loadCompanyData()
  }, [])

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,

    formState: { errors, isSubmitting }
  } = useForm<CompanyInfoSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: '',
      nameAr: '',
      commercialRegister: '',
      taxNumber: '',
      industrialLicense: '',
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
      totalEmployees: '0',
      companyLogo: undefined,
      latitude: 0,
      longitude: 0
    }
  })

  const onSubmit = async (data: CompanyInfoSchemaType) => {
    console.log(data)
    let saveMsgs = locale == 'ar' ? 'تم حفظ بيانات الشركة بنجاح' : 'Company Info saved successfully'
    let uploadMsgs = locale == 'ar' ? 'تم رفع الملف بنجاح' : 'File Uploaded Successfully'

    try {
      let companyId = existingCompanyId

      if (companyId) {
        await updateCompany(companyId, data)
        console.log('Company updated successfully!')
      } else {
        const newCompany = await createCompany(data)

        companyId = newCompany.id as string
        setExistingCompanyId(companyId)
        console.log('Company created successfully!')
      }

      toast.success(saveMsgs)

      if (data.companyLogo && companyId) {
        const logoFormData = new FormData()

        logoFormData.append('companyId', companyId)

        logoFormData.append('logo', data.companyLogo)
        await uploadCompanyLogo(companyId, logoFormData)
        toast.success(uploadMsgs)
      }
    } catch (error) {
      console.error('Workflow failed:', error)
      toast.error(dictionary.shared.messages.error)
    }
  }

  const onError = (errors: any) => {
    console.error('Form Errors:', errors)
  }

  const defaultPos: [number, number] = [24.7136, 46.6753]
  const [pos, setPos] = useState<[number, number]>(defaultPos)
  const params = useParams()

  const { lang: locale } = params

  useEffect(() => {
    const initLocation = async () => {
      const lat = companyData?.latitude
      const lng = companyData?.longitude
      const location = companyData?.mapLocation

      console.log(lat, lng, location)

      if (lat && lng) {
        setPos([Number(lat), Number(lng)])
        console.log(lat, lng)
        setValue('latitude', lat as any)
        setValue('longitude', lng as any)

        if (location) {
          setValue('mapLocation', location as any)
        }

        return
      }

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
          pos => setDefaultData(pos.coords.latitude, pos.coords.longitude),
          () => setDefaultData(defaultPos[0], defaultPos[1])
        )
      } else {
        await setDefaultData(defaultPos[0], defaultPos[1])
      }
    }

    initLocation()
  }, [setValue, reset])

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        setLoading(true)

        const [activities, regions, cities] = await Promise.all([getActivities(), getRegions(), getCities()])

        setActivityOptions(
          activities.map(item => ({
            label: locale === 'ar' ? item.nameAr : item.name,
            value: item.id
          }))
        )

        setRegionOptions(
          regions.map(item => ({
            label: locale === 'ar' ? item.nameAr : item.name,
            value: item.id
          }))
        )

        setCityOptions(
          cities.map(item => ({
            label: locale === 'ar' ? item.nameAr : item.name,
            value: item.id
          }))
        )
      } catch (error) {
        console.error('Failed to fetch lookups', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLookups()
  }, [locale])

  const handleMapUpdate = async (lat: number, lng: number) => {
    setValue('latitude', `${lat}` as any)
    setValue('longitude', `${lng}` as any)

    const currentLocation = getValues('mapLocation')

    if (lat) setValue('latitude', lat as any)
    if (lng) setValue('longitude', lng as any)

    if (lat && lng) {
      const address = await getAddressFromCoords(lat, lng, locale as string)

      setPos([lat, lng])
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
            <div className='flex justify-between items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Building2 className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div className='flex flex-auto items-center justify-between gap-3'>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].companyInfo.title}
                </h1>
                <PermissionGate permission={PERMISSIONS.COMPANY.VIEW}>
                  <OpenDialogOnElementClick
                    element={Button}
                    elementProps={{
                      ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),

                      startIcon: <Download />,
                      children: dictionary.shared?.Print || 'Print',
                      className: 'h-full min-w-[140px]'
                    }}
                    dialog={ExportCompanyInfoModal}
                    dialogProps={{
                      data: companyData as any,
                      logoSrc:
                        companyData?.logoUrl &&
                        (typeof companyData.logoUrl === 'string' && !companyData.logoUrl.startsWith('http')
                          ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${companyData.logoUrl}`
                          : companyData.logoUrl),
                      isRtl: locale === 'ar',
                      title: dictionary['module_1'].companyInfo.companyInformation || 'Company Information'
                    }}
                  />
                </PermissionGate>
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
                <div className='flex-shrink mx-4 flex items-center gap-3'>
                  <span className='text-gray-400 text-sm font-medium uppercase tracking-wider'>
                    {dictionary['module_1'].companyInfo.companyInformation || 'Company Information'}
                  </span>
                </div>
                <div className='flex-grow border-t border-gray-300'></div>
              </div>

              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.companyName}
                    {...(errors.name && {
                      error: true,
                      helperText: errors.name.message
                    })}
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
                name='activityId'
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    value={activityOptions.find(opt => opt.value === field.value) || null}
                    options={activityOptions}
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
                        slotProps={{
                          input: {
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }
                        }}
                      />
                    )}
                  />
                )}
              />

              <div className='relative md:col-span-2 flex py-1 items-center'>
                <div className='flex-grow border-t border-gray-300'></div>
                <span className='flex-shrink mx-4 text-gray-400 text-sm font-medium uppercase tracking-wider'>
                  {dictionary['module_1'].companyInfo.companyAddress || 'Company Address'}
                </span>
                <div className='flex-grow border-t border-gray-300'></div>
              </div>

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
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label={dictionary['module_1'].companyInfo.companyAddress}
                      {...(errors.address && {
                        error: true,
                        helperText: errors.address.message
                      })}
                    />
                  )}
                />
              </div>
              <Controller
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
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.city}
                        error={!!errors.cityId}
                        helperText={errors.cityId?.message}
                        slotProps={{
                          input: {
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }
                        }}
                      />
                    )}
                  />
                )}
              />

              <Controller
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
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={dictionary['module_1'].companyInfo.region}
                        error={!!errors.regionId}
                        helperText={errors.regionId?.message}
                        slotProps={{
                          input: {
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }
                        }}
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
                  </div>
                </div>
                <div className='grid grid-cols-1 p-[16px] rounded-[24px] bg-[var(--c1-bg-color)] col-span-2 mt-[8px] gap-4'>
                  <div className='overflow-hidden rounded-[24px]'>
                    <DynamicMap key={`${pos[0]}-${pos[1]}`} value={pos} onChange={handleMapUpdate} />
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
                name='industrialLicense'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={dictionary['module_1'].companyInfo.industrialLicense}
                    {...(errors.industrialLicense && {
                      error: true,
                      helperText: errors.industrialLicense.message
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
                      error: true,
                      helperText: errors.totalEmployees.message
                    })}
                  />
                )}
              />
              <div className='md:col-span-2'>
                <Controller
                  name='companyLogo'
                  control={control}
                  render={({ field, fieldState }) => {
                    const currentValue = field.value ?? getValues('logoUrl')

                    const displayValue =
                      typeof currentValue === 'string' && currentValue.startsWith('http') === false
                        ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${currentValue}`
                        : currentValue

                    return (
                      <GlobalFileUploader
                        value={displayValue}
                        onChange={field.onChange}
                        error={fieldState.error?.message}
                        label={dictionary['module_1'].companyInfo.companyLogo}
                      />
                    )
                  }}
                />{' '}
              </div>
            </div>
            <PermissionGate permission={PERMISSIONS.COMPANY.EDIT}>
              <Button
                fullWidth
                variant='contained'
                type='submit'
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={20} color='inherit' /> : null}
              >
                {dictionary['module_1'].companyInfo.submit}
              </Button>
            </PermissionGate>
          </form>
        </div>
      </div>
    </div>
  )
}
