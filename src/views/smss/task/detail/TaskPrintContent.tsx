'use client'

import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'

import type { TaskListItemDTO, AttachmentDTO } from '@/server/queries/taskQueries'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate, printFormatFileSize } from '@/utils/print/formatDate'

interface Props {
  task: TaskListItemDTO | null
  attachments?: AttachmentDTO[]
  isAr: boolean
  base64Logo?: string
}

function isImageFile(fileName: string | null | undefined): boolean {
  if (!fileName) return false
  const ext = fileName.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '')
}

const PRIORITY_MAP: Record<number, string> = {
  0: 'Low',
  1: 'Medium',
  2: 'High',
  3: 'Critical'
}

const PRIORITY_MAP_AR: Record<number, string> = {
  0: 'منخفض',
  1: 'متوسط',
  2: 'عالٍ',
  3: 'حرج'
}

const TaskPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ task, attachments, isAr, base64Logo }, ref) => {
    if (!task) return null

    const title = isAr ? (task.titleAr || task.title) : (task.title || task.titleAr)
    const description = isAr ? (task.descriptionAr || task.description) : (task.description || task.descriptionAr)
    const location = isAr ? (task.locationAr || task.location) : (task.location || task.locationAr)
    const priorityLabel = isAr
      ? (PRIORITY_MAP_AR[task.priority ?? -1] || '\u2014')
      : (PRIORITY_MAP[task.priority ?? -1] || '\u2014')

    const timelineEvents: Array<{ event: string; date: string | null; desc: string }> = [
      {
        event: isAr ? 'تم إنشاء المهمة' : 'Task Created',
        date: task.createdAt,
        desc: isAr ? `تم الإنشاء بواسطة ${task.createdByNameAr || task.createdByName}` : `Created by ${task.createdByName}`
      }
    ]
    if (task.assignedToUserName) {
      timelineEvents.push({
        event: isAr ? 'تم التعيين' : 'Assigned',
        date: task.startDate,
        desc: isAr ? `تم التعيين إلى ${task.assignedToUserName}` : `Assigned to ${task.assignedToUserName}`
      })
    }
    if (task.reviewedByName) {
      timelineEvents.push({
        event: isAr ? 'تمت المراجعة' : 'Reviewed',
        date: task.updatedAt,
        desc: isAr ? `تمت المراجعة بواسطة ${task.reviewedByName}` : `Reviewed by ${task.reviewedByName}`
      })
    }
    if (task.completedByName) {
      timelineEvents.push({
        event: isAr ? 'تم الإكمال' : 'Completed',
        date: task.completedAt,
        desc: isAr ? `تم الإكمال بواسطة ${task.completedByName}` : `Completed by ${task.completedByName}`
      })
    }
    if (task.approvedByName) {
      timelineEvents.push({
        event: isAr ? 'تم الاعتماد' : 'Approved',
        date: task.approvedAt,
        desc: isAr ? `تم الاعتماد بواسطة ${task.approvedByName}` : `Approved by ${task.approvedByName}`
      })
    }

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير مهمة' : 'Task Report'}
        subtitle={task.taskNumber}
        isRtl={isAr}
        base64Logo={base64Logo}
      >
        {/* Section 1: Overview */}
        <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم المهمة' : 'Task #'}</td>
                <td style={{ width: '25%' }}>{task.taskNumber}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'الحالة' : 'Status'}</td>
                <td style={{ width: '25%' }}>{task.statusName || '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المصدر' : 'Source'}</td>
                <td>{task.sourceName || '\u2014'}</td>
                <td className='label'>{isAr ? 'نوع التعيين' : 'Assignment Type'}</td>
                <td>{task.assignmentType || '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الأولوية' : 'Priority'}</td>
                <td>{priorityLabel}</td>
                <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                <td>{location}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تاريخ البداية' : 'Start Date'}</td>
                <td>{printFormatDate(task.startDate, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</td>
                <td>{task.dueDate ? printFormatDate(task.dueDate, isAr ? 'ar' : 'en') : '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تم الإنشاء بواسطة' : 'Created By'}</td>
                <td>{isAr ? (task.createdByNameAr || task.createdByName) : task.createdByName}</td>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td>{printFormatDate(task.createdAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المعيّن إليه' : 'Assigned To'}</td>
                <td>{task.assignedToUserName || '\u2014'}</td>
                <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
                <td>
                  {isAr
                    ? (task.assignedToDepartmentNameAr || task.assignedToDepartmentName || '\u2014')
                    : (task.assignedToDepartmentName || '\u2014')}
                </td>
              </tr>
            </tbody>
          </table>
          {title ? (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'العنوان' : 'Title'}</td>
                    <td style={{ fontWeight: 700 }}>{title}</td>
                  </tr>
                </tbody>
              </table>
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
          {task.reviewerNotes ? (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'ملاحظات المراجعة' : 'Reviewer Notes'}</td>
                    <td style={{ fontWeight: 400 }}>{task.reviewerNotes}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          ) : null}
        </PrintSection>

        {/* Section 2: Workflow / Review & Approval */}
        {(task.reviewedByName || task.completedByName || task.approvedByName) ? (
          <PrintSection title={isAr ? 'سير العمل' : 'Workflow'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'المرحلة' : 'Stage'}</th>
                  <th>{isAr ? 'المسؤول' : 'Responsible'}</th>
                  <th>{isAr ? 'التاريخ' : 'Date'}</th>
                  <th>{isAr ? 'التوقيع' : 'Signature'}</th>
                </tr>
              </thead>
              <tbody>
                {task.reviewedByName ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{isAr ? 'المراجعة' : 'Review'}</td>
                    <td>{task.reviewedByName}</td>
                    <td>{printFormatDate(task.updatedAt, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>{isAr ? '✓' : '✓'}</td>
                  </tr>
                ) : null}
                {task.completedByName ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{isAr ? 'الإكمال' : 'Completion'}</td>
                    <td>{task.completedByName}</td>
                    <td>{printFormatDate(task.completedAt, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>
                      {task.completedBySignature?.startsWith('data:image') ? (
                        <img src={task.completedBySignature} alt='sig' style={{ maxHeight: 28 }} />
                      ) : (
                        <span>✓</span>
                      )}
                    </td>
                  </tr>
                ) : null}
                {task.approvedByName ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{isAr ? 'الاعتماد' : 'Approval'}</td>
                    <td>{task.approvedByName}</td>
                    <td>{printFormatDate(task.approvedAt, isAr ? 'ar' : 'en')}</td>
                    <td style={{ textAlign: 'center' }}>
                      {task.approvedBySignature?.startsWith('data:image') ? (
                        <img src={task.approvedBySignature} alt='sig' style={{ maxHeight: 28 }} />
                      ) : (
                        <span>✓</span>
                      )}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </PrintSection>
        ) : null}

        {/* Section 3: Performance Rating */}
        {task.rating != null ? (
          <PrintSection title={isAr ? 'تقييم الأداء' : 'Performance Rating'} isRtl={isAr}>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'التقييم' : 'Rating'}</td>
                  <td style={{ width: '25%' }}>{task.ratingName || String(task.rating)}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'النجوم' : 'Stars'}</td>
                  <td style={{ width: '25%' }}>{task.ratingStars || '\u2014'}</td>
                </tr>
                {task.ratingNotes ? (
                  <tr>
                    <td className='label'>{isAr ? 'ملاحظات التقييم' : 'Rating Notes'}</td>
                    <td colSpan={3} style={{ fontWeight: 400 }}>{task.ratingNotes}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </PrintSection>
        ) : null}

        {/* Section 4: Attachments */}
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

        {/* Section 5: Timeline */}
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

TaskPrintContent.displayName = 'TaskPrintContent'

export default TaskPrintContent
