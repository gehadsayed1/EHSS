import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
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
  AlertCircle,
  Printer,
  FileDown
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdf } from '@/utils/exportToPdf'
import AuditReportTemplate from '@/components/reports/AuditReportTemplate'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { AuditDataType } from '@/services/operations-safety-services/audits/types'
import { startAudit, signAudit, closeAudit } from '@/services/operations-safety-services/audits'
import { useAuditDetail } from '../AuditDetailContext'
import { useAppPermission } from '@/hooks/usePermissions'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import {
  getAuditStatusChipColor,
  normalizeAuditStatusKey
} from '../utils/auditStatus'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'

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
  const { refreshAudit, findings } = useAuditDetail()
  const { hasPermission } = useAppPermission()
  
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'start' | 'sign' | 'close' | null>(null)
  const [signature, setSignature] = useState('')
  const [exportingPdf, setExportingPdf] = useState(false)
  const [openPrintModal, setOpenPrintModal] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  
  const reportRef = useRef<HTMLDivElement>(null)
  const dictionary = useDictionary()

  useEffect(() => {
    setIsMounted(true)
  }, [])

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

      if (actionType === 'start') {
        toast.success(isAr ? 'تم بدء المراجعة بنجاح' : 'Audit started successfully')
      } else if (actionType === 'sign') {
        toast.success(isAr ? 'تم توقيع المراجعة بنجاح' : 'Audit signed successfully')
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
          : actionType === 'sign'
            ? isAr
              ? 'تعذر توقيع المراجعة'
              : 'Failed to sign audit'
            : isAr
              ? 'تعذر إغلاق المراجعة'
              : 'Failed to close audit'

      toast.error(getApiErrorMessage(error, fallback))
    } finally {
      setLoading(false)
    }
  }

  const handleExportPdf = async () => {
    try {
      setExportingPdf(true)
      await exportToPdf('audit-report-root', `Audit-${audit.auditNumber}.pdf`)
      toast.success(dictionary['shared']?.ExportSuccess || 'Exported successfully')
    } catch (err) {
      console.error(err)
      toast.error(dictionary['shared']?.ExportError || 'Failed to export')
    } finally {
      setExportingPdf(false)
    }
  }

  const renderActions = () => {
    const statusKey = normalizeAuditStatusKey(audit.status, audit.statusName)

    // Start Audit: Open (per /Audits/paged — status 1 = Open, 2 = In Progress)
    if (statusKey === 'open' && hasPermission('Audits.Edit')) {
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
    if (statusKey === 'completed' && hasPermission('Audits.Approve')) {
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
    if (statusKey === 'signed' && hasPermission('Audits.Close')) {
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
                <Button
                  variant='outlined'
                  color='secondary'
                  startIcon={exportingPdf ? <CircularProgress size={18} /> : <FileDown size={18} />}
                  onClick={handleExportPdf}
                  disabled={exportingPdf || loading}
                  sx={{ borderRadius: '10px' }}
                >
                  {isAr ? 'تصدير PDF' : 'Export PDF'}
                </Button>
                <Button
                  variant='outlined'
                  color='info'
                  startIcon={<Printer size={18} />}
                  onClick={() => setOpenPrintModal(true)}
                  disabled={loading}
                  sx={{ borderRadius: '10px' }}
                >
                  {isAr ? 'طباعة' : 'Print'}
                </Button>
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

      {/* Print Modal */}
      <PrintTableModal
        open={openPrintModal}
        setOpen={setOpenPrintModal}
        onClose={() => setOpenPrintModal(false)}
        tableRef={reportRef}
      />

      {/* Hidden Container for PDF Capture & Printing */}
      {isMounted && createPortal(
        <Box sx={{ position: 'absolute', left: '-10000px', top: 0, zIndex: -1 }}>
          <div ref={reportRef}>
            <AuditReportTemplate 
              data={audit} 
              findings={findings} 
              locale={langValue} 
            />
          </div>
        </Box>,
        document.body
      )}
    </Grid>
  )
}

export default AuditDetailsHeader
