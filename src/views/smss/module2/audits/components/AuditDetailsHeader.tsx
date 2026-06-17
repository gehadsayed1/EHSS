import React, { useState } from 'react'

import { useRouter, useParams } from 'next/navigation'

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
  Lock,
  X,
  AlertCircle
} from 'lucide-react'
import { toast } from 'react-hot-toast'

import type { AuditDataType } from '@/services/operations-safety-services/audits/types'
import { startAudit, closeAudit } from '@/services/operations-safety-services/audits'
import { useAuditDetail } from '../AuditDetailContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import {
  getAuditStatusChipColor,
  normalizeAuditStatusKey
} from '../utils/auditStatus'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'

interface AuditDetailsHeaderProps {
  audit: AuditDataType
}

const AuditDetailsHeader: React.FC<AuditDetailsHeaderProps> = ({
  audit
}) => {
  const router = useRouter()
  const { lang } = useParams()
  const theme = useTheme()
  const isAr = lang === 'ar'
  const { refreshAudit } = useAuditDetail()
  const { hasPermission } = useAppPermission()

  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'start' | 'sign' | 'close' | null>(null)
  const [signature, setSignature] = useState('')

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
      if (actionType === 'close') await closeAudit(audit.id, signature)
      await refreshAudit()
      setDialogOpen(false)

      if (actionType === 'start') {
        toast.success(isAr ? 'تم بدء المراجعة بنجاح' : 'Audit started successfully')
      } else if (actionType === 'close') {
        toast.success(isAr ? 'تم إغلاق المراجعة بنجاح' : 'Audit closed successfully')
      }
    } catch (error) {
      console.error(error)

      const fallback =
        actionType === 'start'
          ? isAr
            ? 'تعذر بدء المراجعة'
            : 'Failed to start audit'
          : isAr
              ? 'تعذر إغلاق المراجعة'
              : 'Failed to close audit'

      toast.error(getApiErrorMessage(error, fallback))
    } finally {
      setLoading(false)
    }
  }

  const renderActions = () => {
    const statusKey = normalizeAuditStatusKey(audit.status, audit.statusName)

    // Start Audit: Open (per /Audits/paged — status 1 = Open, 2 = In Progress)
    if (statusKey === 'open' && hasPermission(PERMISSIONS.AUDITS.EDIT)) {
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

    // Close Audit: Not Open and Not Closed + Close Permission
    if (statusKey !== 'open' && statusKey !== 'closed' && hasPermission(PERMISSIONS.AUDITS.CLOSE)) {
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
                      color={getAuditStatusChipColor(audit.status, audit.statusName)}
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

              <Stack direction='row' spacing={2}>
                {renderActions()}
              </Stack>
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
            {actionType === 'close' && (isAr ? 'إغلاق المراجعة' : 'Close Audit')}
          </Typography>
          <IconButton onClick={() => setDialogOpen(false)} disabled={loading}>
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {actionType === 'close' ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
              <Typography variant='body2' color='text.secondary' textAlign='center'>
                {isAr ? 'يرجى تقديم توقيعك لإغلاق واعتماد هذه المراجعة.' : 'Please provide your signature to close and approve this audit.'}
              </Typography>
              <SignaturePadField value={signature} onChange={setSignature} />
              <Typography variant='body1' fontWeight={500} mt={2}>
                {isAr ? 'هل أنت متأكد من رغبتك في إغلاق هذه المراجعة نهائياً؟' : 'Are you sure you want to close this audit permanently?'}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 3 }}>
              <Box sx={{ p: 2, borderRadius: '50%', bgcolor: alpha(theme.palette.warning.main, 0.1), color: 'warning.main' }}>
                <AlertCircle size={48} />
              </Box>
              <Typography variant='body1' fontWeight={500}>
                {isAr ? 'هل أنت متأكد من رغبتك في بدء هذه المراجعة؟' : 'Are you sure you want to start this audit?'}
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
            color={actionType === 'close' ? 'error' : 'primary'}
            onClick={handleAction}
            disabled={loading || (actionType === 'close' && !signature)}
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
