import { useState } from 'react'

import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { useForm } from 'react-hook-form'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

export const ApprovalSchema = v.object({
  approverRole: v.pipe(v.string(), v.minLength(1, 'Role is required')),
  approverRoleAr: v.pipe(v.string(), v.minLength(1, 'الرابط الوظيفي مطلوب')),
  approverName: v.pipe(v.string(), v.minLength(1, 'Name is required')),
  approverTitle: v.pipe(v.string(), v.minLength(1, 'Title is required')),
  approvedAt: v.string(),
  signatureImageBase64: v.optional(v.string()),
  displayOrder: v.pipe(v.number(), v.minValue(0))
})

export type ApprovalType = v.InferOutput<typeof ApprovalSchema>

export const SafetyApprovalsDialog = ({ open, setOpen, policyId, refetch }: any) => {
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 1. إعداد الفورم
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<ApprovalType>({
    resolver: valibotResolver(ApprovalSchema),
    defaultValues: {
      approverName: '',
      approverTitle: '',
      approverRole: 'Manager', // قيمة افتراضية مثلاً
      approverRoleAr: 'مدير',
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
    } catch (error) {
      console.error('Failed to add approval:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>إضافة اعتماد للسياسة</DialogTitle>

      {/* 3. ربط الفورم */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='pt-2 flex flex-col gap-4'>
          <TextField
            fullWidth
            label='اسم المعتمد'
            {...register('approverName')}
            error={!!errors.approverName}
            helperText={errors.approverName?.message}
          />

          <TextField
            fullWidth
            label='المسمى الوظيفي'
            {...register('approverTitle')}
            error={!!errors.approverTitle}
            helperText={errors.approverTitle?.message}
          />

          <div className='flex gap-4'>
            <TextField
              fullWidth
              label='الدور (EN)'
              {...register('approverRole')}
              error={!!errors.approverRole}
              helperText={errors.approverRole?.message}
            />
            <TextField
              fullWidth
              label='الدور (AR)'
              {...register('approverRoleAr')}
              error={!!errors.approverRoleAr}
              helperText={errors.approverRoleAr?.message}
            />
          </div>

          <TextField
            fullWidth
            type='number'
            label='ترتيب العرض'
            {...register('displayOrder', { valueAsNumber: true })}
            error={!!errors.displayOrder}
            helperText={errors.displayOrder?.message}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isSubmitting}>
            إلغاء
          </Button>
          <Button
            type='submit'
            variant='contained'
            disabled={isSubmitting}
            startIcon={isSubmitting && <CircularProgress size={20} />}
          >
            {isSubmitting ? 'جاري الحفظ...' : 'حفظ الاعتماد'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
