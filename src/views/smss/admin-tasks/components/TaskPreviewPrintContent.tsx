'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'
import { getSourceTypeLabel, getSourceTypeLabelAr, getStatusLabel } from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'

interface Props {
  row: UnifiedTaskItemDTO
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  } catch { return dateStr }
}

const TaskPreviewPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ row, isAr, base64Logo }, ref) => {
    const sourceLabel = isAr ? getSourceTypeLabelAr(row.sourceType) : getSourceTypeLabel(row.sourceType)
    const statusLabel = isAr ? row.statusAr : getStatusLabel(row.status)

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
                  {isAr ? 'تفاصيل المهمة' : 'Task Details'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {row.taskNumber || row.taskId}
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
          {/* Section 1: Task Information */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'معلومات المهمة' : 'Task Information'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'العنوان' : 'Title'}</td>
                  <td style={{ width: '25%' }}>{isAr ? (row.titleAr || row.title) : row.title}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم المهمة' : 'Task #'}</td>
                  <td style={{ width: '25%' }}>{row.taskNumber || '—'}</td>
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
                  <td>{row.myRole || '—'}</td>
                </tr>
                {row.priority != null && (
                  <tr>
                    <td className='label'>{isAr ? 'الأولوية' : 'Priority'}</td>
                    <td colSpan={3}>{String(row.priority)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </Box>

          {/* Section 2: Assignment */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الإسناد' : 'Assignment'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'المسند إليه' : 'Assigned To'}</td>
                  <td style={{ width: '25%' }}>{row.assignedToUserName || '—'}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'القسم' : 'Department'}</td>
                  <td style={{ width: '25%' }}>{row.assignedToDepartmentName || '—'}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 3: Dates and Location */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'التواريخ والموقع' : 'Dates & Location'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                  <td style={{ width: '25%' }}>{formatDate(row.createdAt, isAr ? 'ar' : 'en')}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</td>
                  <td style={{ width: '25%' }}>{formatDate(row.dueDate, isAr ? 'ar' : 'en')}</td>
                </tr>
                {row.startDate && (
                  <tr>
                    <td className='label'>{isAr ? 'تاريخ البداية' : 'Start Date'}</td>
                    <td>{formatDate(row.startDate, isAr ? 'ar' : 'en')}</td>
                    <td className='label'>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</td>
                    <td>{formatDate(row.completedAt, isAr ? 'ar' : 'en')}</td>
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

TaskPreviewPrintContent.displayName = 'TaskPreviewPrintContent'
export default TaskPreviewPrintContent
