'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate, printFormatFileSize } from '@/utils/print/formatDate'

import type { EquipmentDTO, InspectionDTO, PPMDTO, CalibrationDTO, AttachmentDTO } from '@/types/equipment'

interface Props {
  data: EquipmentDTO
  inspections: InspectionDTO[]
  ppms: PPMDTO[]
  calibrations: CalibrationDTO[]
  attachments: AttachmentDTO[]
  isAr: boolean
  base64Logo?: string
}

const EquipmentPrintContent = forwardRef<HTMLDivElement, Props>(({ data, inspections, ppms, calibrations, attachments, isAr, base64Logo }, ref) => {
  const locale = isAr ? 'ar' : 'en'
  return (
    <PrintContentWrapper
      ref={ref}
      title={isAr ? 'معدة' : 'Equipment'}
      isRtl={isAr}
      base64Logo={base64Logo}
      subtitle={data.equipmentNumber}
    >
      {/* Section 1: Overview */}
      <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
        <table>
          <tbody>
            <tr>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم المعدة' : 'Equipment #'}</td>
              <td style={{ width: '25%' }}>{data.equipmentNumber || '—'}</td>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'الاسم' : 'Name'}</td>
              <td style={{ width: '25%' }}>{isAr ? (data.nameAr || data.name) : data.name}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'النوع' : 'Type'}</td>
              <td>{isAr ? (data.equipmentTypeNameAr || data.equipmentTypeName || '—') : (data.equipmentTypeName || '—')}</td>
              <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
              <td>{data.departmentName || '—'}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
              <td>{isAr ? (data.locationAr || data.location) : data.location || '—'}</td>
              <td className='label'>{isAr ? 'الصانع' : 'Manufacturer'}</td>
              <td>{data.manufacturer || '—'}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الموديل' : 'Model'}</td>
              <td>{data.model || '—'}</td>
              <td className='label'>{isAr ? 'الرقم التسلسلي' : 'Serial #'}</td>
              <td>{data.serialNumber || '—'}</td>
            </tr>
              <tr>
                <td className='label'>{isAr ? 'تاريخ التشغيل' : 'In-Service Date'}</td>
                <td>{printFormatDate(data.inServiceDate, locale)}</td>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{data.statusName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تحت الضمان' : 'Under Warranty'}</td>
                <td>{data.isUnderWarranty ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td>{printFormatDate(data.createdAt, locale)}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'آخر صيانة' : 'Last PPM'}</td>
                <td>{printFormatDate(data.lastPpmDate, locale)}</td>
                <td className='label'>{isAr ? 'الصيانة القادمة' : 'Next PPM'}</td>
                <td>{printFormatDate(data.nextPpmDate, locale)}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'آخر معايرة' : 'Last Calibration'}</td>
                <td>{printFormatDate(data.lastCalibrationDate, locale)}</td>
                <td className='label'>{isAr ? 'المعايرة القادمة' : 'Next Calibration'}</td>
                <td>{printFormatDate(data.nextCalibrationDate, locale)}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'آخر فحص' : 'Last Inspection'}</td>
                <td>{printFormatDate(data.lastInspectionDate, locale)}</td>
                <td className='label'>{isAr ? 'الفحص القادم' : 'Next Inspection'}</td>
                <td>{printFormatDate(data.nextInspectionDate, locale)}</td>
              </tr>
          </tbody>
        </table>
        {(data.notes || data.notesAr) && (
          <Box sx={{ mt: 1 }}>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظات' : 'Notes'}</td>
                  <td>{isAr ? (data.notesAr || data.notes) : data.notes}</td>
                </tr>
              </tbody>
            </table>
          </Box>
        )}
      </PrintSection>

      {/* Section 2: Inspections */}
      <PrintSection title={isAr ? 'الفحوصات' : 'Inspections'} isRtl={isAr}>
        {inspections.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد فحوصات' : 'No inspections'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'رقم الفحص' : 'Insp. #'}</th>
                <th>{isAr ? 'قائمة الفحص' : 'Checklist'}</th>
                <th>{isAr ? 'المنفذ' : 'Inspector'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'النتيجة' : 'Result'}</th>
              </tr>
            </thead>
            <tbody>
              {inspections.map((insp: any) => (
                <tr key={insp.id}>
                  <td>{insp.inspectionNumber}</td>
                  <td>{insp.checklistName || '—'}</td>
                  <td>{insp.inspectorName || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(insp.inspectionDate, locale)}</td>
                  <td style={{ textAlign: 'center' }}>{insp.failCount > 0 ? 'FAIL' : 'PASS'} ({insp.passCount}P/{insp.failCount}F)</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 3: PPMs */}
      <PrintSection title={isAr ? 'الصيانة الوقائية' : 'PPMs'} isRtl={isAr}>
        {ppms.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد صيانة' : 'No PPMs'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الرقم' : 'PPM #'}</th>
                <th>{isAr ? 'النوع' : 'Type'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'المجدول' : 'Scheduled'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'مكتمل' : 'Completed'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'المنفذ' : 'Performed By'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {ppms.map((ppm: any) => (
                <tr key={ppm.id}>
                  <td>{ppm.ppmNumber}</td>
                  <td>{ppm.typeName ?? String(ppm.type)}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(ppm.scheduledDate, locale)}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(ppm.completedDate, locale) || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{ppm.performedByName || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{ppm.isCompleted ? (isAr ? 'مكتمل' : 'Done') : (isAr ? 'معلق' : 'Pending')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 4: Calibrations */}
      <PrintSection title={isAr ? 'المعايرات' : 'Calibrations'} isRtl={isAr}>
        {calibrations.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد معايرات' : 'No calibrations'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'رقم المعايرة' : 'Cal. #'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'التاريخ القادم' : 'Next Date'}</th>
                <th>{isAr ? 'الشهادة' : 'Certificate'}</th>
                <th>{isAr ? 'المنفذ' : 'Performed By'}</th>
              </tr>
            </thead>
            <tbody>
              {calibrations.map((cal: any) => (
                <tr key={cal.id}>
                  <td>{cal.calibrationNumber}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(cal.calibrationDate, locale)}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(cal.nextCalibrationDate, locale)}</td>
                  <td>{cal.certificateNumber || '—'}</td>
                  <td>{cal.performedBy || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 5: Attachments */}
      <PrintSection title={isAr ? 'المرفقات' : 'Attachments'} isRtl={isAr}>
        {attachments.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد مرفقات' : 'No attachments'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الملف' : 'File'}</th>
                <th>{isAr ? 'النوع' : 'Type'}</th>
                <th>{isAr ? 'الحجم' : 'Size'}</th>
                <th>{isAr ? 'الرافع' : 'Uploaded By'}</th>
                <th>{isAr ? 'الوصف' : 'Description'}</th>
                <th style={{ textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
              </tr>
            </thead>
            <tbody>
              {attachments.map((att: any) => (
                <tr key={att.id}>
                  <td>{att.fileName}</td>
                  <td>{att.fileType || '—'}</td>
                  <td>{printFormatFileSize((att as any).fileSize)}</td>
                  <td>{att.uploadedByName || '—'}</td>
                  <td>{att.description || (att as any).description || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{printFormatDate(att.uploadedAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>
    </PrintContentWrapper>
  )
})
EquipmentPrintContent.displayName = 'EquipmentPrintContent'
export default EquipmentPrintContent
