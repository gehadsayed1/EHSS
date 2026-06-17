'use client'

import React, { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import { createPortal } from 'react-dom'
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, Grid, Chip } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type { Site } from '@/types/smss/companyDataModule/departmentsSitesTypes'

interface SiteViewDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  siteData: Site | null
}

const SiteViewDialog = ({ open, setOpen, siteData }: SiteViewDialogProps) => {
  function onClose() {
    setOpen(false)
  }

  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()
  const t = dictionary.module_1.departments_sites

  const [mounted, setMounted] = useState(false)
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handlePrint = async () => {
    if (!siteData) return
    const fileName = `site-${siteData.id}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const InfoRow = ({ label, value, isPrint = false }: { label: string; value: React.ReactNode; isPrint?: boolean }) => (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
        {value || '--'}
      </Typography>
    </Grid>
  )

  const DetailContent = ({ isPrint = false }) => {
    if (!siteData) return null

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
            {isRtl ? 'بيانات الموقع' : 'Site Information'}
          </Typography>

          <Grid container spacing={3}>
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'الاسم' : 'Name'}
              value={locale === 'ar' ? siteData.nameAr : siteData.name}
            />
            <InfoRow isPrint={isPrint} label={isRtl ? 'الاسم (إنجليزي)' : 'Name (EN)'} value={siteData.name} />
            <InfoRow isPrint={isPrint} label={isRtl ? 'الاسم (عربي)' : 'Name (AR)'} value={siteData.nameAr} />
            <InfoRow isPrint={isPrint} label={isRtl ? 'الموقع' : 'Location'} value={siteData.location} />
            {/* <InfoRow isPrint={isPrint} label={isRtl ? 'خط العرض' : 'Latitude'} value={siteData.latitude} />
            <InfoRow isPrint={isPrint} label={isRtl ? 'خط الطول' : 'Longitude'} value={siteData.longitude} /> */}
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'العنوان' : 'Address'}
              value={locale === 'ar' ? siteData.addressAr : siteData.address}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'عدد المستخدمين' : 'Users Count'}
              value={siteData.usersCount ?? 0}
            />
            <InfoRow
              isPrint={isPrint}
              label={isRtl ? 'تاريخ الإنشاء' : 'Created At'}
              value={
                siteData.createdAt
                  ? new Date(siteData.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')
                  : '--'
              }
            />
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الحالة' : 'Status'}
              </Typography>
              {isPrint ? (
                <Typography variant='body1' sx={{ fontWeight: 700, color: siteData.isActive ? '#2e7d32' : '#d32f2f' }}>
                  {siteData.isActive ? t.status.Active : t.status.inactive}
                </Typography>
              ) : (
                <Chip
                  label={siteData.isActive ? t.status.Active : t.status.inactive}
                  color={siteData.isActive ? 'success' : 'default'}
                  size='small'
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Grid>
          </Grid>
        </Box>
      </Box>
    )
  }

  const renderPrintableContent = () => {
    if (!siteData) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير الموقع: ${siteData.nameAr}` : `Site Report: ${siteData.name}`}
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
          <span>{isRtl ? 'تفاصيل الموقع' : 'Site Details'}</span>
          {siteData && (
            <PermissionGate permission={PERMISSIONS.SITES.VIEW}>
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
          {!siteData ? (
            <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
              {isRtl ? 'فشل تحميل بيانات الموقع' : 'Failed to load site data'}
            </Typography>
          ) : (
            <DetailContent />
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

export default SiteViewDialog
