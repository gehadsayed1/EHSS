import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import * as v from 'valibot'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Controller, useForm } from 'react-hook-form'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getDepartments } from '@/services/departmentService'
import { getEmployees } from '@/services/employeesService'
import { getExternalEntities } from '@/services/externalEntitesServices'

// Distribution Schema
export const getDistributionSchema = (dict: any) =>
  v.object({
    policyId: v.pipe(v.string(), v.minLength(1, dict.policyDistribution.validation.policyIdRequired)),
    departmentIds: v.array(v.string()),
    employeeIds: v.array(v.string()),
    externalEntityIds: v.array(v.string()),
    notes: v.optional(v.string())
  })

// 2. Export Type
export type DistributeType = v.InferOutput<ReturnType<typeof getDistributionSchema>>

export const SafetyDistributeDialog = ({ open, setOpen, policyId }: any) => {
  const dictionary = useDictionary().module_1.safetyPolicy
  const schema = getDistributionSchema(dictionary)
  const params = useParams()

  const { lang: locale } = params

  const [options, setOptions] = useState({
    departments: [],
    employees: [],
    entities: []
  })

  useEffect(() => {
    const fetchOptions = async () => {
      const [deps, emps, ents] = await Promise.all([getDepartments(), getEmployees(), getExternalEntities()])

      setOptions({ departments: deps, employees: emps, entities: ents })
    }

    if (open) fetchOptions()
  }, [open])

  const {
    register,
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: valibotResolver(schema),
    defaultValues: { policyId, departmentIds: [], employeeIds: [], externalEntityIds: [] }
  })

  const onSubmit = async (data: any) => {
    console.log(data)

    try {
      await safetyPolicyService.distributePolicy(data)
      setOpen(false)
    } catch (error) {
      console.error(error)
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
            render={({ field }) => (
              <Autocomplete
                multiple
                options={options.departments || []}
                getOptionLabel={(option: any) => (locale == 'ar' ? option.nameAr : option.name || '')}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={dictionary.policyDistribution.departments}
                    error={!!errors.departmentIds}
                  />
                )}
              />
            )}
          />

          {/* اختيار الموظفين */}
          <Controller
            name='employeeIds'
            control={control}
            render={({ field }) => (
              <Autocomplete
                multiple
                options={options.employees || []}
                getOptionLabel={(option: any) => option.fullName || ''}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField {...params} label={dictionary.policyDistribution.employees} error={!!errors.employeeIds} />
                )}
              />
            )}
          />

          {/* اختيار الجهات الخارجية */}
          <Controller
            name='externalEntityIds'
            control={control}
            render={({ field }) => (
              <Autocomplete
                multiple
                options={options.entities || []}
                getOptionLabel={(option: any) => (locale == 'ar' ? option.nameAr : option.name || '')}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={(_, data) => field.onChange(data.map(i => i.id))}
                renderInput={params => (
                  <TextField
                    {...params}
                    label={dictionary.policyDistribution.externalEntities}
                    error={!!errors.externalEntityIds}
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
          <Button type='submit' variant='contained'>
            {dictionary.policyDistribution.sendNotifications}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
