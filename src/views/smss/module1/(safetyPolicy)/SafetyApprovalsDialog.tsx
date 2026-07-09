import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Autocomplete,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  TextField,
  Typography
} from '@mui/material'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Controller, useForm } from 'react-hook-form'

import { toast } from 'react-toastify'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getRoles } from '@/services/rolesService'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

export const getApprovalSchema = (dict: any) =>
  v.object({
    approverRole: v.pipe(v.string(), v.minLength(1, dict.policyApproval.validation.roleRequired)),
    approverRoleAr: v.pipe(v.string(), v.minLength(1, dict.policyApproval.validation.roleArRequired)),
    approverName: v.pipe(v.string(), v.minLength(1, dict.policyApproval.validation.nameRequired)),
    approverTitle: v.pipe(v.string(), v.minLength(1, dict.policyApproval.validation.titleRequired)),
    approvedAt: v.string(),
    signatureImageBase64: v.optional(v.string()),
    biometricData: v.optional(v.string()),
    displayOrder: v.pipe(v.number(), v.minValue(0, dict.policyApproval.validation.orderMin))
  })

type ApprovalSchemaType = ReturnType<typeof getApprovalSchema>

export type ApprovalType = v.InferOutput<ApprovalSchemaType>

export const SafetyApprovalsDialog = ({ open, setOpen, policyId, refetch, Roles }: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const dictionary = useDictionary().module_1.safetyPolicy
  const shared = useDictionary().shared
  const schema = getApprovalSchema(dictionary)

  const params = useParams()

  const { lang: locale } = params

  // 1. إعداد الفورم
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm<ApprovalType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      approverName: '',
      approverTitle: '',
      approverRole: '',
      approverRoleAr: '',
      approvedAt: new Date().toISOString(),
      displayOrder: 0
    }
  })

  const handleClose = () => {
    reset()
    setOpen(false)
  }

  // 2. دالة الإرسال
  const onSubmit = async (data: ApprovalType) => {
    setIsSubmitting(true)

    try {
      await safetyPolicyService.addApproval(policyId, data)
      await refetch()
      handleClose()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error('Failed to add approval:', error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRoleChange = (selectedRole: any) => {
    if (selectedRole) {
      setValue('approverRole', selectedRole.name, { shouldValidate: true })
      setValue('approverRoleAr', selectedRole.name, { shouldValidate: true })
    } else {
      setValue('approverRole', '')
      setValue('approverRoleAr', '')
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>{dictionary.policyApproval.dialogTitle}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='pt-2 flex flex-col gap-4'>
          <TextField
            fullWidth
            label={dictionary.policyApproval.approverName}
            {...register('approverName')}
            error={!!errors.approverName}
            helperText={errors.approverName?.message}
          />

          <TextField
            fullWidth
            label={dictionary.policyApproval.approverTitle}
            {...register('approverTitle')}
            error={!!errors.approverTitle}
            helperText={errors.approverTitle?.message}
          />

          <div className='flex gap-4'>
            {/* حقل الدور بالإنجليزي */}
            <Controller
              name='approverRole'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  fullWidth
                  options={Roles || []}
                  getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                  value={Roles.find((r: any) => r.name === field.value) || field.value || null}
                  freeSolo
                  renderOption={(props, option) => (
                    <li {...props} key={option.id || option.name}>
                      {option.name}
                    </li>
                  )}
                  onChange={(_, data) => {
                    const role = typeof data === 'string' ? { name: data } : data

                    handleRoleChange(role)
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={dictionary.policyApproval.roleEn}
                      error={!!errors.approverRole}
                      helperText={errors.approverRole?.message}
                      onChange={e => field.onChange(e.target.value)}
                    />
                  )}
                />
              )}
            />

            {/* حقل الدور بالعربي */}
            <Controller
              name='approverRoleAr'
              control={control}
              render={({ field }) => (
                <Autocomplete
                  fullWidth
                  options={Roles || []}
                  getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                  value={Roles.find((r: any) => r.name === field.value) || field.value || null}
                  freeSolo
                  renderOption={(props, option) => (
                    <li {...props} key={option.id}>
                      {option.name}
                    </li>
                  )}
                  onChange={(_, data) => {
                    const role = typeof data === 'string' ? { name: data } : data

                    handleRoleChange(role)
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      label={dictionary.policyApproval.roleAr}
                      error={!!errors.approverRoleAr}
                      helperText={errors.approverRoleAr?.message}
                      onChange={e => field.onChange(e.target.value)}
                    />
                  )}
                />
              )}
            />
          </div>
          <Controller
            name={`signatureImageBase64` as any}
            control={control}
            render={({ field, fieldState }) => {
              const existingImageUrl = watch(`signatureImageBase64` as any)

              return (
                <div className='space-y-2'>
                  <Typography variant='caption' sx={{ mb: 1, display: 'block' }}>
                    {dictionary.signature}
                  </Typography>

                  {existingImageUrl && !field.value && (
                    <div className='mb-2 p-2 border rounded bg-gray-50'>
                      <Typography variant='overline'>{dictionary.currentSignature}:</Typography>
                      <img
                        src={existingImageUrl}
                        alt='Current Signature'
                        style={{ maxHeight: '100px', display: 'block' }}
                      />
                    </div>
                  )}

                  <SignaturePadField
                    value={field.value}
                    onChange={data => {
                      field.onChange(data)
                      setValue(`biometricData` as any, data)
                    }}
                  />

                  {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                </div>
              )
            }}
          />
          <TextField
            fullWidth
            type='number'
            label={dictionary.policyApproval.displayOrder}
            {...register('displayOrder', { valueAsNumber: true })}
            error={!!errors.displayOrder}
            helperText={errors.displayOrder?.message}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isSubmitting}>
            {dictionary.policyApproval.cancel}
          </Button>
          <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.APPROVE}>
            <Button
              type='submit'
              variant='contained'
              disabled={isSubmitting}
              startIcon={isSubmitting && <CircularProgress size={20} />}
            >
              {isSubmitting ? dictionary.policyApproval.saving : dictionary.policyApproval.save}
            </Button>
          </PermissionGate>
        </DialogActions>
      </form>
    </Dialog>
  )
}
