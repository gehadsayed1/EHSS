'use client'

import { useEffect, useState, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { createPortal } from 'react-dom'
import {
  Box,
  Button,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { licenseService } from '@/services/(companyDataModule)/licenseService'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import GlobalPrintWithHeader from '@/views/smss/module1/GlobalPrintWithHeader'

import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface LicenseViewPageProps {
  licenseId: string
}

const statusMap = {
  active: { labelEn: 'Active', labelAr: 'نشط', color: 'success' as const },
  expired: { labelEn: 'Expired', labelAr: 'منتهي', color: 'error' as const },
  pending: { labelEn: 'Pending', labelAr: 'قيد الانتظار', color: 'warning' as const },
  cancelled: { labelEn: 'Cancelled', labelAr: 'ملغي', color: 'default' as const }
}

const LicenseViewPage = ({ licenseId }: LicenseViewPageProps) => {
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'
  const dictionary = useDictionary()

  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [license, setLicense] = useState<LicenseDataType | null>(null)
  const printRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchData = async (id: string) => {
      setLoading(true)

      try {
        const data = await licenseService.getLicenseById(id)

        setLicense(data)
      } catch (error) {
        console.error('Failed to fetch license', error)
      } finally {
        setLoading(false)
      }
    }

    if (licenseId) {
      fetchData(licenseId)
    }
  }, [licenseId])

  useEffect(() => {
    if (license) {
      document.title = license.licenseNumber || 'License'
    }

    return () => {
      document.title = 'SSMS'
    }
  }, [license])

  const handlePrint = async () => {
    if (!license) return
    const fileName = `license-${license.licenseNumber}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const DetailContent = ({ isPrint = false }) => {
    if (!license) return null

    const statusKey = license.status.toLowerCase() as keyof typeof statusMap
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
            {isRtl ? 'بيانات الترخيص الأساسية' : 'License Information'}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'رقم الترخيص' : 'License Number'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {license.licenseNumber}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'نوع الترخيص' : 'License Type'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {locale === 'ar' ? license.licenseTypeNameAr : license.licenseTypeName}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'جهة الإصدار' : 'Issuing Authority'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {license.issuingAuthorityName}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ الإصدار' : 'Issue Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(license.issueDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ الانتهاء' : 'Expiry Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(license.expiryDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ التجديد' : 'Renewal Date'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(license.renewalDate).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'الحالة' : 'Status'}
              </Typography>
              {isPrint ? (
                <Typography
                  variant='body1'
                  sx={{ fontWeight: 700, color: statusInfo?.color === 'error' ? '#d32f2f' : '#2e7d32' }}
                >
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
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'عدد المرفقات' : 'Attachments Count'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {license.attachmentsCount || 0}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تاريخ الإنشاء' : 'Created At'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {new Date(license.createdAt).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Typography variant='caption' color='textSecondary' sx={{ display: 'block', mb: 0.5 }}>
                {isRtl ? 'تم الإنشاء بواسطة' : 'Created By'}
              </Typography>
              <Typography variant='body1' sx={{ fontWeight: 700, color: isPrint ? '#000000' : 'text.primary' }}>
                {license.createdByName}
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {license.notes && (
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
              {license.notes}
            </Typography>
          </Box>
        )}

        <Typography variant='h6' sx={{ fontWeight: 800, mb: 2, color: isPrint ? '#1976d2' : 'primary.main' }}>
          {isRtl ? 'تفاصيل الترخيص' : 'License Details Timeline'}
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
                { label: isRtl ? 'تاريخ الإصدار' : 'Issue Date', date: license.issueDate },
                { label: isRtl ? 'تاريخ التجديد' : 'Renewal Date', date: license.renewalDate },
                { label: isRtl ? 'تاريخ الانتهاء' : 'Expiry Date', date: license.expiryDate }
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
    if (!license) return null

    return (
      <GlobalPrintWithHeader
        ref={printRef}
        isRtl={isRtl}
        title={isRtl ? `تقرير الترخيص: ${license.licenseNumber}` : `License Report: ${license.licenseNumber}`}
      >
        <DetailContent isPrint={true} />
      </GlobalPrintWithHeader>
    )
  }

  return (
    <>
      <Box className='flex bs-full justify-center'>
        <Box
          className='flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]'
          sx={{ minHeight: '100vh' }}
        >
          <Box className='flex flex-col w-full'>
            <Box className='px-8 py-4 bg-[var(--mui-palette-primary-lighterOpacity)]'>
              <Box className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
                <Box className='flex items-center gap-4'>
                  <Button
                    variant='outlined'
                    color='secondary'
                    startIcon={<i className='ri-arrow-left-line' />}
                    onClick={() => router.back()}
                  >
                    {dictionary.shared?.back || 'Back'}
                  </Button>
                  <Typography className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                    {license?.licenseNumber || 'License'}
                  </Typography>
                </Box>
                <Box className='flex gap-4'>
                  {license && (
                    <PermissionGate permission={PERMISSIONS.LICENSES.VIEW}>
                      <Button
                        onClick={handlePrint}
                        variant='contained'
                        color='secondary'
                        startIcon={<i className='ri-printer-line' />}
                      >
                        {dictionary.shared?.Print || 'Print'}
                      </Button>
                    </PermissionGate>
                  )}
                </Box>
              </Box>
            </Box>

            <Box className='p-6 flex-1 w-full'>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      border: '3px solid',
                      borderColor: 'primary.main',
                      borderTopColor: 'transparent',
                      animation: 'spin 0.8s linear infinite',
                      '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                    }}
                  />
                  <Typography variant='body2' color='text.secondary' sx={{ ml: 2 }}>
                    {dictionary.shared?.Loading}
                  </Typography>
                </Box>
              ) : !license ? (
                <Typography color='textSecondary' align='center' sx={{ py: 5 }}>
                  {isRtl ? 'فشل تحميل بيانات الترخيص' : 'Failed to load license data'}
                </Typography>
              ) : (
                <DetailContent isPrint={false} />
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {mounted && createPortal(renderPrintableContent(), document.body)}
    </>
  )
}

export default LicenseViewPage
