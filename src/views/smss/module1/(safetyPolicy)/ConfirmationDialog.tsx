import { useState } from 'react'

import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'

export const ConfirmationDialog = ({ open, setOpen , id, type, action, title, refetch }: any) => {
  const [loading, setLoading] = useState(false);

    const handleClose = () => {
        setOpen(false)
    }

  const handleConfirm = async () => {
    setLoading(true);

    try {
      if (type === 'delete') {
        await safetyPolicyService.deletePolicy(id);
      } else if (type === 'patch') {
        if (action === 'activate') await safetyPolicyService.activatePolicy(id);
        if (action === 'archive') await safetyPolicyService.archivePolicy(id);
      }
      
      await refetch(); // تحديث الجدول بعد العملية
      handleClose();
    } catch (error) {
      console.error("Action failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} maxWidth='sm' fullWidth onClose={handleClose}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>هل أنت متأكد من تنفيذ هذا الإجراء؟</DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>إلغاء</Button>
        <Button 
          onClick={handleConfirm} 
          variant="contained" 
          color={type === 'delete' ? 'error' : 'primary'}
          disabled={loading}
        >
          {loading ? 'جاري...' : 'تأكيد'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
