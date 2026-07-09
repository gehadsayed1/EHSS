'use client'

import React, { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import {
  Stack,
  IconButton,
  Typography,
  Box,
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
import { createPortal } from 'react-dom'
import { DetailPageHeader } from '@/components/detail'
import type { ThemeColor } from '@/@core/types'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import AuditPrintContent from './AuditPrintContent'

interface AuditDetailsHeaderProps {
  audit: AuditDataType
}

const AuditDetailsHeader: React.FC<AuditDetailsHeaderProps> = ({
  audit
}) => {
  const params = useParams()
  const lang = (params?.lang as string) ?? 'en'
  const theme = useTheme()
  const isAr = lang === 'ar'
  const { refreshAudit } = useAuditDetail()
  const { hasPermission } = useAppPermission()
  const auditChipColor = getAuditStatusChipColor(audit.status, audit.statusName)
  const auditStatusColor: ThemeColor = auditChipColor === 'default' ? 'secondary' : auditChipColor

  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'start' | 'sign' | 'close' | null>(null)
  const [signature, setSignature] = useState('')
  const [printReady, setPrintReady] = useState(false)

  const [mounted, setMounted] = useState(false)
  const { base64: base64Logo } = useBase64Img()
  const { printRef, isPrinting, handlePrint } = useDetailPrint({
    fileName: () => `audit-${audit?.auditNumber || 'details'}-${new Date().toISOString().split('T')[0]}.pdf`
  })
  useEffect(() => { setMounted(true); setPrintReady(true) }, [])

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

  const renderPrintableContent = () => {
    return (
      <AuditPrintContent
        ref={printRef}
        data={audit}
        isAr={lang === 'ar'}
        base64Logo={base64Logo}
      />
    )
  }

  return (
    <>
      <Box sx={{ mb: 6 }}>
        <DetailPageHeader
          title={audit.auditNumber}
          status={{ label: (isAr ? audit.statusNameAr : audit.statusName) ?? '', color: auditStatusColor }}
          icon={<ShieldCheck size={28} style={{ color: 'white' }} />}
          subtitle={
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
          }
          actions={
            <Stack direction='row' spacing={2} alignItems='center'>
              <DetailPrintButton onClick={handlePrint} loading={isPrinting} disabled={!printReady || !audit} label={isAr ? 'طباعة' : 'Print'} permission={PERMISSIONS.PRINT.ANY} />
              {renderActions()}
            </Stack>
          }
        />
      </Box>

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
      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default AuditDetailsHeader
