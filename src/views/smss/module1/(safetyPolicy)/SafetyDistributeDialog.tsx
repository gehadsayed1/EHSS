import { useState } from 'react'

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { useForm } from 'react-hook-form'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

// Distribution Schema
export const DistributionSchema = v.object({
  policyId: v.pipe(v.string(), v.minLength(1, 'Policy ID is required')),

  departmentIds: v.array(v.string()),
  employeeIds: v.array(v.string()),
  externalEntityIds: v.array(v.string()),
  notes: v.optional(v.string())
})
export type DistributeType = v.InferOutput<typeof DistributionSchema>

export const SafetyDistributeDialog = ({ open, setOpen, policyId }: any) => {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: valibotResolver(DistributionSchema),
    defaultValues: { policyId, departmentIds: [], employeeIds: [], externalEntityIds: [] }
  })

  const onSubmit = async (data: any) => {
    try {
      await safetyPolicyService.distributePolicy(data)
      setOpen(false)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='sm' fullWidth>
      <DialogTitle>توزيع السياسة</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='flex flex-col gap-4'>
          <TextField fullWidth label='ملاحظات' multiline rows={3} {...register('notes')} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>إلغاء</Button>
          <Button type='submit' variant='contained'>
            إرسال الإشعارات
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
