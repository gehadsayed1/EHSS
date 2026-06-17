'use client'

import React, { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import { createPortal } from 'react-dom'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'

import type { Contract } from '@/types/smss/companyDataModule/contractsTypes'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface ContractViewDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  contractData: Contract | null
}

const statusMap = {
  active: { labelEn: 'Active', labelAr: 'نشط', color: 'success' as const },
  expired: { labelEn: 'Expired', labelAr: 'منتهي', color: 'error' as const },
  renewing: { labelEn: 'Under Renewal', labelAr: 'قيد التجديد', color: 'warning' as const },
  cancelled: { labelEn: 'Cancelled', labelAr: 'ملغي', color: 'default' as const }
}

const ContractViewDialog = ({ open, setOpen, contractData }: ContractViewDialogProps) => {
  function onClose() {
    setOpen(false)
  }

  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()

  const [mounted, setMounted] = useState(false)
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePrint = async () => {
    if (!contractData) return
    const fileName = `contract-${contractData.contractNumber}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const DetailContent = ({ isPrint = false }) => {
    if (!contractData) return null

    const statusKey = contractData.status.toLowerCase() as keyof typeof statusMap
    const statusInfo = statusMap[statusKey]

    return (
      <Box sx={{ width: '100%' }}>
        <Box
          sx={{
            p: 3,
            mb: 4,
            bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px'
          }}
        >
          <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
            {isRtl ? 'بيانات العقد الأساسية' : 'Contract Information'}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'رقم العقد' : 'Contract Number'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {contractData.contractNumber}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الجهة المتعاقدة' : 'Contractor'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {contractData.contractorName}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'نوع العقد' : 'Contract Type'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {locale === 'ar' ? contractData.contractTypeNameAr : contractData.contractTypeName}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ البداية' : 'Start Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(contractData.startDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ الانتهاء' : 'End Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(contractData.endDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ التجديد' : 'Renewal Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(contractData.renewalDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'قيمة العقد' : 'Contract Value'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {contractData.value} {contractData.currency}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الحالة' : 'Status'}
              </Typography>
              {isPrint ? (
                <Typography variant='body1' sx={{ fontWeight: 700, color: statusInfo?.color === 'error' ? '#d32f2f' : '#2e7d32' }}>
                  {isRtl ? statusInfo?.labelAr : statusInfo?.labelEn}
                </Typography>
              ) : (
                <Chip
                  label={isRtl ? statusInfo?.labelAr : statusInfo?.labelEn}
                  color={statusInfo?.color || 'default'}
                  size='small'
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Grid>
          </Grid>
        </Box>

        {(contractData.description || contractData.descriptionAr) && (
          <Box
            sx={{
              p: 3,
              mb: 4,
              bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
              border: isPrint ? '2px solid #1976d2' : '1px solid',
              borderColor: isPrint ? '#1976d2' : 'divider',
              borderRadius: '8px'
            }}
          >
            <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
              {isRtl ? 'الوصف' : 'Description'}
            </Typography>
            <Typography variant='body1' sx={{ color: isPrint ? '#000000' : 'text.primary' }}>
              {isRtl && contractData.descriptionAr ? contractData.descriptionAr : contractData.description}
            </Typography>
          </Box>
        )}

        {contractData.notes && (
          <Box
            sx={{
              p: 3,
              mb: 4,
              bgcolor: isPrint ? '#f8f9fa' : 'action.hover',
              border: isPrint ? '2px solid #1976d2' : '1px solid',
              borderColor: isPrint ? '#1976d2' : 'divider',
              borderRadius: '8px'
            }}
          >
            <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
              {isRtl ? 'ملاحظات' : 'Notes'}
            </Typography>
            <Typography variant='body1' sx={{ color: isPrint ? '#000000' : 'text.primary' }}>
              {contractData.notes}
            </Typography>
          </Box>
        )}

        <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
          {isRtl ? 'تفاصيل العقد الزمنية' : 'Contract Timeline'}
        </Typography>

        <TableContainer
          component={Box}
          sx={{
            border: isPrint ? '2px solid #1976d2' : '1px solid',
            borderColor: isPrint ? '#1976d2' : 'divider',
            borderRadius: '8px',
            overflow: 'hidden'
          }}
        >
          <Table size='small'>
            <TableHead sx={{ bgcolor: isPrint ? '#f4f6f9' : 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>#</TableCell>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'الحدث' : 'Event'}
                </TableCell>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'التاريخ' : 'Date'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[
                { label: isRtl ? 'تاريخ البداية' : 'Start Date', date: contractData.startDate },
                { label: isRtl ? 'تاريخ التجديد' : 'Renewal Date', date: contractData.renewalDate },
                { label: isRtl ? 'تاريخ الانتهاء' : 'End Date', date: contractData.endDate }
              ].map((event, index) => (
                <TableRow key={index} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell sx={{ py: 1, color: isPrint ? '#000000' : 'text.secondary' }}>{index + 1}</TableCell>
                  <TableCell sx={{ py: 1, fontWeight: 600, color: isPrint ? '#000000' : 'text.primary' }}>
                    {event.label}
                  </TableCell>
                  <TableCell sx={{ py: 1, color: isPrint ? '#000000' : 'text.secondary' }}>
                    {new Date(event.date).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    )
  }

  const renderPrintableContent = () => {
    if (!contractData) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير العقد: ${contractData.contractNumber}` : `Contract Report: ${contractData.contractNumber}`}
      >
        <DetailContent isPrint={true} />
      </GlobalPrintWithHeader>
    )
  }

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth='lg'
        fullWidth
        dir={isRtl ? 'rtl' : 'ltr'}
        PaperProps={{ sx: { minHeight: '400px' } }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 700,
            fontSize: '18px',
            px: 3,
            pt: 2.5
          }}
        >
          <span>{isRtl ? 'تفاصيل العقد' : 'Contract Details'}</span>
          {contractData && (
            <PermissionGate permission={PERMISSIONS.CONTRACTS.VIEW}>
              <Button
                variant='contained'
                color='primary'
                size='small'
                onClick={handlePrint}
                startIcon={<i className='ri-printer-line' />}
              >
                {dictionary.shared?.Print || 'Print'}
              </Button>
            </PermissionGate>
          )}
        </DialogTitle>

        <DialogContent dividers sx={{ maxHeight: '500px', overflow: 'auto', p: 3 }}>
          {!contractData ? (
            <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
              {isRtl ? 'فشل تحميل بيانات العقد' : 'Failed to load contract data'}
            </Typography>
          ) : (
            <DetailContent isPrint={false} />
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, px: 3 }}>
          <Button variant='outlined' color='secondary' onClick={onClose}>
            {dictionary.shared?.Cancel || 'Cancel'}
          </Button>
        </DialogActions>
      </Dialog>

      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default ContractViewDialog
