'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Dialog, DialogTitle, TextField, Button, Typography, Switch, FormControlLabel } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { MapPin } from 'lucide-react'
import { toast } from 'react-toastify'
import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { Site, siteSchemaType } from '@/types/smss/companyDataModule/departmentsSitesTypes'
import { siteSchema } from '@/types/smss/companyDataModule/departmentsSitesTypes'
import { sitesService } from '@/services/(companyDataModule)/departmentsSitesService'
import { DynamicMap, getAddressFromCoords } from '@/components/ssmsComponents/MapPicker'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch: () => void
  siteData?: Site
  mode?: 'add' | 'edit'
}

export default function SiteRegisterDialog({ open, setOpen, refetch, siteData, mode = 'add' }: Props) {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const t = dictionary.module_1.departments_sites
  const shared = dictionary.shared

  const schema = siteSchema(t)

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors }
  } = useForm<siteSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: '',
      nameAr: '',
      location: '',
      latitude: '',
      longitude: '',
      address: '',
      addressAr: '',
      isActive: true
    }
  })

  useEffect(() => {
    if (siteData) reset(siteData)
  }, [siteData, reset])

  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (formData: siteSchemaType) => {
    setIsSubmitting(true)

    try {
      if (siteData?.id) {
        await sitesService.updateSite(siteData.id, { id: siteData.id, ...formData })
      } else {
        await sitesService.createSite(formData)
      }

      toast.success(t.success)
      setOpen(false)
      refetch()
    } catch (error: any) {
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const onError = (errors: any) => {
    console.log('Validation Errors:', errors)

    const firstError = Object.values(errors)[0] as any

    if (firstError?.message) {
      toast.error(firstError.message)
    } else {
      toast.error(t.error)
    }
  }

  const handleMapUpdate = async (lat: number, lng: number) => {
    setValue('latitude', `${lat}` as any)
    setValue('longitude', `${lng}` as any)

    const currentLocation = getValues('location')

    //if (currentLocation) return

    try {
      const address = await getAddressFromCoords(lat, lng, locale as string)

      console.log(address)
      setValue('location', address as any)
    } catch {
      setValue('location', `${lat}, ${lng}` as any)
    }
  }

  const defaultPos: [number, number] = [24.7136, 46.6753]
  const [pos, setPos] = useState<[number, number]>(defaultPos)
  let timeout: any

  const getAddressSafe = (lat: number, lng: number) => {
    return new Promise(resolve => {
      clearTimeout(timeout)

      timeout = setTimeout(async () => {
        const res = await getAddressFromCoords(lat, lng, locale as string)

        resolve(res)
      }, 800)
    })
  }

  useEffect(() => {
    if (!open) return

    const lat = siteData?.latitude
    const lng = siteData?.longitude
    const location = siteData?.location

    if (lat && lng) {
      setPos([Number(lat), Number(lng)])
      console.log(lat, lng)
      setValue('latitude', lat as any)
      setValue('longitude', lng as any)

      if (location) {
        setValue('location', location as any)
      }

      return
    }

    const setDefaultData = async (lat: number, lng: number) => {
      setPos([lat, lng])
      setValue('latitude', `${lat}` as any)
      setValue('longitude', `${lng}` as any)

      try {
        const address = await getAddressFromCoords(lat, lng, locale as string)

        setValue('location', address as any)
      } catch {
        setValue('location', `${lat}, ${lng}` as any)
      }
    }

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => setDefaultData(pos.coords.latitude, pos.coords.longitude),
        () => setDefaultData(defaultPos[0], defaultPos[1])
      )
    } else {
      setDefaultData(defaultPos[0], defaultPos[1])
    }
  }, [open])

  return (
    <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='md'>
      <div className='p-6'>
        <DialogTitle className='flex gap-2 justify-center items-center'>
          <div className='flex items-center justify-center w-14 h-14 bg-info rounded-full text-white'>
            <MapPin size={32} />
          </div>
          <div>{mode === 'edit' ? t.sites.actions.edit : t.title}</div>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit, onError)} className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-4'>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label={t.sites.fields.name}
                error={!!errors.name}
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
                label={t.sites.fields.nameAr}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
              />
            )}
          />

          <div className='md:col-span-2 grid'>
            <div className='col-span-2 flex flex-col gap-1'>
              <label className='text-sm font-medium text-[var(--mui-palette-text-secondary)]'>
                {t.sites.fields.location}
              </label>
              <div className='flex gap-2'>
                <Controller
                  name='location'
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

          {/* <div className='grid grid-cols-2 gap-4'>
            <Controller
              name='latitude'
              control={control}
              render={({ field }) => <TextField {...field} fullWidth label='Latitude' />}
            />
            <Controller
              name='longitude'
              control={control}
              render={({ field }) => <TextField {...field} fullWidth label='Longitude' />}
            /> */}

          <Controller
            name='address'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={2}
                label={t.sites.fields.address}
                error={!!errors.address}
                helperText={errors.address?.message}
              />
            )}
          />
          <Controller
            name='addressAr'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                multiline
                rows={2}
                label={t.sites.fields.addressAr}
                error={!!errors.addressAr}
                helperText={errors.addressAr?.message}
              />
            )}
          />

          <div className='md:col-span-2'>
            <Controller
              name='isActive'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={field.onChange} />}
                  label={t.status.Active}
                />
              )}
            />
          </div>

          <div className='flex gap-4 md:col-span-2 justify-end'>
            <Button variant='outlined' onClick={() => setOpen(false)}>
              {dictionary['shared'].Cancel}
            </Button>
            <PermissionGate permission={PERMISSIONS.SITES.EDIT}>
              <Button variant='contained' type='submit' color='info' disabled={isSubmitting}>
                {isSubmitting ? dictionary['shared'].Saving : dictionary['shared'].save}
              </Button>
            </PermissionGate>
          </div>
        </form>
      </div>
    </Dialog>
  )
}
