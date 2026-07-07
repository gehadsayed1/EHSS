'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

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

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch { return dateStr }
}

function formatFileSize(bytes: number | null | undefined): string {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

const EquipmentPrintContent = forwardRef<HTMLDivElement, Props>(({ data, inspections, ppms, calibrations, attachments, isAr, base64Logo }, ref) => {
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
        #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 11px; }
        #pdf-root th { background-color: #f5f5f5; font-weight: 700; }
        #pdf-root td { font-weight: 700; }
        #pdf-root .label { font-weight: 600; }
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
                {isAr ? 'معدة' : 'Equipment'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.equipmentNumber}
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
        {/* Section 1: Overview */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'نظرة عامة' : 'Overview'}
          </Typography>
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
                <td>{formatDate(data.inServiceDate, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{data.statusName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الصيانة القادمة' : 'Next PPM'}</td>
                <td>{formatDate(data.nextPpmDate, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'المعايرة القادمة' : 'Next Calibration'}</td>
                <td>{formatDate(data.nextCalibrationDate, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الفحص القادم' : 'Next Inspection'}</td>
                <td>{formatDate(data.nextInspectionDate, isAr ? 'ar' : 'en')}</td>
                <td className='label'></td>
                <td></td>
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
        </Box>

        {/* Section 2: Inspections */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'الفحوصات' : 'Inspections'}
          </Typography>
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
                    <td style={{ textAlign: 'center' }}>{formatDate(insp.inspectionDate, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>{insp.failCount > 0 ? 'FAIL' : 'PASS'} ({insp.passCount}P/{insp.failCount}F)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 3: PPMs */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'الصيانة الوقائية' : 'PPMs'}
          </Typography>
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
                    <td style={{ textAlign: 'center' }}>{formatDate(ppm.scheduledDate, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>{formatDate(ppm.completedDate, isAr ? 'ar' : 'en') || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{ppm.performedByName || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{ppm.isCompleted ? (isAr ? 'مكتمل' : 'Done') : (isAr ? 'معلق' : 'Pending')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 4: Calibrations */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'المعايرات' : 'Calibrations'}
          </Typography>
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
                    <td style={{ textAlign: 'center' }}>{formatDate(cal.calibrationDate, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>{formatDate(cal.nextCalibrationDate, isAr ? 'ar' : 'en')}</td>
                    <td>{cal.certificateNumber || '—'}</td>
                    <td>{cal.performedBy || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 5: Attachments */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'المرفقات' : 'Attachments'}
          </Typography>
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
                    <td>{formatFileSize((att as any).fileSize)}</td>
                    <td>{att.uploadedByName || '—'}</td>
                    <td>{att.description || (att as any).description || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{formatDate(att.uploadedAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>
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
})
EquipmentPrintContent.displayName = 'EquipmentPrintContent'
export default EquipmentPrintContent
