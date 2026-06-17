'use client'

import { Dialog, DialogTitle, TextField, Button, CircularProgress } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'

import { toast } from 'react-toastify'

import type { Employee, EmployeeExtraFormType } from '@/types/smss/companyDataModule/employeeTypes'
import { formConfig } from '@/types/smss/companyDataModule/employeeTypes'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: boolean
  setOpen: (v: boolean) => void
  type: EmployeeExtraFormType
  refetch?: () => void
  employeeData?: Employee
}

const apiMap = {
  certification: (id: any, data: any) => employeesService.addEmployeeCertification(id, data),
  training: (id: any, data: any) => employeesService.addEmployeeTrainings(id, data),
  violation: (id: any, data: any) => employeesService.addEmployeeViolations(id, data)
}

export default function EmployeeExtraDialog({ open, setOpen, type, refetch, employeeData }: Props) {
  const dictionary = useDictionary()
  const t = dictionary['module_1'].employees.performance
  const shared = dictionary['shared']

  const currentConfig = formConfig(t)[type]

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: valibotResolver(currentConfig.schema as any),

    defaultValues: currentConfig.fields.reduce((acc: any, f: any) => {
      acc[f.name] = f.type === 'number' ? 0 : ''

      return acc
    }, {})
  })

  const handleClose = () => {
    reset()
    setOpen(false)
  }

  const onSubmit = async (data: any) => {
    try {
      if (!employeeData?.id) return

      await apiMap[type](employeeData.id, data)

      handleClose()

      refetch?.()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error('Error submitting form:', error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md'>
      <DialogTitle>{currentConfig.title}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)} className='grid grid-cols-1 md:grid-cols-2 gap-4 p-6'>
        {(currentConfig.fields as any[]).map(field => (
          <Controller
            key={field.name}
            name={field.name}
            control={control}
            render={({ field: controllerField }) => (
              <TextField
                {...controllerField}
                value={controllerField.value ?? ''}
                onChange={e => {
                  if (field.type === 'number') {
                    controllerField.onChange(e.target.value === '' ? '' : Number(e.target.value))
                  } else {
                    controllerField.onChange(e.target.value)
                  }
                }}
                fullWidth
                label={field.label}
                type={field.type || 'text'}
                error={!!(errors as any)[field.name]}
                helperText={((errors as any)[field.name]?.message as string) || ''}
                InputLabelProps={field.type === 'date' ? { shrink: true } : undefined}
              />
            )}
          />
        ))}

        <div className='col-span-1 md:col-span-2 mt-4'>
          <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
            <Button
              fullWidth
              type='submit'
              variant='contained'
              disabled={isSubmitting}
              startIcon={isSubmitting && <CircularProgress size={20} color='inherit' />}
            >
              {isSubmitting ? dictionary['shared'].Saving : dictionary['module_1'].employees.actions.save}
            </Button>
          </PermissionGate>
        </div>
      </form>
    </Dialog>
  )
}
