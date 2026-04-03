'use client'

import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Button, MenuItem, TextField, IconButton, Typography, Divider } from '@mui/material'
import { ShieldCheck, Plus, Trash2, User } from 'lucide-react'
import classNames from 'classnames'

import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import SafetyStructureListTable from './SafetyStructureListTable'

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
  customRoles: v.array(customRoleSchema) // للأدوار الإضافية
})

export type SafetyStructureSchema = v.InferInput<typeof safetyStructureSchema>

export default function SafetyStructure() {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  // قائمة تجريبية للموظفين (يتم جلبها عادة من API)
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

  // مكوّن فرعي لاختيار الموظف وملفاته لتقليل تكرار الكود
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
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-center justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <ShieldCheck className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].safetyStructure.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <SafetyStructureListTable />
          </div>
        </div>
      </div>
    </div>
  )
}
