'use client'

import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'

// Form Imports
import { useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'

import * as v from 'valibot'

import { useSelector } from 'react-redux'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { changeUserPassword } from '@/services/userService'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'

const createSchema = (t: any) =>
  v.pipe(
    v.object({
      currentPassword: v.pipe(v.string(), v.minLength(1, t.currentPasswordRequired)),
      newPassword: v.pipe(
        v.string(),
        v.minLength(8, t.passwordMinLength),
        v.regex(/[A-Z]/, t.passwordUppercase),
        v.regex(/[0-9!@#$%^&*]/, t.passwordNumberSymbol)
      ),
      confirmNewPassword: v.pipe(v.string(), v.minLength(1, t.confirmPasswordRequired))
    }),
    v.forward(
      v.partialCheck(
        [['newPassword'], ['confirmNewPassword']],
        input => input.newPassword === input.confirmNewPassword,
        t.passwordMismatch
      ),
      ['confirmNewPassword']
    )
  )

const ChangePasswordCard = () => {
  const dictionary = useDictionary()
  const t = dictionary.userSettings
  const user = useSelector(selectCurrentUser)?.user

  // States لظهور الباسورد
  const [isCurrentPasswordShown, setIsCurrentPasswordShown] = useState(false)
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false)
  const [isNewPasswordShown, setIsNewPasswordShown] = useState(false)

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: valibotResolver(createSchema(t)),
    mode: 'onChange',
    defaultValues: { currentPassword: '', newPassword: '', confirmNewPassword: '' }
  })

  const onSubmit = async (data: any) => {
    console.log('Submitted Data:', data)
    console.log(user)
    if (!user.id) return

    try {
      let req = await changeUserPassword(user.id, data)

      console.log(req)
      toast.success('Passord Changed Successfully')
    } catch (error: any) {
      toast.error(dictionary.shared.messages.error + (error.response?.data?.message || error.message))
    }
  }

  return (
    <Card>
      <CardHeader title={t.changePasswordTitle} />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={6}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t.currentPasswordLabel}
                type={isCurrentPasswordShown ? 'text' : 'password'}
                {...register('currentPassword')}
                error={!!errors.currentPassword}
                helperText={errors.currentPassword?.message as string}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          size='small'
                          edge='end'
                          onClick={() => setIsCurrentPasswordShown(!isCurrentPasswordShown)}
                        >
                          <i className={isCurrentPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>
          </Grid>

          <Grid container className='mbs-5' spacing={5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t.newPasswordLabel}
                type={isNewPasswordShown ? 'text' : 'password'}
                {...register('newPassword')}
                error={!!errors.newPassword}
                helperText={errors.newPassword?.message as string}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton size='small' edge='end' onClick={() => setIsNewPasswordShown(!isNewPasswordShown)}>
                          <i className={isNewPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t.confirmPasswordLabel}
                type={isConfirmPasswordShown ? 'text' : 'password'}
                {...register('confirmNewPassword')}
                error={!!errors.confirmNewPassword}
                helperText={errors.confirmNewPassword?.message as string}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          size='small'
                          edge='end'
                          onClick={() => setIsConfirmPasswordShown(!isConfirmPasswordShown)}
                        >
                          <i className={isConfirmPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                        </IconButton>
                      </InputAdornment>
                    )
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }} className='flex flex-col gap-4'>
              <Typography variant='h6' color='text.secondary'>
                {t.passwordRequirementsTitle}
              </Typography>
              <div className='flex flex-col gap-4'>
                <RequirementItem text={t.reqMinChars} />
                <RequirementItem text={t.reqUpperLower} />
                <RequirementItem text={t.reqNumberSymbol} />
              </div>
            </Grid>

            <Grid size={{ xs: 12 }} className='flex gap-4'>
              <Button variant='contained' type='submit'>
                {t.saveChangesBtn}
              </Button>
              <Button variant='outlined' color='secondary' onClick={() => reset()}>
                {t.resetBtn}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  )
}

// Component صغير لعرض المتطلبات بشكل أنيق
const RequirementItem = ({ text }: { text: string }) => (
  <div className='flex items-center gap-2.5 text-textSecondary'>
    <i className='ri-checkbox-blank-circle-fill text-[8px]' />
    <Typography variant='body2'>{text}</Typography>
  </div>
)

export default ChangePasswordCard
