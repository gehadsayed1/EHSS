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

import type { ExternalEntity } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface ExternalEntityViewDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  externalEntityData: ExternalEntity | null
}

const ExternalEntityViewDialog = ({ open, setOpen, externalEntityData }: ExternalEntityViewDialogProps) => {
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
    if (!externalEntityData) return
    const fileName = `entity-${externalEntityData.name}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const entityTypeMap: Record<string, string> = {
    government: dictionary['module_1'].entities.types.government,
    regulatory: dictionary['module_1'].entities.types.regulatory,
    supplier: dictionary['module_1'].entities.types.supplier,
    contractor: dictionary['module_1'].entities.types.contractor,
    consultant: dictionary['module_1'].entities.types.consultant,
    other: dictionary['module_1'].entities.types.other
  }

  const DetailContent = ({ isPrint = false }) => {
    if (!externalEntityData) return null

    const typeKey = externalEntityData.entityType?.toLowerCase()
    const translatedType = entityTypeMap[typeKey] || externalEntityData.entityType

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
            {isRtl ? 'بيانات الجهة الأساسية' : 'Entity Information'}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الاسم (إنجليزي)' : 'Name (EN)'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.name}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الاسم (عربي)' : 'Name (AR)'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.nameAr}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'نوع الجهة' : 'Entity Type'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {translatedType}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الشخص المسؤول' : 'Contact Person'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.contactPerson}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'رقم الهاتف' : 'Phone Number'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.phoneNumber}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'البريد الإلكتروني' : 'Email'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.email}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'عدد المستخدمين' : 'Users Count'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {externalEntityData.usersCount ?? 0}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الحالة' : 'Status'}
              </Typography>
              {isPrint ? (
                <Typography variant='body1' sx={{ fontWeight: 700, color: externalEntityData.isActive ? '#2e7d32' : '#d32f2f' }}>
                  {externalEntityData.isActive
                    ? (isRtl ? 'نشط' : 'Active')
                    : (isRtl ? 'غير نشط' : 'Inactive')}
                </Typography>
              ) : (
                <Chip
                  label={externalEntityData.isActive
                    ? dictionary['module_1'].entities.status.active
                    : dictionary['module_1'].entities.status.inactive}
                  color={externalEntityData.isActive ? 'success' : 'default'}
                  size='small'
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Grid>
          </Grid>
        </Box>

        {(externalEntityData.address || externalEntityData.addressAr) && (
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
              {isRtl ? 'العنوان' : 'Address'}
            </Typography>
            <Typography variant='body1' sx={{ color: isPrint ? '#000000' : 'text.primary' }}>
              {isRtl && externalEntityData.addressAr ? externalEntityData.addressAr : externalEntityData.address}
            </Typography>
          </Box>
        )}

        <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
          {isRtl ? 'معلومات إضافية' : 'Additional Information'}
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
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'المعلومة' : 'Info'}
                </TableCell>
                <TableCell sx={{ fontWeight: 800, color: isPrint ? '#000000' : 'text.primary', py: 1.5 }}>
                  {isRtl ? 'القيمة' : 'Value'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell sx={{ py: 1, fontWeight: 600, color: isPrint ? '#000000' : 'text.primary' }}>
                  {isRtl ? 'تاريخ الإنشاء' : 'Created At'}
                </TableCell>
                <TableCell sx={{ py: 1, color: isPrint ? '#000000' : 'text.secondary' }}>
                  {new Date(externalEntityData.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    )
  }

  const renderPrintableContent = () => {
    if (!externalEntityData) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير الجهة: ${externalEntityData.nameAr}` : `Entity Report: ${externalEntityData.name}`}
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
          <span>{isRtl ? 'تفاصيل الجهة' : 'Entity Details'}</span>
          {externalEntityData && (
            <PermissionGate permission={PERMISSIONS.EXTERNAL.VIEW_ONLY}>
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
          {!externalEntityData ? (
            <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
              {isRtl ? 'فشل تحميل بيانات الجهة' : 'Failed to load entity data'}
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

export default ExternalEntityViewDialog
