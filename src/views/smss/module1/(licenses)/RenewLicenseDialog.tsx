import React, { useState } from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { licenseService } from '@/services/(companyDataModule)/licenseService'
import type { LicenseRenewRequest } from '@/types/smss/companyDataModule/licensesTypes'

interface RenewDialogProps {
  open: boolean

  licenseData: { id: string; licenseNumber: string }
  handleClose: () => void
  setOpen: (open: boolean) => void

  refreshData: () => void
}

const RenewLicenseDialog = ({ open, setOpen, licenseData, refreshData }: RenewDialogProps) => {
  const [loading, setLoading] = useState(false)

  const onClose = () => {
    setOpen(false)
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<LicenseRenewRequest>({
    defaultValues: {
      licenseId: licenseData.id,
      newExpiryDate: '',
      renewalDate: new Date().toISOString().split('T')[0]
    }
  })

  const onSubmit = async (data: LicenseRenewRequest) => {
    setLoading(true)

    try {
      await licenseService.renewLicense(licenseData.id, {
        licenseId: data.licenseId,
        newExpiryDate: data.newExpiryDate,
        renewalDate: data.renewalDate
      })

      if (data.attachment) {
        const formData = new FormData()

        formData.append('File', data.attachment)

        await licenseService.uploadAttachments(licenseData.id, formData)
      }

      toast.success('تم تجديد الرخصة بنجاح')
      refreshData()
      handleClose()
    } catch (error) {
      toast.error('حدث خطأ أثناء التجديد')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
      <DialogTitle>تجديد رخصة: {licenseData.licenseNumber}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 2 }}>
            {/* تاريخ التجديد */}
            <Controller
              name='renewalDate'
              control={control}
              rules={{ required: 'هذا الحقل مطلوب' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='date'
                  label='تاريخ التجديد'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.renewalDate}
                  helperText={errors.renewalDate?.message}
                />
              )}
            />

            {/* تاريخ الانتهاء الجديد */}
            <Controller
              name='newExpiryDate'
              control={control}
              rules={{ required: 'هذا الحقل مطلوب' }}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='date'
                  label='تاريخ الانتهاء الجديد'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.newExpiryDate}
                  helperText={errors.newExpiryDate?.message}
                />
              )}
            />

            {/* حقل رفع الملف */}
            <Controller
              name='attachment'
              control={control}
              render={({ field: { onChange } }) => (
                <TextField
                  type='file'
                  label='المرفقات (اختياري)'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files?.[0]) onChange(e.target.files[0])
                  }}
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color='secondary'>
            إلغاء
          </Button>
          <Button type='submit' variant='contained' disabled={loading}>
            {loading ? 'جاري التجديد...' : 'تأكيد التجديد'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default RenewLicenseDialog
