import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Controller, useForm } from 'react-hook-form'

import { toast } from 'react-toastify'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getDepartments } from '@/services/departmentService'
import { getEmployees } from '@/services/employeesService'
import { getExternalEntities } from '@/services/externalEntitesServices'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

// Distribution Schema
export const getDistributionSchema = (t: any) =>
  v.object({
    policyId: v.pipe(v.string(), v.minLength(1, t.validation.policyIdRequired)),

    departmentIds: v.pipe(v.array(v.string()), v.minLength(1, t.validation.atLeastOneDepartment)),

    employeeIds: v.pipe(v.array(v.string()), v.minLength(1, t.validation.atLeastOneEmployee)),

    externalEntityIds: v.pipe(v.array(v.string()), v.minLength(1, t.validation.atLeastOneEntity)),

    notes: v.optional(v.string())
  })

// 2. Export Type
export type DistributeType = v.InferOutput<ReturnType<typeof getDistributionSchema>>

export const SafetyDistributeDialog = ({ open, setOpen, policyId, deps, employees, entities }: any) => {
  const dictionary = useDictionary().module_1.safetyPolicy
  const shared = useDictionary().shared
  const schema = getDistributionSchema(dictionary)
  const params = useParams()

  const { lang: locale } = params

  const {
    register,
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: valibotResolver(schema),

    mode: 'onChange',
    defaultValues: {
      policyId: policyId || '',
      departmentIds: [],
      employeeIds: [],
      externalEntityIds: [],
      notes: ''
    }
  })

  const onSubmit = async (data: any) => {
    console.log(data)

    try {
      await safetyPolicyService.distributePolicy(data)
      setOpen(false)
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error(error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth='sm' fullWidth>
      <DialogTitle>{dictionary.policyDistribution.dialogTitle}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='flex flex-col gap-4 pt-4'>
          {/* اختيار الأقسام */}
          <Controller
            name='departmentIds'
            control={control}
            render={({ field, fieldState }) => (
              <Autocomplete
                multiple
                options={deps || []}
                getOptionLabel={(option: any) => (locale == 'ar' ? option.nameAr : option.name || '')}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={dictionary.policyDistribution.departments}
                    error={!!errors.departmentIds}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            )}
          />

          {/* اختيار الموظفين */}
          <Controller
            name='employeeIds'
            control={control}
            render={({ field, fieldState }) => (
              <Autocomplete
                multiple
                options={employees || []}
                getOptionKey={(option: any) => option.id}
                getOptionLabel={(option: any) => (locale == 'ar' ? option.nameAr : option.name) || ''}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={dictionary.policyDistribution.employees}
                    error={!!errors.employeeIds}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
            )}
          />

          {/* اختيار الجهات الخارجية */}
          <Controller
            name='externalEntityIds'
            control={control}
            render={({ field, fieldState }) => (
              <Autocomplete
                multiple
                options={entities || []}
                getOptionLabel={(option: any) => (locale == 'ar' ? option.nameAr : option.name || '')}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={dictionary.policyDistribution.externalEntities}
                    error={!!errors.externalEntityIds}
                    helperText={errors.externalEntityIds?.message}
                  />
                )}
              />
            )}
          />

          <TextField
            fullWidth
            label={dictionary.policyDistribution.notes}
            multiline
            rows={3}
            {...register('notes')}
            error={!!errors.notes}
            helperText={errors.notes?.message}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>{dictionary.policyDistribution.cancel}</Button>
          <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.DISTRIBUTE}>
            <Button type='submit' variant='contained'>
              {dictionary.policyDistribution.sendNotifications}
            </Button>
          </PermissionGate>
        </DialogActions>
      </form>
    </Dialog>
  )
}
