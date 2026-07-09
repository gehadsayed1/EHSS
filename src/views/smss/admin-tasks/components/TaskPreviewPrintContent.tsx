'use client'

import { forwardRef } from 'react'

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'
import { getSourceTypeLabel, getSourceTypeLabelAr, getStatusLabel } from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

interface Props {
  row: UnifiedTaskItemDTO
  isAr: boolean
  base64Logo?: string
}

const TaskPreviewPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ row, isAr, base64Logo }, ref) => {
    const sourceLabel = isAr ? getSourceTypeLabelAr(row.sourceType) : getSourceTypeLabel(row.sourceType)
    const statusLabel = isAr ? row.statusAr : getStatusLabel(row.status)

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تفاصيل المهمة' : 'Task Details'}
        subtitle={row.taskNumber || row.taskId}
        isRtl={isAr}
        base64Logo={base64Logo}
      >
        {/* Section 1: Task Information */}
        <PrintSection title={isAr ? 'معلومات المهمة' : 'Task Information'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'العنوان' : 'Title'}</td>
                <td style={{ width: '25%' }}>{isAr ? (row.titleAr || row.title) : row.title}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم المهمة' : 'Task #'}</td>
                <td style={{ width: '25%' }}>{row.taskNumber || '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'رقم المصدر' : 'Source #'}</td>
                <td>{row.sourceNumber}</td>
                <td className='label'>{isAr ? 'نوع المصدر' : 'Source Type'}</td>
                <td>{sourceLabel}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{statusLabel}</td>
                <td className='label'>{isAr ? 'دوري' : 'My Role'}</td>
                <td>{row.myRole || '\u2014'}</td>
              </tr>
              {row.priority != null && (
                <tr>
                  <td className='label'>{isAr ? 'الأولوية' : 'Priority'}</td>
                  <td colSpan={3}>{String(row.priority)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </PrintSection>

        {/* Section 2: Assignment */}
        <PrintSection title={isAr ? 'الإسناد' : 'Assignment'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'المسند إليه' : 'Assigned To'}</td>
                <td style={{ width: '25%' }}>{row.assignedToUserName || '\u2014'}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'القسم' : 'Department'}</td>
                <td style={{ width: '25%' }}>{row.assignedToDepartmentName || '\u2014'}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 3: Dates and Location */}
        <PrintSection title={isAr ? 'التواريخ والموقع' : 'Dates & Location'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td style={{ width: '25%' }}>{printFormatDate(row.createdAt, isAr ? 'ar' : 'en')}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</td>
                <td style={{ width: '25%' }}>{printFormatDate(row.dueDate, isAr ? 'ar' : 'en')}</td>
              </tr>
              {row.startDate && (
                <tr>
                  <td className='label'>{isAr ? 'تاريخ البداية' : 'Start Date'}</td>
                  <td>{printFormatDate(row.startDate, isAr ? 'ar' : 'en')}</td>
                  <td className='label'>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</td>
                  <td>{printFormatDate(row.completedAt, isAr ? 'ar' : 'en')}</td>
                </tr>
              )}
              {row.location && (
                <tr>
                  <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                  <td colSpan={3}>{row.location}</td>
                </tr>
              )}
            </tbody>
          </table>
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

TaskPreviewPrintContent.displayName = 'TaskPreviewPrintContent'
export default TaskPreviewPrintContent
