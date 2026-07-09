'use client'

import { forwardRef } from 'react'

import { Box } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

import type { TrainingCertificate } from '@/services/training/certificates'

interface Props {
  certificate: TrainingCertificate | null
  isAr: boolean
  base64Logo?: string
}

const CertificatePrintContent = forwardRef<HTMLDivElement, Props>(
  ({ certificate, isAr, base64Logo }, ref) => {
    if (!certificate) return null
    const locale = isAr ? 'ar' : 'en'

    const isExpired = certificate.expiryDate ? new Date(certificate.expiryDate) < new Date() : false
    const statusLabel = isExpired
      ? (isAr ? 'منتهية' : 'Expired')
      : (isAr ? 'سارية' : 'Valid')

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير الشهادة التدريبية' : 'Training Certificate Report'}
        isRtl={isAr}
        base64Logo={base64Logo}
        subtitle={certificate.certificateNumber || certificate.id}
      >
        {/* Section 1: Certificate Details */}
        <PrintSection title={isAr ? 'تفاصيل الشهادة' : 'Certificate Details'} isRtl={isAr}>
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
                <td>{printFormatDate(certificate.issueDate, locale)}</td>
                <td className='label'>{isAr ? 'تاريخ الانتهاء' : 'Expiry Date'}</td>
                <td>
                  {printFormatDate(certificate.expiryDate, locale)}
                  {isExpired ? ` (${isAr ? 'منتهية' : 'Expired'})` : ''}
                </td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'أُصدرت بواسطة' : 'Issued By'}</td>
                <td colSpan={3}>{certificate.issuedByName || '—'}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 2: Employee Info */}
        <PrintSection title={isAr ? 'بيانات الموظف' : 'Employee Information'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'الموظف' : 'Employee'}</td>
                <td style={{ width: '75%' }}>{certificate.employeeName?.trim() || '—'}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 3: Program Info */}
        <PrintSection title={isAr ? 'بيانات البرنامج' : 'Program Information'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'البرنامج' : 'Program'}</td>
                <td style={{ width: '75%' }}>{certificate.programName?.trim() || '—'}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 4: Attached File */}
        <PrintSection title={isAr ? 'الملف المرفق' : 'Attached File'} isRtl={isAr}>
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
        </PrintSection>

        {/* Section 5: Notes */}
        {certificate.notes ? (
          <PrintSection title={isAr ? 'ملاحظات' : 'Notes'} isRtl={isAr}>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظات' : 'Notes'}</td>
                  <td style={{ fontWeight: 400 }}>{certificate.notes}</td>
                </tr>
              </tbody>
            </table>
          </PrintSection>
        ) : null}
      </PrintContentWrapper>
    )
  }
)

CertificatePrintContent.displayName = 'CertificatePrintContent'
export default CertificatePrintContent
