'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { AuditDataType } from '@/services/operations-safety-services/audits/types'

interface Props {
  data: AuditDataType | null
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

const AuditPrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo }, ref) => {
  if (!data) return null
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
                {isAr ? 'مراجعة' : 'Audit'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.auditNumber}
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
                <td>{formatDate((data as any).createdAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تاريخ المراجعة' : 'Audit Date'}</td>
                <td>{formatDate(data.auditDate, isAr ? 'ar' : 'en')}</td>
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
        </Box>

        {/* Section 2: Findings */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'نتائج التدقيق' : 'Findings'}
          </Typography>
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
                    <td style={{ textAlign: 'center' }}>{f.dueDate ? formatDate(f.dueDate, isAr ? 'ar' : 'en') : '—'}</td>
                    <td style={{ textAlign: 'center' }}>{f.statusName || f.correctiveStatusName || '—'}</td>
                    <td>{(f as any).correctiveActionAr || (f as any).correctiveAction || '—'}</td>
                    <td>{(f as any).noteAr || (f as any).note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 3: Attachments */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'المرفقات' : 'Attachments'}
          </Typography>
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
                <th style={{ width: '30%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                <th>{isAr ? 'المستخدم' : 'User'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).timeline?.map((ev: any, i: number) => (
                <tr key={i}>
                  <td>{ev.eventType || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(ev.eventDate, isAr ? 'ar' : 'en')}</td>
                  <td>{ev.userName || '—'}</td>
                </tr>
              )) || (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center' }}>{isAr ? 'لا يوجد جدول زمني' : 'No timeline'}</td>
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
AuditPrintContent.displayName = 'AuditPrintContent'
export default AuditPrintContent
