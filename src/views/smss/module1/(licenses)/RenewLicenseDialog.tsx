import React, { useEffect, useState } from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import {
  type LicenseDataType,
  type LicenseRenewRequest,
  getRenewLicenseSchema,
  type RenewLicenseFormData
} from '@/types/smss/companyDataModule/licensesTypes'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import GlobalFileUploader from '../GlobalFileUploader'

interface RenewDialogProps {
  open: boolean

  licenseData: LicenseDataType
  handleClose: () => void
  setOpen: (open: boolean) => void

  refreshData: () => void
}

const RenewLicenseDialog = ({ open, setOpen, licenseData, refreshData }: RenewDialogProps) => {
  const [loading, setLoading] = useState(false)
  const t = useDictionary().module_1.licenses

  const onClose = () => {
    setOpen(false)
  }

  const schema = getRenewLicenseSchema(t)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<RenewLicenseFormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      renewalDate: '',
      newExpiryDate: '',
      attachment: undefined
    }
  })

  const onSubmit = async (data: LicenseRenewRequest) => {
    setLoading(true)

    if (!licenseData.id) {
      return
    }

    try {
      await licenseService.renewLicense(licenseData.id, {
        licenseId: licenseData.id,
        newExpiryDate: data.newExpiryDate,
        renewalDate: data.renewalDate
      })

      if (data.attachment) {
        const formData = new FormData()

        formData.append('File', data.attachment)

        await licenseService.uploadAttachments(licenseData.id, formData)
      }

      toast.success(t.renew.success)
      refreshData()
      handleClose()
    } catch (error) {
      toast.error(t.renew.error)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  useEffect(() => {
    if (open && licenseData) {
      reset({
        renewalDate: licenseData.renewalDate || new Date().toISOString(),
        newExpiryDate: licenseData.expiryDate || '',
        attachment: null
      })
    }
  }, [open, licenseData, reset])

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
      <DialogTitle>
        {t.renew.title} {licenseData.licenseNumber}
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 2 }}>
            {/* تاريخ التجديد */}
            <Controller
              name='renewalDate'
              control={control}
              rules={{ required: t.renew.required }}
              render={({ field, fieldState }) => (
                <AppReactDatepicker
                  selected={field.value ? new Date(field.value) : null}
                  onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                  popperProps={{ strategy: 'fixed' }}
                  customInput={
                    <TextField
                      fullWidth
                      label={t.renew.renewal_date}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  }
                />
              )}
            />

            {/* تاريخ الانتهاء الجديد */}
            <Controller
              name='newExpiryDate'
              control={control}
              rules={{ required: t.renew.required }}
              render={({ field, fieldState }) => (
                <AppReactDatepicker
                  selected={field.value ? new Date(field.value) : null}
                  onChange={(date: Date | null) => field.onChange(date?.toISOString())}
                  minDate={watch('renewalDate') ? new Date(watch('renewalDate')) : undefined}
                  popperProps={{ strategy: 'fixed' }}
                  customInput={
                    <TextField
                      fullWidth
                      label={t.renew.expiry_date}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  }
                />
              )}
            />

            {/* حقل رفع الملف (FileUploader) */}
            <Controller
              name='attachment'
              key='attachment-uploader-field'
              control={control}
              render={({ field, fieldState }) => (
                <GlobalFileUploader
                  value={field.value}
                  onChange={field.onChange}
                  acceptType='all'
                  label={t.renew.attachments_opt}
                  error={fieldState.error?.message}
                />
              )}
            />
          </Box>
          {errors.root && <p className='text-error text-xs mt-1'>{errors.root.message}</p>}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color='secondary'>
            {t.renew.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.LICENSES.RENEW}>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading ? t.renew.loading : t.renew.confirm}
            </Button>
          </PermissionGate>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default RenewLicenseDialog
