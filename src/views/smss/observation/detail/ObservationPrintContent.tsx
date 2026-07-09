'use client'

import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'

import type { ObservationListItemDTO, AttachmentDTO } from '@/server/queries/observationQueries'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import PrintSignature from '@/components/shared/PrintSignature'
import { printFormatDate, printFormatFileSize } from '@/utils/print/formatDate'

interface Props {
  observation: ObservationListItemDTO | null
  attachments?: AttachmentDTO[]
  isAr: boolean
  base64Logo?: string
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
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير ملاحظة' : 'Observation Report'}
        subtitle={observation.observationNumber}
        isRtl={isAr}
        base64Logo={base64Logo}
      >
        {/* Section 1: Overview */}
        <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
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
                <td className='label'>{isAr ? 'تاريخ الإبلاغ' : 'Reported At'}</td>
                <td>{printFormatDate(observation.reportedAt || observation.createdAt, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</td>
                <td>{observation.dueDate ? printFormatDate(observation.dueDate, isAr ? 'ar' : 'en') : '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المبلغ' : 'Reported By'}</td>
                <td>{isAr ? (observation.reporterNameAr || observation.reporterName) : observation.reporterName}</td>
                <td className='label'>{isAr ? 'المعيّن إليه' : 'Assigned To'}</td>
                <td>{observation.assignedToUserName || (isAr ? 'غير معين' : 'Not Assigned')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'نوع التعيين' : 'Assignment Type'}</td>
                <td>{observation.assignmentType || '\u2014'}</td>
                <td className='label'>{isAr ? 'مستوى الاستعجال' : 'Urgency'}</td>
                <td>{observation.urgencyName || String(observation.urgency ?? '\u2014')}</td>
              </tr>
              {observation.isOverdue != null ? (
                <tr>
                  <td className='label'>{isAr ? 'متأخر' : 'Overdue'}</td>
                  <td style={{ color: observation.isOverdue ? '#d32f2f' : 'inherit', fontWeight: 700 }}>
                    {observation.isOverdue ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                    {observation.daysRemaining != null ? ` (${observation.daysRemaining} ${isAr ? 'يوم' : 'days'})` : ''}
                  </td>
                  <td className='label'></td>
                  <td></td>
                </tr>
              ) : null}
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
          {observation.reporterSignature ? (
            <Box sx={{ mt: 2 }}>
              <PrintSignature
                role={isAr ? 'توقيع المبلغ' : 'Reporter Signature'}
                signatureSrc={observation.reporterSignature}
                isSigned={true}
                date={printFormatDate(observation.reportedAt || observation.createdAt, isAr ? 'ar' : 'en')}
                isRtl={isAr}
              />
            </Box>
          ) : null}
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
          {observation.actionNote ? (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظة الإجراء' : 'Action Note'}</td>
                    <td style={{ fontWeight: 400 }}>{observation.actionNote}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          ) : null}
        </PrintSection>

        {/* Section 2: Review & Completion */}
        {(observation.reviewedByName || observation.completedByName || observation.closedByName) ? (
          <PrintSection title={isAr ? 'سير العمل' : 'Workflow'} isRtl={isAr}>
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
                    <td>{printFormatDate(observation.reviewedAt || observation.updatedAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ) : null}
                {observation.completedByName ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{isAr ? 'الإكمال' : 'Completion'}</td>
                    <td>{observation.completedByName}</td>
                    <td>{printFormatDate(observation.completedAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ) : null}
                {observation.closedByName ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{isAr ? 'الإغلاق' : 'Closure'}</td>
                    <td>{observation.closedByName}</td>
                    <td>{printFormatDate(observation.closedAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
            {observation.completionSignature ? (
              <Box sx={{ mt: 2 }}>
                <PrintSignature
                  role={isAr ? 'توقيع الإكمال' : 'Completion Signature'}
                  signatureSrc={observation.completionSignature}
                  isSigned={true}
                  date={printFormatDate(observation.completedAt, isAr ? 'ar' : 'en')}
                  isRtl={isAr}
                />
              </Box>
            ) : null}
          </PrintSection>
        ) : null}

        {/* Section 3: Attachments */}
        {attachments && attachments.length > 0 ? (
          <PrintSection title={isAr ? 'المرفقات' : 'Attachments'} isRtl={isAr}>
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
                    <td style={{ fontWeight: 400 }}>{printFormatFileSize(att.fileSize)}</td>
                    <td style={{ fontWeight: 400 }}>{att.uploadedByName || '\u2014'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(att.createdAt, isAr ? 'ar' : 'en')}</td>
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
          </PrintSection>
        ) : null}

        {/* Section 4: Timeline */}
        <PrintSection title={isAr ? 'الجدول الزمني' : 'Timeline'} isRtl={isAr}>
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
                    {ev.date ? printFormatDate(ev.date, isAr ? 'ar' : 'en') : '\u2014'}
                  </td>
                  <td style={{ fontWeight: 400 }}>{ev.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

ObservationPrintContent.displayName = 'ObservationPrintContent'

export default ObservationPrintContent
