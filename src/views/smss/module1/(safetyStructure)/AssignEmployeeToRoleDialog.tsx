'use client'

import { useState } from 'react'

import { useForm, Controller } from 'react-hook-form'
import { Dialog, DialogTitle, TextField, Button, MenuItem, Typography } from '@mui/material'
import { UserPlus } from 'lucide-react'
import classNames from 'classnames'

import { useSettings } from '@/@core/hooks/useSettings'
import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import type { EmployeeAssignmentSchemaType } from '@/types/smss/companyDataModule/safetyStructureTypes'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  roleId: number
  refetch?: () => void
}

export default function AssignEmployeeToRoleDialog({ open, setOpen, roleId, refetch }: Props) {
  const { settings } = useSettings()
  const [loading, setLoading] = useState(false)
  const dictionary = useDictionary()

  const handleClose = () => setOpen(false)

  const { control, handleSubmit } = useForm<EmployeeAssignmentSchemaType>({
    defaultValues: {
      employeeId: '',
      isPrimary: false
    }
  })

  // mock employees (بدلها بالـ API عندك)
  const employeesList = [
    { id: '1', name: 'أحمد علي' },
    { id: '2', name: 'سارة محمد' },
    { id: '3', name: 'خالد حسن' }
  ]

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
    } catch (err) {
      console.error(err)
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
            render={({ field }) => (
              <TextField {...field} select label='الموظف' fullWidth>
                {employeesList.map(emp => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Button type='submit' variant='contained' disabled={loading}>
            {loading ? 'جارٍ التعيين...' : 'تعيين'}
          </Button>
        </form>
      </div>
    </Dialog>
  )
}
