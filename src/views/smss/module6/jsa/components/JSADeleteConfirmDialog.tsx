import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  CircularProgress
} from '@mui/material'

type Props = {
  open: boolean
  jsaNumber?: string
  deleting?: boolean
  onClose: () => void
  onConfirm: () => void
}

const JSADeleteConfirmDialog = ({ open, jsaNumber, deleting = false, onClose, onConfirm }: Props) => (
  <Dialog open={open} onClose={deleting ? undefined : onClose} maxWidth='xs' fullWidth>
    <DialogTitle sx={{ pb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: 'error.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-delete-bin-line' style={{ fontSize: 18, color: 'var(--mui-palette-error-main)' }} />
        </Box>
        <Typography variant='h6' fontWeight={700}>
          Delete JSA?
        </Typography>
      </Box>
    </DialogTitle>

    <DialogContent>
      <Typography variant='body2' color='text.secondary'>
        {jsaNumber ? (
          <>
            You are about to permanently delete <strong>{jsaNumber}</strong>. This action cannot be undone and all
            associated steps, hazards, and controls will be removed.
          </>
        ) : (
          'This action cannot be undone. The JSA and all its steps, hazards, and controls will be permanently removed.'
        )}
      </Typography>
    </DialogContent>

    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
      <Button variant='outlined' onClick={onClose} disabled={deleting} sx={{ flex: 1 }}>
        Cancel
      </Button>
      <Button
        variant='contained'
        color='error'
        onClick={onConfirm}
        disabled={deleting}
        startIcon={deleting ? <CircularProgress size={14} color='inherit' /> : <i className='ri-delete-bin-line' />}
        sx={{ flex: 1 }}
      >
        {deleting ? 'Deleting…' : 'Delete'}
      </Button>
    </DialogActions>
  </Dialog>
)

export default JSADeleteConfirmDialog
