import React, { useEffect, useState } from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box } from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import GlobalFileUploader from '../GlobalFileUploader'
import {
  getRenewContractSchema,
  type RenewContractFormData,
  type Contract,
  type ContractRenewRequest
} from '@/types/smss/companyDataModule/contractsTypes'

import { contractsService } from '@/services/(companyDataModule)/contractService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface RenewDialogProps {
  open: boolean

  contractData: Contract
  handleClose: () => void
  setOpen: (open: boolean) => void

  refreshData: () => void
}

const RenewContractDialog = ({ open, setOpen, contractData, refreshData }: RenewDialogProps) => {
  const [loading, setLoading] = useState(false)
  const t = useDictionary().module_1.contracts

  const onClose = () => {
    setOpen(false)
  }

  const schema = getRenewContractSchema(t)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<RenewContractFormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      renewalDate: '',
      newEndDate: ''
    }
  })

  const onSubmit = async (data: ContractRenewRequest) => {
    setLoading(true)

    if (!contractData.id) {
      return
    }

    try {
      await contractsService.renewContract(contractData.id, {
        contractId: contractData.id,
        newEndDate: data.newEndDate,
        renewalDate: data.renewalDate
      })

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
    if (open && contractData) {
      reset({
        renewalDate: contractData.renewalDate || new Date().toISOString(),
        newEndDate: contractData.endDate || ''
      })
    }
  }, [open, contractData, reset])

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
      <DialogTitle>
        {t.renew.title} {contractData.contractNumber}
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
              name='newEndDate'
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
          </Box>
          {errors.root && <p className='text-error text-xs mt-1'>{errors.root.message}</p>}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color='secondary'>
            {t.renew.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.CONTRACTS.RENEW}>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading ? t.renew.loading : t.renew.confirm}
            </Button>
          </PermissionGate>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default RenewContractDialog
