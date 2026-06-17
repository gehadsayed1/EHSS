'use client'

import { useState } from 'react'

import { useForm, Controller } from 'react-hook-form'
import { Dialog, DialogTitle, TextField, Button, MenuItem, Typography } from '@mui/material'
import { UserPlus } from 'lucide-react'
import classNames from 'classnames'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { toast } from 'react-toastify'

import { useSettings } from '@/@core/hooks/useSettings'
import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import {
  employeeAssignmentSchemaFn,
  type EmployeeAssignmentSchemaType
} from '@/types/smss/companyDataModule/safetyStructureTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  roleId: number
  refetch?: () => void
  EmployeesList?: Employee[]
}

export default function AssignEmployeeToRoleDialog({ open, setOpen, roleId, refetch, EmployeesList }: Props) {
  const { settings } = useSettings()
  const [loading, setLoading] = useState(false)
  const dictionary = useDictionary()
  const shared = useDictionary().shared

  const handleClose = () => setOpen(false)

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<EmployeeAssignmentSchemaType>({
    resolver: valibotResolver(employeeAssignmentSchemaFn(dictionary.module_1.safetyRoles)),
    defaultValues: {
      employeeId: '',
      safetyRoleId: roleId,
      isPrimary: false
    }
  })

  const onSubmit = async (data: EmployeeAssignmentSchemaType) => {
    try {
      setLoading(true)

      await employeeSafetyService.assignRole({
        employeeId: data.employeeId,
        safetyRoleId: roleId,
        isPrimary: data.isPrimary
      })

      refetch?.()
      handleClose()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error(error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='xs'
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
    >
      <div
        className={classNames('flex flex-col [background:var(--c1-bg-linear)]', {
          'border-ie': settings.skin === 'bordered'
        })}
      >
        <DialogTitle
          sx={{ paddingTop: '40px' }}
          variant='h4'
          className='flex gap-2 justify-center items-center  sm:pbe-6 sm:pli-16'
        >
          <div className='w-12 h-12 flex items-center justify-center bg-primary rounded-full'>
            <UserPlus className='text-white' />
          </div>
          <div className='max-sm:is-[90%] max-sm:text-center'>
            <Typography> {dictionary['module_1'].safetyRoles.tooltips.employeeAssign} </Typography>
          </div>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)} className='p-6 flex flex-col gap-4'>
          <Controller
            name='employeeId'
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                select
                label={dictionary.module_1.safetyStructure.Employee}
                helperText={fieldState.error?.message}
                fullWidth
              >
                {EmployeesList &&
                  EmployeesList.map(emp => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.fullName}
                    </MenuItem>
                  ))}
              </TextField>
            )}
          />

          <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.ASSIGN}>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading ? 'جارٍ التعيين...' : 'تعيين'}
            </Button>
          </PermissionGate>
        </form>
      </div>
    </Dialog>
  )
}
