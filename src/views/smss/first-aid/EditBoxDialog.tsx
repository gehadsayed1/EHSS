'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'

import { useDictionary } from '@/contexts/DictionaryContext'
import { getBox, updateBox } from '@/services/firstAidService'
import { getSites, type Site } from '@/services/sitesService'
import { getUsers, type User } from '@/services/usersService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SearchableSelect from './SearchableSelect'

type Props = {
  open: boolean
  id: string | null
  onClose: () => void
  onSuccess?: () => void
}

type FormValues = {
  locationId: string
  responsibleUserId: string
  lastInspectionDate: string
  isActive: boolean
}

const EditBoxDialog = ({ open, id, onClose, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']

  const [sites, setSites] = useState<Site[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [boxNumber, setBoxNumber] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const schema = v.object({
    locationId: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.location)),
    responsibleUserId: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.responsible_user)),
    lastInspectionDate: v.pipe(v.string(), v.nonEmpty(t.boxes.validation.last_inspection_date)),
    isActive: v.boolean()
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(schema),
    defaultValues: { locationId: '', responsibleUserId: '', lastInspectionDate: '', isActive: true }
  })

  useEffect(() => {
    if (!open || !id) return

    setLoading(true)

    Promise.all([getBox(id), getSites(), getUsers()])
      .then(([box, sitesData, usersData]) => {
        setBoxNumber(box.boxNumber)
        setSites(sitesData)
        setUsers(usersData)
        reset({
          locationId: box.locationId ?? '',
          responsibleUserId: box.responsibleUserId ?? '',
          lastInspectionDate: box.lastInspectionDate?.split('T')[0] ?? '',
          isActive: box.isActive
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [open, id, reset])

  const handleClose = () => {
    reset({ locationId: '', responsibleUserId: '', lastInspectionDate: '', isActive: true })
    setBoxNumber('')
    onClose()
  }

  const onSubmit = async (data: FormValues) => {
    if (!id) return
    await updateBox(id, { id, ...data })
    onSuccess?.()
    handleClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>
        <Box className='flex flex-col gap-0.5'>
          <span>{t.boxes.edit_title}</span>
          {boxNumber && (
            <Typography variant='body2' color='text.secondary'>
              {t.boxes.box_number}: <span className='font-medium'>{boxNumber}</span>
            </Typography>
          )}
        </Box>
      </DialogTitle>

      {loading ? (
        <DialogContent>
          <Box className='flex justify-center py-8'>
            <CircularProgress />
          </Box>
        </DialogContent>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent className='flex flex-col gap-4 pt-2'>
            <Controller
              name='locationId'
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={sites.map(s => ({
                    value: s.id,
                    label: locale === 'ar' ? (s.nameAr || s.name) : s.name
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  label={t.boxes.fields.location}
                  error={!!errors.locationId}
                  helperText={errors.locationId?.message}
                />
              )}
            />

            <Controller
              name='responsibleUserId'
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  options={users.map(e => ({
                    value: e.id,
                    label: locale === 'ar' ? (e.fullNameAr || e.fullName) : e.fullName
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                  label={t.boxes.fields.responsible_user}
                  error={!!errors.responsibleUserId}
                  helperText={errors.responsibleUserId?.message}
                />
              )}
            />

            <Controller
              name='lastInspectionDate'
              control={control}
              render={({ field }) => (
                <TextField
                  type='date'
                  fullWidth
                  label={t.boxes.fields.last_inspection_date}
                  InputLabelProps={{ shrink: true }}
                  error={!!errors.lastInspectionDate}
                  helperText={errors.lastInspectionDate?.message}
                  {...field}
                />
              )}
            />

            <Controller
              name='isActive'
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                  label={t.boxes.fields.is_active}
                />
              )}
            />
          </DialogContent>

          <DialogActions>
            <Button variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}>
              {t.boxes.actions.cancel}
            </Button>
            <PermissionGate permission={PERMISSIONS.FIRST_AID.EDIT}>
              <Button variant='contained' type='submit' disabled={isSubmitting}>
                {t.boxes.actions.save}
              </Button>
            </PermissionGate>
          </DialogActions>
        </form>
      )}
    </Dialog>
  )
}

export default EditBoxDialog
