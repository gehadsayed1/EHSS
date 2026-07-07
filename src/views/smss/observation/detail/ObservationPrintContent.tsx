'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { ObservationListItemDTO, AttachmentDTO } from '@/server/queries/observationQueries'

interface Props {
  observation: ObservationListItemDTO | null
  attachments?: AttachmentDTO[]
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '\u2014'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return dateStr
  }
}

function formatFileSize(bytes: number | null | undefined): string {
  if (bytes == null) return '\u2014'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function isImageFile(fileName: string | null | undefined): boolean {
  if (!fileName) return false
  const ext = fileName.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '')
}

const ObservationPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ observation, attachments, isAr, base64Logo }, ref) => {
    if (!observation) return null

    const location = isAr ? (observation.locationAr || observation.location) : (observation.location || observation.locationAr)
    const description = isAr ? (observation.descriptionAr || observation.description) : (observation.description || observation.descriptionAr)
    const correctiveAction = isAr
      ? (observation.correctiveActionAr || observation.correctiveAction)
      : (observation.correctiveAction || observation.correctiveActionAr)

    const timelineEvents: Array<{ event: string; date: string | null; desc: string }> = [
      {
        event: isAr ? 'تم إنشاء الملاحظة' : 'Observation Created',
        date: observation.createdAt,
        desc: isAr ? `تم الإنشاء بواسطة ${observation.createdByNameAr || observation.createdByName}` : `Created by ${observation.createdByName}`
      }
    ]
    if (observation.reviewedByName) {
      timelineEvents.push({
        event: isAr ? 'تمت المراجعة' : 'Reviewed',
        date: observation.updatedAt,
        desc: isAr ? `تمت المراجعة بواسطة ${observation.reviewedByName}` : `Reviewed by ${observation.reviewedByName}`
      })
    }
    if (observation.completedByName) {
      timelineEvents.push({
        event: isAr ? 'تم الإكمال' : 'Completed',
        date: observation.completedAt,
        desc: isAr ? `تم الإكمال بواسطة ${observation.completedByName}` : `Completed by ${observation.completedByName}`
      })
    }
    if (observation.closedByName) {
      timelineEvents.push({
        event: isAr ? 'تم الإغلاق' : 'Closed',
        date: observation.closedAt,
        desc: isAr ? `تم الإغلاق بواسطة ${observation.closedByName}` : `Closed by ${observation.closedByName}`
      })
    }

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
          #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 11px; vertical-align: top; }
          #pdf-root th { background-color: #f5f5f5; font-weight: 700; }
          #pdf-root td { font-weight: 400; }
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
                  {isAr ? 'تقرير ملاحظة' : 'Observation Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {observation.observationNumber}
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
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الملاحظة' : 'Observation #'}</td>
                  <td style={{ width: '25%' }}>{observation.observationNumber}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'النوع' : 'Type'}</td>
                  <td style={{ width: '25%' }}>{observation.typeName || '\u2014'}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                  <td>{observation.statusName || '\u2014'}</td>
                  <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                  <td>{location}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                  <td>{formatDate(observation.createdAt, isAr ? 'ar' : 'en')}</td>
                  <td className='label'>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</td>
                  <td>{observation.dueDate ? formatDate(observation.dueDate, isAr ? 'ar' : 'en') : '\u2014'}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'المبلغ' : 'Reported By'}</td>
                  <td>{isAr ? (observation.reporterNameAr || observation.reporterName) : observation.reporterName}</td>
                  <td className='label'>{isAr ? 'المعيّن إليه' : 'Assigned To'}</td>
                  <td>{observation.assignedToUserName || (isAr ? 'غير معين' : 'Not Assigned')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'القسم المعيّن إليه' : 'Assigned Dept.'}</td>
                  <td>{isAr
                    ? (observation.assignedToDepartmentNameAr || observation.assignedToDepartmentName || '\u2014')
                    : (observation.assignedToDepartmentName || '\u2014')}</td>
                  <td className='label'>{isAr ? 'درجة الاستعجال' : 'Urgency'}</td>
                  <td>{observation.urgency != null ? String(observation.urgency) : '\u2014'}</td>
                </tr>
              </tbody>
            </table>
            {description ? (
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الوصف' : 'Description'}</td>
                      <td style={{ fontWeight: 400 }}>{description}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            ) : null}
            {correctiveAction ? (
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الإجراء التصحيحي' : 'Corrective Action'}</td>
                      <td style={{ fontWeight: 400 }}>{correctiveAction}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            ) : null}
            {observation.reviewerNotes ? (
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظات المراجعة' : 'Reviewer Notes'}</td>
                      <td style={{ fontWeight: 400 }}>{observation.reviewerNotes}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            ) : null}
          </Box>

          {/* Section 2: Review & Completion */}
          {(observation.reviewedByName || observation.completedByName || observation.closedByName) ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'سير العمل' : 'Workflow'}
              </Typography>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'المرحلة' : 'Stage'}</th>
                    <th>{isAr ? 'المسؤول' : 'Responsible'}</th>
                    <th>{isAr ? 'التاريخ' : 'Date'}</th>
                  </tr>
                </thead>
                <tbody>
                  {observation.reviewedByName ? (
                    <tr>
                      <td style={{ fontWeight: 600 }}>{isAr ? 'المراجعة' : 'Review'}</td>
                      <td>{observation.reviewedByName}</td>
                      <td>{formatDate(observation.updatedAt, isAr ? 'ar' : 'en')}</td>
                    </tr>
                  ) : null}
                  {observation.completedByName ? (
                    <tr>
                      <td style={{ fontWeight: 600 }}>{isAr ? 'الإكمال' : 'Completion'}</td>
                      <td>{observation.completedByName}</td>
                      <td>{formatDate(observation.completedAt, isAr ? 'ar' : 'en')}</td>
                    </tr>
                  ) : null}
                  {observation.closedByName ? (
                    <tr>
                      <td style={{ fontWeight: 600 }}>{isAr ? 'الإغلاق' : 'Closure'}</td>
                      <td>{observation.closedByName}</td>
                      <td>{formatDate(observation.closedAt, isAr ? 'ar' : 'en')}</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
              {observation.completionSignature ? (
                <Box sx={{ mt: 1 }}>
                  <table>
                    <tbody>
                      <tr>
                        <td className='label' style={{ width: '25%' }}>{isAr ? 'توقيع الإكمال' : 'Completion Signature'}</td>
                        <td>
                          {observation.completionSignature?.startsWith('data:image') ? (
                            <img src={observation.completionSignature} alt='signature' style={{ maxHeight: 40 }} />
                          ) : (
                            <span>{isAr ? 'موقع' : 'Signed'}</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>
              ) : null}
            </Box>
          ) : null}

          {/* Section 3: Attachments */}
          {attachments && attachments.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'المرفقات' : 'Attachments'}
              </Typography>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'الملف' : 'File Name'}</th>
                    <th>{isAr ? 'النوع' : 'Type'}</th>
                    <th>{isAr ? 'الحجم' : 'Size'}</th>
                    <th>{isAr ? 'الرافع' : 'Uploaded By'}</th>
                    <th>{isAr ? 'تاريخ الرفع' : 'Uploaded At'}</th>
                  </tr>
                </thead>
                <tbody>
                  {attachments.map((att, i) => (
                    <tr key={att.id || i}>
                      <td style={{ fontWeight: 400 }}>{att.fileName || '\u2014'}</td>
                      <td style={{ fontWeight: 400 }}>{att.contentType || '\u2014'}</td>
                      <td style={{ fontWeight: 400 }}>{formatFileSize(att.fileSize)}</td>
                      <td style={{ fontWeight: 400 }}>{att.uploadedByName || '\u2014'}</td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(att.createdAt, isAr ? 'ar' : 'en')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attachments.filter(a => a.fileUrl && isImageFile(a.fileName)).length > 0 ? (
                <Box sx={{ mt: 1 }}>
                  {attachments.filter(a => a.fileUrl && isImageFile(a.fileName)).map((att) => (
                    <Box key={`img-${att.id}`} sx={{ mt: 1, mb: 1, textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '10px', fontWeight: 600, mb: 0.5 }}>{att.fileName}</Typography>
                      <img
                        src={att.fileUrl}
                        alt={att.fileName || 'attachment'}
                        style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain', border: '1px solid #ccc' }}
                      />
                    </Box>
                  ))}
                </Box>
              ) : null}
            </Box>
          ) : null}

          {/* Section 4: Timeline */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الجدول الزمني' : 'Timeline'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الحدث' : 'Event'}</th>
                  <th style={{ width: '30%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                  <th>{isAr ? 'الوصف' : 'Description'}</th>
                </tr>
              </thead>
              <tbody>
                {timelineEvents.map((ev, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700 }}>{ev.event}</td>
                    <td style={{ textAlign: 'center', fontWeight: 400 }}>
                      {ev.date ? formatDate(ev.date, isAr ? 'ar' : 'en') : '\u2014'}
                    </td>
                    <td style={{ fontWeight: 400 }}>{ev.desc}</td>
                  </tr>
                ))}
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
  }
)

ObservationPrintContent.displayName = 'ObservationPrintContent'

export default ObservationPrintContent
