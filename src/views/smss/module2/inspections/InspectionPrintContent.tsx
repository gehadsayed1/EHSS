'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

interface Props {
  data: InspectionDataType | null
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

const InspectionPrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo }, ref) => {
  if (!data) return null

  const results = data.results || []
  const compliantCount = results.filter((r) => r.isCompliant).length
  const nonCompliantCount = results.length - compliantCount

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
                {isAr ? 'فحص' : 'Inspection'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.inspectionNumber}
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
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الفحص' : 'Inspection #'}</td>
                <td style={{ width: '25%' }}>{data.inspectionNumber || '—'}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'القالب' : 'Template'}</td>
                <td style={{ width: '25%' }}>{data.templateName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'قائمة الفحص' : 'Checklist'}</td>
                <td>{(data as any).checklistName || '—'}</td>
                <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                <td>{isAr ? (data.locationAr || data.location) : data.location || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
                <td>{data.departmentName || '—'}</td>
                <td className='label'>{isAr ? 'تاريخ البدء' : 'Start Time'}</td>
                <td>{formatDate(data.startTime, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المنفذ' : 'Inspector'}</td>
                <td>{isAr ? (data.inspectorNameAr || data.inspectorName) : data.inspectorName || '—'}</td>
                <td className='label'>{isAr ? 'تاريخ الفحص' : 'Date'}</td>
                <td>{formatDate(data.scheduledDate || data.createdAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{data.statusName || data.statusNameAr || '—'}</td>
                <td className='label'>{isAr ? 'توقيع المفتش' : 'Inspector Signed'}</td>
                <td>{data.isInspectorSigned ? (isAr ? 'تم التوقيع' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
              </tr>
            </tbody>
          </table>
        </Box>

        {/* Section 1b: Inspector Signature */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'توقيع المفتش' : 'Inspector Signature'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
            <Box>
              <Typography sx={{ fontSize: '11px', fontWeight: 600 }}>{isAr ? 'التوقيع' : 'Signature'}</Typography>
              {data.isInspectorSigned && data.inspectorSignature?.startsWith('data:image') ? (
                <img
                  src={data.inspectorSignature}
                  alt='Inspector Signature'
                  style={{ maxHeight: 60, maxWidth: 200, border: '1px solid #ccc', marginTop: 4 }}
                />
              ) : (
                <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لم يتم التوقيع' : 'Not signed'}</Typography>
              )}
            </Box>
            <Box>
              <Typography sx={{ fontSize: '11px', fontWeight: 600 }}>{isAr ? 'وقت البدء' : 'Start Time'}</Typography>
              <Typography sx={{ fontSize: '11px' }}>{formatDate(data.startTime, isAr ? 'ar' : 'en')}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: '11px', fontWeight: 600 }}>{isAr ? 'وقت الانتهاء' : 'End Time'}</Typography>
              <Typography sx={{ fontSize: '11px' }}>{formatDate(data.endTime, isAr ? 'ar' : 'en')}</Typography>
            </Box>
          </Box>
        </Box>

        {/* Section 2: Results */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'النتائج' : 'Results'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, mb: 2, fontSize: '11px', fontWeight: 700 }}>
            <span>{isAr ? 'الإجمالي' : 'Total'}: {results.length}</span>
            <span style={{ color: '#2e7d32' }}>{isAr ? 'المطابق' : 'Compliant'}: {compliantCount}</span>
            <span style={{ color: '#d32f2f' }}>{isAr ? 'غير مطابق' : 'Non-Compliant'}: {nonCompliantCount}</span>
          </Box>
          {results.length === 0 ? (
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد نتائج' : 'No results'}</Typography>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>{isAr ? 'البند' : 'Item'}</th>
                  <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'مطابق' : 'OK'}</th>
                  <th>{isAr ? 'ملاحظات' : 'Notes'}</th>
                  <th style={{ width: '15%', textAlign: 'center' }}>{isAr ? 'صورة' : 'Image'}</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r: any, i: number) => (
                  <tr key={r.inspectionItemId || i}>
                    <td>{(r as any).itemName || r.inspectionItemId || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{r.isCompliant ? '✓' : '✗'}</td>
                    <td>{r.noteAr || r.note || '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      {(r as any).imageUrl ? (
                        <img src={(r as any).imageUrl} style={{ maxHeight: 40, maxWidth: 60 }} alt='' />
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 3: Findings */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'الملاحظات' : 'Findings'}
          </Typography>
          {!data.findings || data.findings.length === 0 ? (
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد ملاحظات' : 'No findings'}</Typography>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الوصف' : 'Description'}</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'الخطورة' : 'Severity'}</th>
                  <th style={{ width: '14%' }}>{isAr ? 'مسند إلى' : 'Assigned To'}</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  <th>{isAr ? 'الإجراء التصحيحي' : 'Corrective Action'}</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                  <th>{isAr ? 'ملاحظات الإكمال' : 'Notes'}</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</th>
                </tr>
              </thead>
              <tbody>
                {data.findings.map((f: any) => (
                  <tr key={f.id}>
                    <td>{isAr ? (f.descriptionAr || f.description) : f.description || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{f.severity || '—'}</td>
                    <td>{f.assignedToUserName || f.assignedToDepartmentName || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{f.correctiveStatusName || '—'}</td>
                    <td>{(f as any).correctiveActionAr || (f as any).correctiveAction || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{(f as any).dueDate ? formatDate((f as any).dueDate, isAr ? 'ar' : 'en') : '—'}</td>
                    <td>{(f as any).completionNoteAr || (f as any).completionNote || '—'}</td>
                    <td style={{ textAlign: 'center' }}>{(f as any).completedAt ? formatDate((f as any).completedAt, isAr ? 'ar' : 'en') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 4: Timeline */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'الجدول الزمني' : 'Timeline'}
          </Typography>
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الحدث' : 'Event'}</th>
                <th style={{ width: '28%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                <th>{isAr ? 'المستخدم' : 'User'}</th>
                <th>{isAr ? 'الوصف' : 'Description'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).timeline?.map((ev: any, i: number) => {
                const eventType = ev.eventType || ''
                let description = ''
                if (eventType.includes('Created')) {
                  description = ev.userName || ''
                } else if (eventType.includes('Started')) {
                  description = isAr ? 'بدأ التنفيذ' : 'Execution started'
                } else if (eventType.includes('Completed')) {
                  description = isAr ? 'اكتمل التنفيذ بواسطة المفتش' : 'Execution completed by inspector'
                } else if (eventType.includes('Signed')) {
                  description = isAr ? 'تم التوقيع' : 'Signed'
                }
                return (
                  <tr key={i}>
                    <td>{eventType}</td>
                    <td style={{ textAlign: 'center' }}>{formatDate(ev.eventDate, isAr ? 'ar' : 'en')}</td>
                    <td>{ev.userName || '—'}</td>
                    <td>
                      {eventType.includes('Signed') && data.inspectorSignature?.startsWith('data:image') ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{description}</span>
                          <img
                            src={data.inspectorSignature}
                            alt='Signature'
                            style={{ maxHeight: 28, maxWidth: 80, border: '1px solid #ccc' }}
                          />
                        </Box>
                      ) : (
                        description || '—'
                      )}
                    </td>
                  </tr>
                )
              }) || (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center' }}>{isAr ? 'لا يوجد جدول زمني' : 'No timeline'}</td>
                </tr>
              )}
            </tbody>
          </table>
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
InspectionPrintContent.displayName = 'InspectionPrintContent'
export default InspectionPrintContent
