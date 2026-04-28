import { useState } from 'react'

import type { ButtonProps } from '@mui/material'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type ConfirmDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  onConfirm: () => void
  refetch?: () => void
  title?: string
  description?: string
  icon?: React.ElementType
  btnColor?: ButtonProps['color']
}

const ConfirmDialog = ({
  open,
  setOpen,
  onConfirm,
  title = 'تأكيد',
  description = 'هل أنت متأكد؟',
  icon,
  btnColor,
  refetch
}: ConfirmDialogProps) => {
  const dictionary = useDictionary()
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const Icon = icon

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Dialog
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      scroll='body'
      closeAfterTransition={false}
    >
      <DialogTitle
        sx={{ paddingTop: '40px' }}
        variant='h4'
        className='flex gap-2 justify-center items-center  sm:pbe-6 sm:pli-16'
      >
        {Icon && (
          <div className='flex items-center justify-center aspect-square w-10  bg-[var(--mui-palette-primary-main)] rounded-full'>
            <Icon className='w-5 h-5 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
        )}
        <div className='max-sm:is-[80%] max-sm:text-center'>{title}</div>
      </DialogTitle>

      <DialogContent>{description}</DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>{dictionary['shared'].Cancel}</Button>
        <Button
          color={btnColor ? btnColor : 'primary'}
          variant='contained'
          onClick={() => {
            onConfirm()
            handleClose()
            refetch?.()
          }}
        >
          {dictionary['shared'].Confirm}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConfirmDialog
