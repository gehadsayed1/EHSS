'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import { useRouter } from 'next/navigation'

import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import FormControlLabel from '@mui/material/FormControlLabel'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'

// Third-party Imports
import { useForm, Controller } from 'react-hook-form'

// Component Imports
import { useSelector } from 'react-redux'

import ConfirmationDialog from '@components/dialogs/confirmation-dialog'
import { deleteUser } from '@/services/userService'
import { GlobalConfirmationDialog } from '@/views/smss/module1/GlobalConfirmationDialog'
import { useDictionary } from '@/contexts/DictionaryContext'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'

const AccountDelete = () => {
  const dictionary = useDictionary()
  const t = dictionary.userSettings
  const user = useSelector(selectCurrentUser)?.user
  const router = useRouter()

  // States
  const [open, setOpen] = useState(false)

  // Hooks
  const {
    control,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: { checkbox: false } })

  const checkboxValue = watch('checkbox')

  const onSubmit = () => {
    setOpen(true)
  }

  return (
    <Card>
      <CardHeader title={t.deleteAccount} />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <FormControl error={Boolean(errors.checkbox)} className='is-full mbe-6'>
            <Controller
              name='checkbox'
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label={t.deleteConfirmationLabel}
                />
              )}
            />
            {errors.checkbox && <FormHelperText error>{t.deleteErrorMessage}</FormHelperText>}
          </FormControl>

          <Button variant='contained' color='error' type='submit' disabled={!checkboxValue}>
            {t.deactivateBtn}
          </Button>

          {/* <ConfirmationDialog open={open} setOpen={setOpen} type='delete-account' onConfirm={handleConfirmDelete} /> */}

          <GlobalConfirmationDialog
            open={open}
            setOpen={setOpen}
            type='delete'
            title={t.deleteAccount}
            actionService={() => deleteUser(user.id)}
            refetch={() => router.push('/login')}
          />
        </form>
      </CardContent>
    </Card>
  )
}

export default AccountDelete
