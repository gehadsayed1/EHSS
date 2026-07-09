'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

import type { AuditDataType } from '@/services/operations-safety-services/audits/types'

interface Props {
  data: AuditDataType | null
  isAr: boolean
  base64Logo?: string
}

const AuditPrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo }, ref) => {
  if (!data) return null
  const locale = isAr ? 'ar' : 'en'
  return (
    <PrintContentWrapper
      ref={ref}
      title={isAr ? 'مراجعة' : 'Audit'}
      isRtl={isAr}
      base64Logo={base64Logo}
      subtitle={data.auditNumber}
    >
      {/* Section 1: Overview */}
      <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
        <table>
          <tbody>
            <tr>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم المراجعة' : 'Audit #'}</td>
              <td style={{ width: '25%' }}>{data.auditNumber || '—'}</td>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'النوع' : 'Type'}</td>
              <td style={{ width: '25%' }}>{isAr ? (data.auditTypeNameAr || data.auditTypeName) : (data.auditTypeName || '—')}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'القالب' : 'Template'}</td>
              <td>{data.templateName || '—'}</td>
              <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
              <td>{isAr ? (data.departmentNameAr || data.departmentName) : (data.departmentName || '—')}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'المراجعون' : 'Auditors'}</td>
              <td>{(data as any).auditors?.map((a: any) => isAr ? (a.nameAr || a.name) : a.name).join(', ') || '—'}</td>
              <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
              <td>{printFormatDate((data as any).createdAt, locale)}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'تاريخ المراجعة' : 'Audit Date'}</td>
              <td>{printFormatDate(data.auditDate, locale)}</td>
              <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
              <td>{isAr ? (data.statusNameAr || data.statusName) : (data.statusName || '—')}</td>
            </tr>
          </tbody>
        </table>
        {(data as any).description ? (
          <Box sx={{ mt: 1.5 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 0.5 }}>
              {isAr ? 'الوصف' : 'Description'}
            </Typography>
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>
              {(data as any).descriptionAr || (data as any).description || '—'}
            </Typography>
          </Box>
        ) : null}
      </PrintSection>

      {/* Section 2: Findings */}
      <PrintSection title={isAr ? 'نتائج التدقيق' : 'Findings'} isRtl={isAr}>
        {!data.findings || data.findings.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد نتائج' : 'No findings'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: '16%' }}>{isAr ? 'النتيجة' : 'Finding'}</th>
                <th style={{ width: '16%' }}>{isAr ? 'التوصية' : 'Recommendation'}</th>
                <th style={{ width: '14%' }}>{isAr ? 'مسند إلى' : 'Assigned To'}</th>
                <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                <th style={{ width: '12%', textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
                <th style={{ width: '15%' }}>{isAr ? 'الإجراء التصحيحي' : 'Corrective Action'}</th>
                <th style={{ width: '15%' }}>{isAr ? 'ملاحظات' : 'Notes'}</th>
              </tr>
            </thead>
            <tbody>
              {data.findings.map((f: any, i: number) => (
                <tr key={f.id || i}>
                  <td>{f.findingAr || f.finding || '—'}</td>
                  <td>{f.recommendationAr || f.recommendation || '—'}</td>
                  <td>{f.assignedToUserName || f.assignedToDepartmentName || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{f.dueDate ? printFormatDate(f.dueDate, locale) : '—'}</td>
                  <td style={{ textAlign: 'center' }}>{f.statusName || f.correctiveStatusName || '—'}</td>
                  <td>{(f as any).correctiveActionAr || (f as any).correctiveAction || '—'}</td>
                  <td>{(f as any).noteAr || (f as any).note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 3: Attachments */}
      <PrintSection title={isAr ? 'المرفقات' : 'Attachments'} isRtl={isAr}>
        {!(data as any).attachments || (data as any).attachments.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد مرفقات' : 'No attachments'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الملف' : 'File'}</th>
                <th>{isAr ? 'النوع' : 'Type'}</th>
                <th>{isAr ? 'الرافع' : 'Uploaded By'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).attachments?.map((a: any, i: number) => (
                <tr key={a.id || i}>
                  <td>{a.fileName || '—'}</td>
                  <td>{a.fileType || '—'}</td>
                  <td>{a.uploadedBy || '—'}</td>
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
              <th style={{ width: '30%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
              <th>{isAr ? 'المستخدم' : 'User'}</th>
            </tr>
          </thead>
          <tbody>
            {(data as any).timeline?.map((ev: any, i: number) => (
              <tr key={i}>
                <td>{ev.eventType || '—'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(ev.eventDate, locale)}</td>
                <td>{ev.userName || '—'}</td>
              </tr>
            )) || (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center' }}>{isAr ? 'لا يوجد جدول زمني' : 'No timeline'}</td>
              </tr>
            )}
          </tbody>
        </table>
      </PrintSection>
    </PrintContentWrapper>
  )
})
AuditPrintContent.displayName = 'AuditPrintContent'
export default AuditPrintContent
