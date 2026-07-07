'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { TrainingCertificate } from '@/services/training/certificates'

interface Props {
  certificate: TrainingCertificate | null
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  } catch {
    return dateStr
  }
}

const CertificatePrintContent = forwardRef<HTMLDivElement, Props>(
  ({ certificate, isAr, base64Logo }, ref) => {
    if (!certificate) return null

    const isExpired = certificate.expiryDate ? new Date(certificate.expiryDate) < new Date() : false
    const statusLabel = isExpired
      ? (isAr ? 'منتهية' : 'Expired')
      : (isAr ? 'سارية' : 'Valid')

    return (
      <Box
        ref={ref}
        id='pdf-root'
        dir={isAr ? 'rtl' : 'ltr'}
        sx={{
          position: 'fixed', left: '-10000px', top: 0,
          width: '210mm', minHeight: '297mm',
          bgcolor: '#ffffff', color: '#000000',
          px: 8, py: 6, zIndex: -1, overflow: 'visible',
          '& *': {
            color: '#000000 !important',
            borderRadius: '0 !important',
            letterSpacing: '0 !important',
            wordSpacing: 'normal !important',
            textRendering: 'optimizeLegibility !important',
            fontFamily: "'Cairo', 'Arial', sans-serif !important",
            boxSizing: 'border-box'
          }
        }}
      >
        <style>{`
          #pdf-root * { color: #000000 !important; }
          #pdf-root .prevent-split { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root table { page-break-inside: auto; width: 100%; border-collapse: collapse; }
          #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: ${isAr ? 'right' : 'left'}; font-size: 11px; vertical-align: top; }
          #pdf-root th { background-color: #f5f5f5; font-weight: 700; }
          #pdf-root td { font-weight: 700; }
          #pdf-root .label { font-weight: 600; background-color: #fafafa; }
          #pdf-root tr { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root thead { display: table-header-group; }
          @page { margin: 15mm; size: A4; }
        `}</style>

        {/* HEADER */}
        <Box data-pdf-header sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 42, width: 'auto' }} />}
              <Box sx={{ width: '1px', height: 38, bgcolor: '#ccc', mx: 1 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '15px' }}>
                  {isAr ? 'تقرير الشهادة التدريبية' : 'Training Certificate Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {certificate.certificateNumber || certificate.id}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isAr ? 'row' : 'row-reverse' }}>
              <Box sx={{ textAlign: isAr ? 'left' : 'right' }}>
                <Typography sx={{ fontWeight: 900, fontSize: '14px' }}>EHSS</Typography>
                <Typography sx={{ fontSize: '8px' }}>{isAr ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}</Typography>
              </Box>
              <Box sx={{ width: '1px', height: 36, bgcolor: '#ccc', mx: 1 }} />
              <img src='/images/logos/SSMS_Logo.png' alt='SSMS' style={{ height: 36, width: 'auto' }} />
            </Box>
          </Box>
          <Divider sx={{ borderBottomWidth: 2, borderColor: '#333 !important', mb: 3 }} />
        </Box>

        {/* CONTENT */}
        <Box data-pdf-content>
          {/* Section 1: Certificate Details */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'تفاصيل الشهادة' : 'Certificate Details'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الشهادة' : 'Certificate #'}</td>
                  <td style={{ width: '25%' }}>{certificate.certificateNumber || '—'}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'الحالة' : 'Status'}</td>
                  <td style={{ width: '25%' }}>{statusLabel}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'تاريخ الإصدار' : 'Issue Date'}</td>
                  <td>{formatDate(certificate.issueDate, isAr ? 'ar' : 'en')}</td>
                  <td className='label'>{isAr ? 'تاريخ الانتهاء' : 'Expiry Date'}</td>
                  <td>
                    {formatDate(certificate.expiryDate, isAr ? 'ar' : 'en')}
                    {isExpired ? ` (${isAr ? 'منتهية' : 'Expired'})` : ''}
                  </td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'أُصدرت بواسطة' : 'Issued By'}</td>
                  <td colSpan={3}>{certificate.issuedByName || '—'}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 2: Employee Info */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'بيانات الموظف' : 'Employee Information'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'الموظف' : 'Employee'}</td>
                  <td style={{ width: '75%' }}>{certificate.employeeName?.trim() || '—'}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 3: Program Info */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'بيانات البرنامج' : 'Program Information'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'البرنامج' : 'Program'}</td>
                  <td style={{ width: '75%' }}>{certificate.programName?.trim() || '—'}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 4: Attached File */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الملف المرفق' : 'Attached File'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'الملف' : 'File'}</td>
                  <td style={{ width: '75%' }}>
                    {certificate.fileUrl
                      ? (certificate.fileName || (isAr ? 'ملف متاح' : 'File available'))
                      : (isAr ? 'لا يوجد ملف' : 'No file')}
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 5: Notes */}
          {certificate.notes ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'ملاحظات' : 'Notes'}
              </Typography>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظات' : 'Notes'}</td>
                    <td style={{ fontWeight: 400 }}>{certificate.notes}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          ) : null}
        </Box>

        {/* FOOTER */}
        <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #ccc' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
            <span>{isAr ? 'تم إنشاؤه بواسطة نظام EHSS' : 'Generated by EHSS System'}</span>
            <span>{isAr ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</span>
          </Box>
        </Box>
      </Box>
    )
  }
)

CertificatePrintContent.displayName = 'CertificatePrintContent'
export default CertificatePrintContent
