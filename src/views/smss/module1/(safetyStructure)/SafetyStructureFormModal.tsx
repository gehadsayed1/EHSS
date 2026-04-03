'use client'

import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Button, MenuItem, TextField, IconButton, Typography, Divider, Dialog, DialogTitle } from '@mui/material'
import { ShieldCheck, Plus, Trash2, User } from 'lucide-react'
import classNames from 'classnames'

import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import FileUploader from '@/components/ssmsComponents/FileUploader'

// تعريف التحقق لكل موظف سلامة
const safetyEmployeeSchema = v.object({
  employeeId: v.pipe(v.string(), v.nonEmpty('يرجى اختيار موظف')),
  photo: v.optional(v.instance(File)),
  certificates: v.array(v.instance(File))
})

// تعريف الدور المخصص
const customRoleSchema = v.object({
  roleName: v.pipe(v.string(), v.nonEmpty('يرجى إدخال اسم الدور')),
  employeeId: v.pipe(v.string(), v.nonEmpty('يرجى اختيار موظف'))
})

export const safetyStructureSchema = v.object({
  safetyManager: safetyEmployeeSchema,
  safetyEngineer: safetyEmployeeSchema,
  safetyOfficer: safetyEmployeeSchema,
  safetySpecialist: safetyEmployeeSchema,
  safetyTechnician: safetyEmployeeSchema,
  customRoles: v.array(customRoleSchema)
})

export type SafetyStructureSchema = v.InferInput<typeof safetyStructureSchema>
type SafetyStructureFormModalProps = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'edit' | 'view'
}

export default function SafetyStructureFormModal({ open, setOpen, mode = 'edit' }: SafetyStructureFormModalProps) {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const handleClose = () => {
    setOpen(false)
  }

  const employeesList = [
    { id: '1', name: 'أحمد علي' },
    { id: '2', name: 'سارة محمد' },
    { id: '3', name: 'خالد حسن' }
  ]

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<SafetyStructureSchema>({
    resolver: valibotResolver(safetyStructureSchema),
    defaultValues: {
      safetyManager: { employeeId: '', certificates: [] },
      safetyEngineer: { employeeId: '', certificates: [] },
      safetyOfficer: { employeeId: '', certificates: [] },
      safetySpecialist: { employeeId: '', certificates: [] },
      safetyTechnician: { employeeId: '', certificates: [] },
      customRoles: []
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'customRoles'
  })

  const onSubmit = (data: SafetyStructureSchema) => {
    console.log('Safety Structure Data:', data)
  }

  const SafetyRoleField = ({ name, label, error }: { name: string; label: string; error: any }) => (
    <div className='grid grid-cols-1 md:grid-cols-1 gap-4 p-4 border rounded-lg bg-gray-50/50'>
      <div className='md:col-span-1'>
        <Typography variant='subtitle2' sx={{ fontSize: '24px', marginBottom: '14px' }} className='font-bold'>
          {label}
        </Typography>
        <Controller
          name={`${name}.employeeId` as any}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              select
              fullWidth
              label={dictionary['module_1'].safetyStructure.fields.selectEmployee}
              error={!!error?.employeeId}
              helperText={error?.employeeId?.message}
            >
              {employeesList.map(emp => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </div>
      <div className='md:col-span-1'>
        <Controller
          name={`${name}.photo` as any}
          control={control}
          render={({ field }) => (
            <FileUploader
              label={dictionary['module_1'].safetyStructure.fields.employeeImage}
              onChange={field.onChange}
              value={field.value}
            />
          )}
        />
      </div>
      <div className='md:col-span-1'>
        <Controller
          name={`${name}.certificates` as any}
          control={control}
          render={({ field }) => (
            <FileUploader
              label={dictionary['module_1'].safetyStructure.fields.certificates}
              onChange={field.onChange}
              value={field.value}
              acceptType='all'
              multiple
            />
          )}
        />
      </div>
    </div>
  )

  return (
    <Dialog
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
      className=''
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      closeAfterTransition={false}
    >
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]',
            {
              'border-ie': settings.skin === 'bordered'
            }
          )}
        >
          <div className='flex flex-1 flex-col'>
            <DialogTitle
              sx={{ paddingTop: '40px' }}
              variant='h4'
              className='flex gap-2 justify-center items-center  sm:pbe-6 sm:pli-16'
            >
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <ShieldCheck className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div className='max-sm:is-[80%] max-sm:text-center'>
                {dictionary['module_1'].safetyStructure.Add_New_Employee}
              </div>
            </DialogTitle>

            <form onSubmit={handleSubmit(onSubmit)} className='grid grid-cols-1 gap-6 p-6 m-auto w-full max-w-[1200px]'>
              <SafetyRoleField
                name='safetyManager'
                label={dictionary['module_1'].safetyStructure.roles.safetyManager}
                error={errors.safetyManager}
              />
              <SafetyRoleField
                name='safetyEngineer'
                label={dictionary['module_1'].safetyStructure.roles.safetyEngineer}
                error={errors.safetyEngineer}
              />
              <SafetyRoleField
                name='safetyOfficer'
                label={dictionary['module_1'].safetyStructure.roles.safetyOfficer}
                error={errors.safetyOfficer}
              />
              <SafetyRoleField
                name='safetySpecialist'
                label={dictionary['module_1'].safetyStructure.roles.safetySpecialist}
                error={errors.safetySpecialist}
              />
              <SafetyRoleField
                name='safetyTechnician'
                label={dictionary['module_1'].safetyStructure.roles.safetyTechnician}
                error={errors.safetyTechnician}
              />

              <Divider className='my-4'>{dictionary['module_1'].safetyStructure.customRoles.title}</Divider>

              {fields.map((item, index) => (
                <div key={item.id} className='flex items-end gap-4 p-4 border border-dashed rounded-lg bg-orange-50/30'>
                  <Controller
                    name={`customRoles.${index}.roleName`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label={dictionary['module_1'].safetyStructure.customRoles.roleName}
                        fullWidth
                        error={!!errors.customRoles?.[index]?.roleName}
                      />
                    )}
                  />
                  <Controller
                    name={`customRoles.${index}.employeeId`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        select
                        label={dictionary['module_1'].safetyStructure.customRoles.employee}
                        fullWidth
                        error={!!errors.customRoles?.[index]?.employeeId}
                      >
                        {employeesList.map(emp => (
                          <MenuItem key={emp.id} value={emp.id}>
                            {emp.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                  <IconButton color='error' onClick={() => remove(index)}>
                    <Trash2 />
                  </IconButton>
                </div>
              ))}

              <Button
                variant='outlined'
                startIcon={<Plus />}
                onClick={() => append({ roleName: '', employeeId: '' })}
                className='w-fit'
              >
                {dictionary['module_1'].safetyStructure.customRoles.addRole}
              </Button>

              <Button fullWidth variant='contained' type='submit' className='mt-6'>
                {dictionary['module_1'].safetyStructure.actions.saveStructure}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
