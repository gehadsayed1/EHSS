'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  TextField,
  Button,
  Autocomplete,
  Switch,
  FormControlLabel,
  Typography
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import classNames from 'classnames'
import { LayoutGrid } from 'lucide-react'
import { toast } from 'react-toastify'
import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import type { Department, departmentSchemaType } from '@/types/smss/companyDataModule/departmentsSitesTypes'
import { departmentSchema } from '@/types/smss/companyDataModule/departmentsSitesTypes'
import { departmentsService } from '@/services/(companyDataModule)/departmentsSitesService'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getUsersPaged } from '@/services/userService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch: () => void
  departmentData?: Department
  mode?: 'add' | 'edit'
}

export default function DepartmentRegisterDialog({ open, setOpen, refetch, departmentData, mode = 'add' }: Props) {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const { lang: locale } = useParams()
  const t = dictionary.module_1.departments_sites
  const shared = dictionary.shared

  const schema = departmentSchema(t)

  const handleClose = () => {
    setOpen(false)
    reset()
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<departmentSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      managerId: null,
      parentDepartmentId: null,
      isActive: true
    }
  })

  const [options, setOptions] = useState<{ depts: any[]; managers: any[] }>({ depts: [], managers: [] })
  const [loadingOptions, setLoadingOptions] = useState(false)

  useEffect(() => {
    if (open) {
      const fetchOptions = async () => {
        setLoadingOptions(true)

        try {
          const [deptsRes, managersRes] = await Promise.all([
            departmentsService.getPagedDepartments({ PageSize: 1000 }),
            getUsersPaged({ pageSize: 1000 })
          ])

          setOptions({ depts: deptsRes?.items || [], managers: managersRes?.items || [] })
        } catch (error) {
          console.error(error)
        } finally {
          setLoadingOptions(false)
        }
      }

      fetchOptions()
    }
  }, [open])

  useEffect(() => {
    if (departmentData && open) reset(departmentData)
  }, [departmentData, reset, open])

  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async (formData: departmentSchemaType) => {
    console.log('try')

    setIsSubmitting(true)

    try {
      console.log('try')

      if (departmentData?.id) {
        await departmentsService.updateDepartment(departmentData.id, { id: departmentData.id, ...formData })
      } else {
        await departmentsService.createDepartment(formData)
      }

      toast.success(t.success)
      handleClose()
      refetch()
    } catch (error: any) {
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const onError = (errors: any) => {
    console.log('Validation Errors:', errors)

    const firstError = Object.values(errors)[0] as any

    if (firstError?.message) {
      toast.error(firstError.message)
    } else {
      toast.error(t.error)
    }
  }

  return (
    <Dialog fullWidth open={open} onClose={handleClose} maxWidth='md' scroll='body'>
      <div className='flex flex-col p-6'>
        <DialogTitle className='flex gap-2 justify-center items-center'>
          <div className='flex items-center justify-center w-14 h-14 bg-primary rounded-full text-white'>
            <LayoutGrid size={32} />
          </div>
          <div>{mode === 'edit' ? t.departments.actions.edit : t.title}</div>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit, onError)} className='grid grid-cols-1 md:grid-cols-2 gap-6 mt-4'>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label={t.departments.fields.name}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name='nameAr'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label={t.departments.fields.nameAr}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
              />
            )}
          />
          <Controller
            name='description'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ''}
                fullWidth
                label={t.departments.fields.description}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name='descriptionAr'
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ''}
                fullWidth
                label={t.departments.fields.description}
                error={!!errors.name}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name='managerId'
            control={control}
            render={({ field: { onChange, value } }) => (
              <Autocomplete
                options={options.managers}
                loading={loadingOptions}
                getOptionKey={option => option.id}
                getOptionLabel={opt => (locale === 'ar' ? opt.fullNameAr : opt.fullName) || ''}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                value={options.managers.find(opt => opt.id === value) || null}
                onChange={(_, data) => onChange(data?.id || null)}
                renderInput={params => <TextField {...params} label={t.departments.fields.manager} />}
              />
            )}
          />

          <Controller
            name='parentDepartmentId'
            control={control}
            render={({ field: { onChange, value } }) => (
              <Autocomplete
                options={options.depts}
                getOptionLabel={opt => (locale === 'ar' ? opt.nameAr : opt.name) || ''}
                getOptionKey={d => d.id}
                value={options.depts.find(opt => opt.id === value) || null}
                onChange={(_, data) => onChange(data?.id || null)}
                renderInput={params => <TextField {...params} label={t.departments.fields.parentDepartment} />}
              />
            )}
          />

          <div className='md:col-span-2'>
            <Controller
              name='isActive'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={field.onChange} />}
                  label={t.status.Active}
                />
              )}
            />
          </div>

          <div className='flex gap-4 md:col-span-2 justify-end'>
            <Button variant='outlined' onClick={handleClose}>
              {dictionary['shared'].Cancel}
            </Button>
            <PermissionGate permission={PERMISSIONS.DEPARTMENTS.EDIT}>
              <Button variant='contained' type='submit' disabled={isSubmitting}>
                {isSubmitting ? dictionary['shared'].Saving : dictionary['shared'].save}
              </Button>
            </PermissionGate>
          </div>
        </form>
      </div>
    </Dialog>
  )
}
