'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Dialog, DialogTitle, TextField, Button, Autocomplete } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Award } from 'lucide-react'
import { toast } from 'react-toastify'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import { useSettings } from '@/@core/hooks/useSettings'
import type { LicenseDataType, LicenseSchemaType } from '@/types/smss/companyDataModule/licensesTypes'
import { licenseSchema } from '@/types/smss/companyDataModule/licensesTypes'
import { licenseService } from '@/services/(companyDataModule)/licenseService'
import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import type { ExternalEntitiesType } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  handleClose: () => void
  setOpen: (open: boolean) => void
  refetch: () => void
  licenseData?: LicenseDataType
}

export const formatDatesForInput = (data: any) => {
  const formatted = { ...data }

  Object.keys(formatted).forEach(key => {
    const value = formatted[key]

    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
      formatted[key] = value.split('T')[0]
    }
  })

  return formatted
}

export default function LicenseRegisterDialog({ open, setOpen, refetch, licenseData }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const params = useParams()
  const { lang: locale } = params
  const schema = licenseSchema(dictionary.module_1.licenses)

  const handleClose = () => {
    setOpen(false)
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<LicenseSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      licenseNumber: '',
      licenseTypeId: 0,
      issuingAuthorityId: '',
      issueDate: '',
      expiryDate: '',
      renewalDate: '',
      notes: '',
      attachment: null
    }
  })

  const t = dictionary['module_1'].licenses

  const [options, setOptions] = useState<{
    licenseTypes: any[]
    authorities: ExternalEntitiesType[]
  }>({
    licenseTypes: [],
    authorities: []
  })

  const [loadingOptions, setLoadingOptions] = useState(false)

  useEffect(() => {
    const fetchAllOptions = async () => {
      if (open) {
        setLoadingOptions(true)

        try {
          const [typesRes, authoritiesRes] = await Promise.all([
            licenseService.getLicenseTypesPaged({ PageSize: 1000 }),

            externalEntitiesService.getPagedExternalEntities({ PageSize: 1000 })
          ])

          setOptions({
            licenseTypes: typesRes?.items || [],
            authorities: authoritiesRes?.items || []
          })
        } catch (error) {
          console.error('Error fetching form options:', error)
        } finally {
          setLoadingOptions(false)
        }
      }
    }

    fetchAllOptions()
  }, [open])
  useEffect(() => {
    if (licenseData) {
      reset(formatDatesForInput(licenseData))
    }
  }, [licenseData, reset])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (data: LicenseSchemaType) => {
    setIsSubmitting(true)

    try {
      const { attachment, ...licensePayload } = data
      let response = null

      if (licenseData && licenseData.id) {
        response = await licenseService.updateLicense(licenseData.id, licensePayload)
      } else {
        response = await licenseService.createLicense(licensePayload)
      }

      if (response) {
        const licenseId = licenseData?.id || response.id

        if (attachment) {
          const formData = new FormData()

          if (Array.isArray(attachment)) {
            attachment.forEach((file: File) => {
              formData.append('File', file)
            })
          } else {
            formData.append('File', attachment as File)
          }

          await licenseService.uploadAttachments(licenseId, formData)
        }

        toast.success(t.messages.success)

        console.log('Created successfully:', response)

        handleClose()

        if (refetch) refetch()
      }
    } catch (error: any) {
      console.error('Submission error:', error)

      toast.error(t.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
    >
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]',
            {
              'border-ie': settings.skin === 'bordered'
            }
          )}
        >
          <div className='flex flex-1 flex-col'>
            <DialogTitle sx={{ paddingTop: '40px' }} variant='h4' className='flex gap-2 justify-center items-center'>
              <div className='flex items-center justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Award className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>{t.title}</div>
            </DialogTitle>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className='grid grid-cols-1 md:grid-cols-2 gap-6 p-6 w-full max-w-[1200px] m-auto'
            >
              {/* License Type (Autocomplete) */}
              <Controller
                name='licenseTypeId'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <Autocomplete
                    {...field}
                    options={options.licenseTypes}
                    loading={loadingOptions}
                    getOptionLabel={opt => (locale == 'ar' ? opt.nameAr : opt.name) || ''}
                    isOptionEqualToValue={(opt, val) => opt.id === val}
                    value={options.licenseTypes.find(opt => opt.id === value) || null}
                    onChange={(_, data) => onChange(data ? data.id : 0)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.fields.licenseType}
                        error={!!errors.licenseTypeId}
                        helperText={errors.licenseTypeId?.message}
                      />
                    )}
                  />
                )}
              />

              {/* License Number */}
              <Controller
                name='licenseNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.licenseNumber}
                    placeholder={t.placeholders.licenseNumber}
                    error={!!errors.licenseNumber}
                    helperText={errors.licenseNumber?.message}
                  />
                )}
              />

              {/* Issuing Authority (Autocomplete) */}
              <Controller
                name='issuingAuthorityId'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <Autocomplete
                    {...field}
                    options={options.authorities}
                    loading={loadingOptions}
                    getOptionLabel={option => (locale == 'ar' ? option.nameAr : option.name) || ''}
                    isOptionEqualToValue={(option, val) => option.id === (typeof val === 'object' ? val?.id : val)}
                    value={options.authorities.find(opt => opt.id === value) || null}
                    onChange={(_, data) => onChange(data ? data.id : '')}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.fields.issuingAuthority}
                        error={!!errors.issuingAuthorityId}
                        helperText={errors.issuingAuthorityId?.message}
                      />
                    )}
                  />
                )}
              />

              {/* Dates Section */}
              <Controller
                name='issueDate'
                control={control}
                render={({ field }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        fullWidth
                        label={t.fields.issueDate}
                        error={!!errors.issueDate}
                        helperText={errors.issueDate?.message}
                      />
                    }
                  />
                )}
              />

              <Controller
                name='expiryDate'
                control={control}
                render={({ field }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fields.expiryDate}
                        InputLabelProps={{ shrink: true }}
                        error={!!errors.expiryDate}
                        helperText={errors.expiryDate?.message}
                      />
                    }
                  />
                )}
              />

              <Controller
                name='renewalDate'
                control={control}
                render={({ field }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fields.renewalDate}
                        InputLabelProps={{ shrink: true }}
                        error={!!errors.renewalDate}
                        helperText={errors.renewalDate?.message}
                      />
                    }
                  />
                )}
              />

              <div className='md:col-span-2'>
                <Controller
                  name='attachment'
                  control={control}
                  render={({ field }) => (
                    <FileUploader
                      value={field.value}
                      onChange={field.onChange}
                      acceptType='all'
                      label={dictionary['shared']?.Attachments || t.fields.attachments || 'Attachments'}
                    />
                  )}
                />
              </div>

              {/* Notes (Full Width) */}
              <div className='md:col-span-2'>
                <Controller
                  name='notes'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      label={t.fields.notes}
                      error={!!errors.notes}
                      helperText={errors.notes?.message}
                    />
                  )}
                />
              </div>

              {/* Alert */}
              {/* <div className='md:col-span-2'>
                <Typography variant='body2' color='warning.main' className='flex items-center gap-2'>
                  <span>⚠</span> {t.alerts.renewal}
                </Typography>
              </div> */}

              {/* Actions */}
              <div className='flex gap-4 md:col-span-2 justify-end'>
                <Button variant='outlined' onClick={handleClose} color='secondary'>
                  {t.actions.cancel}
                </Button>
                <PermissionGate permission={PERMISSIONS.LICENSES.CREATE}>
                  <Button variant='contained' type='submit' disabled={isSubmitting}>
                    {isSubmitting ? t.actions.saving : t.actions.save}
                  </Button>
                </PermissionGate>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
