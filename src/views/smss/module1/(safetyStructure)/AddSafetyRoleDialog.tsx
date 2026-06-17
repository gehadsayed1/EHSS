'use client'

import { useEffect, useState } from 'react'

import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { Dialog, DialogTitle, TextField, Button, Typography } from '@mui/material'
import { ShieldCheck } from 'lucide-react'
import classNames from 'classnames'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'
import { safetyRolesService } from '@/services/(companyDataModule)/safetyStructureService'
import type { CreateSafetyRoleDto } from '@/types/smss/companyDataModule/safetyStructureTypes'
import { createSafetyRoleSchemaFn } from '@/types/smss/companyDataModule/safetyStructureTypes'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

// ================= Schema =================

// ================= Props =================
type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch?: () => void
  roleId?: number
}

export default function AddSafetyRoleDialog({ open, setOpen, roleId, refetch }: Props) {
  const dictionary = useDictionary()
  const shared = useDictionary().shared
  const { settings } = useSettings()
  const isEdit = !!roleId
  const [loading, setLoading] = useState(false)

  const handleClose = () => setOpen(false)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CreateSafetyRoleDto>({
    resolver: valibotResolver(createSafetyRoleSchemaFn(dictionary.module_1.safetyRoles)),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      displayOrder: 0
    }
  })

  useEffect(() => {
    if (!open) return

    if (!roleId) {
      reset({
        name: '',
        nameAr: '',
        description: '',
        descriptionAr: '',
        displayOrder: 0
      })

      return
    }

    const fetchRole = async () => {
      try {
        setLoading(true)

        const res = await safetyRolesService.getRoleById(roleId)

        const data = res.data

        reset({
          name: data.name || '',
          nameAr: data.nameAr || '',
          description: data.description || '',
          descriptionAr: data.descriptionAr || '',
          displayOrder: data.displayOrder ?? 0
        })
      } catch (error) {
        console.error('Get Role Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRole()
  }, [roleId, reset, open])

  const onSubmit = async (data: CreateSafetyRoleDto) => {
    try {
      setLoading(true)

      if (roleId) {
        await safetyRolesService.updateRole(roleId, { ...data, id: roleId })
      } else {
        await safetyRolesService.createRole(data)
      }

      refetch?.()
      reset()
      handleClose()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error('Create Role Error:', error)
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
      maxWidth='sm'
      scroll='body'
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
    >
      <div className='flex justify-center'>
        <div
          className={classNames('flex flex-col w-full [background:var(--c1-bg-linear)]', {
            'border-ie': settings.skin === 'bordered'
          })}
        >
          {/* Header */}
          <DialogTitle
            sx={{ paddingTop: '40px' }}
            variant='h4'
            className='flex gap-2 justify-center items-center  sm:pbe-6 sm:pli-16'
          >
            <div className='flex items-center justify-center w-14 h-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
              <ShieldCheck className='text-white w-8 h-8' />
            </div>
            <div className='max-sm:is-[80%] max-sm:text-center'>
              <Typography>
                {' '}
                {isEdit ? dictionary['module_1'].safetyRoles.editRole : dictionary['module_1'].safetyRoles.addRole}{' '}
              </Typography>
            </div>
          </DialogTitle>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className='grid gap-4 p-6 w-full'>
            {/* Name EN */}
            <Controller
              name='name'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={dictionary['module_1'].safetyRoles.nameEn}
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            {/* Name AR */}
            <Controller
              name='nameAr'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={dictionary['module_1'].safetyRoles.nameAr}
                  fullWidth
                  error={!!errors.nameAr}
                  helperText={errors.nameAr?.message}
                />
              )}
            />

            {/* Description EN */}
            <Controller
              name='description'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={dictionary['module_1'].safetyRoles.descriptionEn}
                  fullWidth
                  multiline
                  rows={3}
                />
              )}
            />

            {/* Description AR */}
            <Controller
              name='descriptionAr'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={dictionary['module_1'].safetyRoles.descriptionAr}
                  fullWidth
                  multiline
                  rows={3}
                />
              )}
            />

            {/* Display Order */}
            <Controller
              name='displayOrder'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type='number'
                  label={dictionary['module_1'].safetyRoles.displayOrder}
                  fullWidth
                  error={!!errors.displayOrder}
                  helperText={errors.displayOrder?.message}
                  onChange={e => field.onChange(Number(e.target.value))}
                />
              )}
            />

            {/* Submit */}
            <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.MANAGE}>
              <Button fullWidth variant='contained' type='submit' disabled={loading} className='mt-4'>
                {loading
                  ? dictionary['module_1'].safetyRoles.saving
                  : isEdit
                    ? dictionary['module_1'].safetyRoles.updateRole
                    : dictionary['module_1'].safetyRoles.saveRole}
              </Button>
            </PermissionGate>
          </form>
        </div>
      </div>
    </Dialog>
  )
}
