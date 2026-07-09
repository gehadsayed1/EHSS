'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

interface Props {
  data: InspectionDataType | null
  isAr: boolean
  base64Logo?: string
}

const InspectionPrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo }, ref) => {
  if (!data) return null
  const locale = isAr ? 'ar' : 'en'

  const results = data.results || []
  const compliantCount = results.filter((r) => r.isCompliant).length
  const nonCompliantCount = results.length - compliantCount

  return (
    <PrintContentWrapper
      ref={ref}
      title={isAr ? 'فحص' : 'Inspection'}
      isRtl={isAr}
      base64Logo={base64Logo}
      subtitle={data.inspectionNumber}
    >
      {/* Section 1: Overview */}
      <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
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
              <td>{printFormatDate(data.startTime, locale)}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'المنفذ' : 'Inspector'}</td>
              <td>{isAr ? (data.inspectorNameAr || data.inspectorName) : data.inspectorName || '—'}</td>
              <td className='label'>{isAr ? 'تاريخ الفحص' : 'Date'}</td>
              <td>{printFormatDate(data.scheduledDate || data.createdAt, locale)}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
              <td>{data.statusName || data.statusNameAr || '—'}</td>
              <td className='label'>{isAr ? 'توقيع المفتش' : 'Inspector Signed'}</td>
              <td>{data.isInspectorSigned ? (isAr ? 'تم التوقيع' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
            </tr>
          </tbody>
        </table>
      </PrintSection>

      {/* Section 1b: Inspector Signature */}
      <PrintSection title={isAr ? 'توقيع المفتش' : 'Inspector Signature'} isRtl={isAr}>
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
            <Typography sx={{ fontSize: '11px' }}>{printFormatDate(data.startTime, locale)}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '11px', fontWeight: 600 }}>{isAr ? 'وقت الانتهاء' : 'End Time'}</Typography>
            <Typography sx={{ fontSize: '11px' }}>{printFormatDate(data.endTime, locale)}</Typography>
          </Box>
        </Box>
      </PrintSection>

      {/* Section 2: Results */}
      <PrintSection title={isAr ? 'النتائج' : 'Results'} isRtl={isAr}>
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
      </PrintSection>

      {/* Section 3: Findings */}
      <PrintSection title={isAr ? 'الملاحظات' : 'Findings'} isRtl={isAr}>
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
                  <td style={{ textAlign: 'center' }}>{(f as any).dueDate ? printFormatDate((f as any).dueDate, locale) : '—'}</td>
                  <td>{(f as any).completionNoteAr || (f as any).completionNote || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{(f as any).completedAt ? printFormatDate((f as any).completedAt, locale) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 4: Timeline */}
      <PrintSection title={isAr ? 'الجدول الزمني' : 'Timeline'} isRtl={isAr}>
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
                  <td style={{ textAlign: 'center' }}>{printFormatDate(ev.eventDate, locale)}</td>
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
      </PrintSection>
    </PrintContentWrapper>
  )
})
InspectionPrintContent.displayName = 'InspectionPrintContent'
export default InspectionPrintContent
