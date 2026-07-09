'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  TextField,
  Button,
  Typography,
  Autocomplete,
  CircularProgress,
  InputAdornment,
  Select,
  MenuItem
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { Award } from 'lucide-react'
import { toast } from 'react-toastify'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'

import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import type { ExternalEntitiesType } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import type { ContractSchemaType } from '@/types/smss/companyDataModule/contractsTypes'
import { ContractSchema } from '@/types/smss/companyDataModule/contractsTypes'
import { contractsService } from '@/services/(companyDataModule)/contractService'
import GlobalFileUploader from '../GlobalFileUploader'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  handleClose: () => void
  setOpen: (open: boolean) => void
  refetch: () => void
  contractData?: LicenseDataType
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

export default function ContractRegisterDialog({ open, setOpen, refetch, contractData }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const t = dictionary['module_1'].contracts

  const params = useParams()
  const { lang: locale } = params
  const schema = ContractSchema(t)

  const handleClose = () => {
    setOpen(false)
  }

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<ContractSchemaType>({
    resolver: valibotResolver(schema),

    defaultValues: {
      contractNumber: 'CON-YYYY-####',
      contractTypeId: 0,
      contractorId: '',
      startDate: '',
      endDate: '',
      renewalDate: '',
      value: '',
      currency: 'USD',
      description: '',
      descriptionAr: '',
      notes: '',
      status: '',
      attachment: [],
      contractorName: ''
    }
  })

  const [options, setOptions] = useState<{
    contractTypes: any[]
    contractors: ExternalEntitiesType[]
  }>({
    contractTypes: [],
    contractors: []
  })

  const [loadingOptions, setLoadingOptions] = useState(false)

  useEffect(() => {
    const fetchAllOptions = async () => {
      if (open) {
        setLoadingOptions(true)

        try {
          const [typesRes, contractorsRes] = await Promise.all([
            contractsService.getContractTypesPaged({ PageSize: 1000 }),

            externalEntitiesService.getPagedExternalEntities({ PageSize: 1000 })
          ])

          setOptions({
            contractTypes: typesRes?.items || [],
            contractors: contractorsRes?.items || []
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
    if (contractData) {
      reset(formatDatesForInput(contractData))
    }
  }, [contractData, reset])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (formData: ContractSchemaType) => {
    setIsSubmitting(true)

    try {
      let response = null

      const payload = {
        ...formData,
        value: Number(formData.value)
      }

      console.log(payload)

      if (contractData && contractData.id) {
        response = await contractsService.updateContract(contractData.id, { ...payload, id: contractData.id })
      } else {
        response = await contractsService.createContract(payload)
      }

      if (response) {
        const contractId = contractData?.id || response.id

        if (formData.attachment && formData.attachment instanceof File) {
          const formDataFile = new FormData()

          formDataFile.append('File', formData.attachment)
          await contractsService.uploadContractAttachments(contractId, formDataFile)
        }

        await contractsService.toggleContractTypeStatus(formData.contractTypeId, true)

        toast.success(t.messages.success)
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
              {/* Contract Type (Autocomplete) */}
              <Controller
                name='contractTypeId'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <Autocomplete
                    {...field}
                    options={options.contractTypes}
                    loading={loadingOptions}
                    getOptionLabel={opt => (locale == 'ar' ? opt.nameAr : opt.name) || ''}
                    isOptionEqualToValue={(opt, val) => opt.id === val}
                    value={options.contractTypes.find(opt => opt.id === value) || null}
                    onChange={(_, data) => onChange(data ? data.id : 0)}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.fields.contractType}
                        error={!!errors.contractTypeId}
                        helperText={errors.contractTypeId?.message}
                      />
                    )}
                  />
                )}
              />

              {/* Contract Number */}
              <Controller
                name='contractNumber'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label={t.fields.contractNumber}
                    placeholder={t.placeholders.contractNumber + ' ' + 'CON-2026-0000'}
                    error={!!errors.contractNumber}
                    helperText={errors.contractNumber?.message}
                  />
                )}
              />

              {/* Contractor (Autocomplete) */}
              <Controller
                name='contractorId'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <Autocomplete
                    {...field}
                    options={options.contractors}
                    loading={loadingOptions}
                    getOptionLabel={option => (locale == 'ar' ? option.nameAr : option.name) || ''}
                    isOptionEqualToValue={(option, val) => option.id === (typeof val === 'object' ? val?.id : val)}
                    value={options.contractors.find(opt => opt.id === value) || null}
                    onChange={(_, data) => {
                      onChange(data ? data.id : '')
                      setValue('contractorName', data ? (locale == 'ar' ? data.nameAr : data.name) : '')
                    }}
                    renderInput={params => (
                      <TextField
                        {...params}
                        label={t.fields.contractor}
                        error={!!errors.contractorId}
                        helperText={errors.contractorId?.message}
                      />
                    )}
                  />
                )}
              />

              {/* Value (Currency) */}
              <Controller
                name='value'
                control={control}
                render={({ field: { onChange, value, ...field } }) => (
                  <TextField
                    {...field}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    type='number'
                    fullWidth
                    label={t.fields.value}
                    error={!!errors.value}
                    helperText={errors.value?.message}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position='end'>
                          <Controller
                            name='currency'
                            control={control}
                            render={({ field: currencyField }) => (
                              <Select
                                {...currencyField}
                                onChange={e => {
                                  currencyField.onChange(e.target.value)
                                }}
                                variant='standard'
                                disableUnderline
                                sx={{
                                  width: 70,
                                  fontSize: '0.9rem',
                                  '& .MuiSelect-select': { py: 0 }
                                }}
                              >
                                <MenuItem value='USD'>USD</MenuItem>
                                <MenuItem value='EUR'>SAR</MenuItem>
                              </Select>
                            )}
                          />
                        </InputAdornment>
                      )
                    }}
                  />
                )}
              />

              {/* Start Date */}
              <Controller
                name='startDate'
                control={control}
                render={({ field, fieldState }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        fullWidth
                        label={t.fields.startDate}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    }
                  />
                )}
              />

              {/* End Date */}
              <Controller
                name='endDate'
                control={control}
                render={({ field, fieldState }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    minDate={watch('startDate') ? new Date(watch('startDate')) : undefined}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        fullWidth
                        label={t.fields.endDate}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    }
                  />
                )}
              />

              {/* Renewal Date */}
              <Controller
                name='renewalDate'
                control={control}
                render={({ field, fieldState }) => (
                  <AppReactDatepicker
                    selected={field.value ? new Date(field.value) : null}
                    onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                    minDate={watch('endDate') ? new Date(watch('endDate')) : undefined}
                    popperProps={{ strategy: 'fixed' }}
                    customInput={
                      <TextField
                        fullWidth
                        label={t.fields.renewalDate}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    }
                  />
                )}
              />

              {/* Contract Status */}
              <Controller
                name='status'
                control={control}
                render={({ field }) => (
                  <TextField {...field} value={field.value ?? ''} select fullWidth label={t.fields.status}>
                    <MenuItem value='Active'>{t.status.valid}</MenuItem>

                    <MenuItem value='Renewing'>{t.status.renewing}</MenuItem>

                    <MenuItem value='Expired'>{t.status.expired}</MenuItem>

                    <MenuItem value='Cancelled'>{t.status.cancelled}</MenuItem>
                  </TextField>
                )}
              />

              {/* Attachments */}
              <div className='md:col-span-2'>
                <Controller
                  name='attachment'
                  key='attachment-uploader-field'
                  control={control}
                  render={({ field, fieldState }) => (
                    <GlobalFileUploader
                      value={field.value}
                      onChange={field.onChange}
                      acceptType='all'
                      label={t.fields.attachments}
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </div>

              <Controller
                name='description'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    label={t.fields.description}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
              <Controller
                name='descriptionAr'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    multiline
                    rows={3}
                    label={t.fields.descriptionAr}
                    error={!!errors.descriptionAr}
                    helperText={errors.descriptionAr?.message}
                  />
                )}
              />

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
              <div className='md:col-span-2'>
                <Typography variant='body2' color='warning.main' className='flex items-center gap-2'>
                  <span>⚠</span> {t.alerts.renewal}
                </Typography>
              </div>

              {/* Actions */}
              <div className='flex gap-4 md:col-span-2 justify-end'>
                <Button variant='outlined' onClick={handleClose} color='secondary'>
                  {t.actions.cancel}
                </Button>
                <PermissionGate permission={PERMISSIONS.CONTRACTS.CREATE}>
                  <Button variant='contained' type='submit' disabled={isSubmitting}>
                    {isSubmitting ? dictionary['shared'].Saving : t.actions.save}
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
