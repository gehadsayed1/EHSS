import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Card,
  CardContent,
  Stack,
  IconButton,
  Typography,
  Box,
  Grid,
  Chip,
  alpha,
  useTheme,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  ShieldCheck,
  Calendar,
  Building2,
  Play,
  PenTool,
  Lock,
  X,
  AlertCircle
} from 'lucide-react'
import type { AuditDataType } from '@/services/operations-safety-services/audits/types'
import { startAudit, signAudit, closeAudit } from '@/services/operations-safety-services/audits'
import { useAuditDetail } from '../AuditDetailContext'
import { useAppPermission } from '@/hooks/usePermissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

interface AuditDetailsHeaderProps {
  audit: AuditDataType
  langValue: string
}

const AuditDetailsHeader: React.FC<AuditDetailsHeaderProps> = ({
  audit,
  langValue
}) => {
  const router = useRouter()
  const theme = useTheme()
  const isAr = langValue === 'ar'
  const { refreshAudit } = useAuditDetail()
  const { hasPermission } = useAppPermission()
  
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'start' | 'sign' | 'close' | null>(null)
  const [signature, setSignature] = useState('')

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'closed':
      case 'signed':
        return 'success'
      case 'in-progress':
      case 'started':
        return 'warning'
      case 'scheduled':
        return 'info'
      default:
        return 'default'
    }
  }

  const handleOpenDialog = (type: 'start' | 'sign' | 'close') => {
    setActionType(type)
    setSignature('')
    setDialogOpen(true)
  }

  const handleAction = async () => {
    if (!actionType) return
    if (actionType === 'sign' && !signature) return

    setLoading(true)
    try {
      if (actionType === 'start') await startAudit(audit.id)
      if (actionType === 'sign') await signAudit(audit.id, signature)
      if (actionType === 'close') await closeAudit(audit.id)
      await refreshAudit()
      setDialogOpen(false)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const renderActions = () => {
    const status = audit.status?.toLowerCase()
    
    // Start Audit: Scheduled + Edit Permission
    if (status === 'scheduled' && hasPermission('Audits.Edit')) {
      return (
        <Button
          variant='contained'
          color='primary'
          startIcon={<Play size={18} />}
          onClick={() => handleOpenDialog('start')}
          disabled={loading}
          sx={{ borderRadius: '10px', px: 4 }}
        >
          {isAr ? 'بدء المراجعة' : 'Start Audit'}
        </Button>
      )
    }
    
    // Sign Audit: Completed + Approve Permission
    if (status === 'completed' && hasPermission('Audits.Approve')) {
      return (
        <Button
          variant='contained'
          color='success'
          startIcon={<PenTool size={18} />}
          onClick={() => handleOpenDialog('sign')}
          disabled={loading}
          sx={{ borderRadius: '10px', px: 4 }}
        >
          {isAr ? 'توقيع المراجعة' : 'Sign Audit'}
        </Button>
      )
    }
    
    // Close Audit: Signed + Close Permission
    if (status === 'signed' && hasPermission('Audits.Close')) {
      return (
        <Button
          variant='contained'
          color='error'
          startIcon={<Lock size={18} />}
          onClick={() => handleOpenDialog('close')}
          disabled={loading}
          sx={{ borderRadius: '10px', px: 4 }}
        >
          {isAr ? 'إغلاق المراجعة' : 'Close Audit'}
        </Button>
      )
    }

    return null
  }

  return (
    <Grid container spacing={0} sx={{ mb: 6 }}>
      <Grid size={{ xs: 12 }}>
        <Card sx={{ 
          border: '1px solid', 
          borderColor: 'divider',
          borderRadius: '16px',
          boxShadow: 'none',
          bgcolor: 'background.paper'
        }}>
          <CardContent sx={{ p: 4 }}>
            <Stack direction='row' justifyContent='space-between' alignItems='center' flexWrap='wrap' gap={4}>
              <Stack direction='row' alignItems='center' spacing={4}>
                <IconButton
                  onClick={() => router.back()}
                  sx={{
                    bgcolor: alpha(theme.palette.action.active, 0.05),
                    '&:hover': { bgcolor: alpha(theme.palette.action.active, 0.1) },
                    width: 48,
                    height: 48,
                    borderRadius: '12px'
                  }}
                >
                  {isAr ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
                </IconButton>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 64,
                    height: 64,
                    borderRadius: '20px',
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`
                  }}
                >
                  <ShieldCheck size={32} />
                </Box>

                <Box>
                  <Stack direction='row' alignItems='center' spacing={2} mb={0.5}>
                    <Typography variant='h4' fontWeight={800}>
                      {audit.auditNumber}
                    </Typography>
                    <Chip 
                      label={isAr ? audit.statusNameAr : audit.statusName} 
                      color={getStatusColor(audit.status) as any}
                      size='small'
                      variant='outlined'
                      sx={{ fontWeight: 600, px: 1 }}
                    />
                  </Stack>
                  
                  <Stack direction='row' alignItems='center' spacing={3} color='text.secondary'>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <ClipboardCheck size={16} />
                      <Typography variant='body2' fontWeight={500}>
                        {isAr ? audit.auditTypeNameAr : audit.auditTypeName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Building2 size={16} />
                      <Typography variant='body2' fontWeight={500}>
                        {isAr ? audit.departmentNameAr : audit.departmentName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Calendar size={16} />
                      <Typography variant='body2' fontWeight={500}>
                        {new Date(audit.auditDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              </Stack>
              
              <Box>
                {renderActions()}
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Action Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={() => !loading && setDialogOpen(false)}
        fullWidth
        maxWidth='xs'
        sx={{ '& .MuiDialog-paper': { borderRadius: '16px' } }}
      >
        <DialogTitle sx={{ p: 4, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant='h6' fontWeight={700}>
            {actionType === 'start' && (isAr ? 'بدء المراجعة' : 'Start Audit')}
            {actionType === 'sign' && (isAr ? 'توقيع المراجعة' : 'Sign Audit')}
            {actionType === 'close' && (isAr ? 'إغلاق المراجعة' : 'Close Audit')}
          </Typography>
          <IconButton onClick={() => setDialogOpen(false)} disabled={loading}>
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {actionType === 'sign' ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <Typography variant='body2' color='text.secondary' textAlign='center'>
                {isAr ? 'يرجى تقديم توقيعك لاعتماد هذه المراجعة.' : 'Please provide your signature to approve this audit.'}
              </Typography>
              <SignaturePadField value={signature} onChange={setSignature} />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 3 }}>
              <Box sx={{ p: 2, borderRadius: '50%', bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                <AlertCircle size={48} />
              </Box>
              <Typography variant='body1' fontWeight={500}>
                {actionType === 'start' && (isAr ? 'هل أنت متأكد من رغبتك في بدء هذه المراجعة؟' : 'Are you sure you want to start this audit?')}
                {actionType === 'close' && (isAr ? 'هل أنت متأكد من رغبتك في إغلاق هذه المراجعة نهائياً؟' : 'Are you sure you want to close this audit permanently?')}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {isAr ? 'لا يمكن التراجع عن هذا الإجراء.' : 'This action cannot be undone.'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={loading}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button 
            variant='contained' 
            color={actionType === 'close' ? 'error' : (actionType === 'sign' ? 'success' : 'primary')}
            onClick={handleAction}
            disabled={loading || (actionType === 'sign' && !signature)}
            startIcon={loading ? <CircularProgress size={18} color='inherit' /> : null}
            sx={{ px: 4 }}
          >
            {isAr ? 'تأكيد' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  )
}

export default AuditDetailsHeader
