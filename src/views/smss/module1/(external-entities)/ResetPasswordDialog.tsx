import { useState } from 'react'

import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, CircularProgress } from '@mui/material'
import { useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'

const schemaF = (t: any) =>
  v.object({
    newPassword: v.pipe(v.string(), v.nonEmpty(t.validation.required), v.minLength(8, t.validation.minLength))
  })

type FormData = v.InferOutput<ReturnType<typeof schemaF>>

export const ResetPasswordDialog = ({ open, setOpen, userId, title, refetch, actionService }: any) => {
  const [loading, setLoading] = useState(false)
  const t = useDictionary().module_1.entities.entityUsers.resetPassword
  const shared = useDictionary().shared
  const schema = schemaF(t)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: { newPassword: '' }
  })

  const handleClose = () => {
    reset()
    setOpen(false)
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)

    try {
      await actionService({ userId, newPassword: data.newPassword })
      await refetch()
      handleClose()
      toast.success(shared.messages.success)
    } catch (error: any) {
      console.error('Reset password failed', error)
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} maxWidth='sm' fullWidth onClose={handleClose}>
      <DialogTitle>{title || t.title}</DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent className='flex flex-col gap-4 pt-4'>
          <TextField
            fullWidth
            type='password'
            label={t.fieldLabel}
            {...register('newPassword')}
            error={!!errors.newPassword}
            helperText={errors.newPassword?.message}
            disabled={loading}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            {t.cancel}
          </Button>

          <Button
            type='submit'
            variant='contained'
            color='primary'
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} color='inherit' />}
          >
            {loading ? t.processing : t.confirm}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
