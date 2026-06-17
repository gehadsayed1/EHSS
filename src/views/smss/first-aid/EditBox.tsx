'use client'

import { useState, useEffect } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'

import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getBox, updateBox } from '@/services/firstAidService'
import { getSites, type Site } from '@/services/sitesService'
import { getUsers, type User } from '@/services/usersService'

type Props = { id: string }

type FormValues = {
  locationId: string
  responsibleUserId: string
  lastInspectionDate: string
  isActive: boolean
}

const EditBox = ({ id }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const { hasPermission } = useAppPermission()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']

  const [sites, setSites] = useState<Site[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [boxNumber, setBoxNumber] = useState<string>('')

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
    getBox(id)
      .then(box => {
        setBoxNumber(box.boxNumber)
        reset({
          locationId: box.locationId ?? '',
          responsibleUserId: box.responsibleUserId ?? '',
          lastInspectionDate: box.lastInspectionDate?.split('T')[0] ?? '',
          isActive: box.isActive
        })
      })
      .catch(() => {})

    getSites().then(setSites).catch(() => setSites([]))
    getUsers().then(setUsers).catch(() => setUsers([]))
  }, [id, reset])

  const onSubmit = async (data: FormValues) => {
    await updateBox(id, { id, ...data })
    router.push(`/${locale}/first-aid/boxes/${id}`)
  }

  if (!hasPermission(PERMISSIONS.FIRST_AID.MANAGE)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.edit_box}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex items-center gap-3'>
              <Button
                variant='text'
                color='inherit'
                startIcon={<i className='ri-arrow-left-line' />}
                onClick={() => router.push(`/${locale}/first-aid/boxes/${id}`)}
                sx={{ minWidth: 'unset', px: 1, mr: 1 }}
              />
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.boxes.edit_title}</h1>
                {boxNumber && (
                  <Typography variant='body2' color='text.secondary'>
                    {t.boxes.box_number}: <span className='font-medium'>{boxNumber}</span>
                  </Typography>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className='p-6 pt-0 flex flex-col gap-6'>
            <Card sx={{ boxShadow: 0 }}>
              <CardContent>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <Controller
                    name='locationId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        select
                        fullWidth
                        label={t.boxes.fields.location}
                        error={!!errors.locationId}
                        helperText={errors.locationId?.message}
                        {...field}
                      >
                        {sites.map(s => (
                          <MenuItem key={s.id} value={s.id}>
                            {locale === 'ar' ? (s.nameAr || s.name) : s.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />

                  <Controller
                    name='responsibleUserId'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        select
                        fullWidth
                        label={t.boxes.fields.responsible_user}
                        error={!!errors.responsibleUserId}
                        helperText={errors.responsibleUserId?.message}
                        {...field}
                      >
                        {users.map(e => (
                          <MenuItem key={e.id} value={e.id}>
                            {locale === 'ar' ? (e.fullNameAr || e.fullName) : e.fullName}
                          </MenuItem>
                        ))}
                      </TextField>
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
                      <div className='flex items-center'>
                        <FormControlLabel
                          control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                          label={t.boxes.fields.is_active}
                        />
                      </div>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <div className='flex justify-end gap-3'>
              <Button
                variant='outlined'
                color='secondary'
                onClick={() => router.push(`/${locale}/first-aid/boxes/${id}`)}
                disabled={isSubmitting}
              >
                {t.boxes.actions.cancel}
              </Button>
              <Button variant='contained' type='submit' disabled={isSubmitting}>
                {t.boxes.actions.save}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditBox
