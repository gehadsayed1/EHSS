'use client'

import React, { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { CaseDetailType } from '@/services/operations-safety-services/environmental'

interface Props {
  data: CaseDetailType | null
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

const EnvironmentalCasePrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo }, ref) => {
  if (!data) return null
  const reqs = data.requirements || []
  const statsCompleted = reqs.filter(r => r.status === 2).length
  const statsApproved = reqs.filter(r => r.status === 4).length
  const statsOverdue = reqs.filter(r => r.status === 3).length
  const statsRejected = reqs.filter(r => r.status === 5).length
  const hasNotes = reqs.some(r => r.notesAr || r.notes)
  const hasRejection = reqs.some(r => (r as any).rejectionReasonAr || r.rejectionReason)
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
                {isAr ? 'حالة بيئية' : 'Environmental Case'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.caseNumber}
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
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الحالة' : 'Case #'}</td>
                <td style={{ width: '25%' }}>{data.caseNumber || '—'}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'القالب' : 'Template'}</td>
                <td style={{ width: '25%' }}>{data.templateName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'نوع الحالة' : 'Case Type'}</td>
                <td>{isAr ? (data.caseTypeNameAr || data.caseTypeName) : data.caseTypeName || '—'}</td>
                <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                <td>{data.location || data.locationAr || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created By'}</td>
                <td>{data.createdByName || '—'}</td>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{data.statusName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td>{formatDate(data.createdAt, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'تاريخ الإغلاق' : 'Closed At'}</td>
                <td>{formatDate(data.signedAt, isAr ? 'ar' : 'en')}{data.createdByName ? ` — ${isAr ? 'مغلق بواسطة' : 'Closed By'}: ${data.createdByName}` : ''}</td>
              </tr>
            </tbody>
          </table>
          {data.description && (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الوصف' : 'Description'}</td>
                    <td>{isAr ? (data.descriptionAr || data.description) : data.description}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          )}
          {data.signature && typeof data.signature === 'string' && data.signature.startsWith('data:image') && (
            <Box sx={{ mt: 2 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'التوقيع' : 'Signature'}</td>
                    <td>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <img src={data.signature} alt='Signature' style={{ maxHeight: 60, maxWidth: 200 }} />
                        {data.signedAt && <span style={{ fontSize: '11px' }}>({formatDate(data.signedAt, isAr ? 'ar' : 'en')})</span>}
                      </Box>
                    </td>
                  </tr>
                </tbody>
              </table>
            </Box>
          )}
        </Box>

        {/* Section 2: Requirements */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'المتطلبات' : 'Requirements'}
          </Typography>
          {!data.requirements || data.requirements.length === 0 ? (
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد متطلبات' : 'No requirements'}</Typography>
          ) : (
            <>
              {/* Stats Bar */}
              <Box sx={{ mb: 2 }}>
                <table>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'center' }}>{isAr ? 'الإجمالي' : 'Total'}</th>
                      <th style={{ textAlign: 'center' }}>{isAr ? 'مكتمل' : 'Completed'}</th>
                      <th style={{ textAlign: 'center' }}>{isAr ? 'معتمد' : 'Approved'}</th>
                      <th style={{ textAlign: 'center' }}>{isAr ? 'متأخر' : 'Overdue'}</th>
                      <th style={{ textAlign: 'center' }}>{isAr ? 'مرفوض' : 'Rejected'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{reqs.length}</td>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{statsCompleted}</td>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{statsApproved}</td>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{statsOverdue}</td>
                      <td style={{ textAlign: 'center', fontWeight: 800 }}>{statsRejected}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
              {/* Requirements Table */}
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'المتطلب' : 'Requirement'}</th>
                    <th style={{ width: '14%' }}>{isAr ? 'الإجراء التصحيحي' : 'Corrective Action'}</th>
                    <th style={{ width: '12%' }}>{isAr ? 'مسند إلى' : 'Assigned To'}</th>
                    <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                    <th style={{ width: '8%', textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
                    <th style={{ width: '10%' }}>{isAr ? 'المنفذ' : 'Completed By'}</th>
                    <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'تاريخ الإنجاز' : 'Completed At'}</th>
                    {hasNotes && <th style={{ width: '12%' }}>{isAr ? 'ملاحظات' : 'Notes'}</th>}
                    {hasRejection && <th style={{ width: '12%' }}>{isAr ? 'سبب الرفض' : 'Rejection Reason'}</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.requirements.map((req: any) => (
                    <tr key={req.id}>
                      <td style={{ fontSize: '10px' }}>{isAr ? (req.requirementAr || req.requirement) : req.requirement}</td>
                      <td style={{ fontSize: '10px' }}>{isAr ? (req.correctiveActionAr || req.correctiveAction || '—') : (req.correctiveAction || req.correctiveActionAr || '—')}</td>
                      <td style={{ fontSize: '10px' }}>{req.assignedToUserName || req.assignedToDepartmentName || '—'}</td>
                      <td style={{ textAlign: 'center', fontSize: '10px' }}>{formatDate(req.dueDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ textAlign: 'center' }}>{req.statusName ?? req.status}</td>
                      <td style={{ fontSize: '10px' }}>{(req as any).completedBy || req.assignedToUserName || '—'}</td>
                      <td style={{ textAlign: 'center', fontSize: '10px' }}>{formatDate(req.completedAt, isAr ? 'ar' : 'en')}</td>
                      {hasNotes && <td style={{ fontSize: '10px', maxWidth: 120 }}>{isAr ? (req.notesAr || req.notes || '—') : (req.notes || req.notesAr || '—')}</td>}
                      {hasRejection && <td style={{ fontSize: '10px', maxWidth: 120 }}>{isAr ? ((req as any).rejectionReasonAr || req.rejectionReason || '—') : (req.rejectionReason || (req as any).rejectionReasonAr || '—')}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </Box>

        {/* Section 3: Timeline */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'الجدول الزمني' : 'Timeline'}
          </Typography>
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الحدث' : 'Event'}</th>
                <th style={{ width: '28%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
                <th style={{ width: '30%' }}>{isAr ? 'الوصف' : 'Description'}</th>
              </tr>
            </thead>
            <tbody>
              {/* Case Created */}
              <tr>
                <td>{isAr ? 'تم إنشاء الحالة' : 'Case Created'}</td>
                <td style={{ textAlign: 'center' }}>{formatDate(data.createdAt, isAr ? 'ar' : 'en')}</td>
                <td>{data.createdByName || '—'}</td>
              </tr>
              {/* Requirement events */}
              {data.requirements?.map((req: any, idx: number) => (
                <React.Fragment key={req.id}>
                  {(req.assignedToUserId || req.assignedToDepartmentId) && (
                    <tr>
                      <td>{isAr ? `المتطلب #${idx + 1} تم التعيين` : `Requirement #${idx + 1} Assigned`}</td>
                      <td style={{ textAlign: 'center' }}>{formatDate(req.createdAt, isAr ? 'ar' : 'en')}</td>
                      <td>{req.assignedToUserName || req.assignedToDepartmentName || '—'}</td>
                    </tr>
                  )}
                  {req.completedAt && (
                    <tr>
                      <td>{isAr ? `المتطلب #${idx + 1} تم الإنجاز` : `Requirement #${idx + 1} Completed`}</td>
                      <td style={{ textAlign: 'center' }}>{formatDate(req.completedAt, isAr ? 'ar' : 'en')}</td>
                      <td>
                        {(req as any).completedBy || req.assignedToUserName || '—'}
                        {req.executorSignature && typeof req.executorSignature === 'string' && req.executorSignature.startsWith('data:image') && (
                          <Box sx={{ mt: 1 }}><img src={req.executorSignature} alt='Executor Signature' style={{ maxHeight: 50, maxWidth: 160 }} /></Box>
                        )}
                        {(req.notes || req.notesAr) && (
                          <Box sx={{ mt: 0.5, fontSize: '10px', fontStyle: 'italic' }}>
                            {isAr ? (req.notesAr || req.notes) : (req.notes || req.notesAr)}
                          </Box>
                        )}
                      </td>
                    </tr>
                  )}
                  {req.status === 5 && (
                    <tr>
                      <td>{isAr ? `المتطلب #${idx + 1} تم الرفض` : `Requirement #${idx + 1} Rejected`}</td>
                      <td style={{ textAlign: 'center' }}>{formatDate(req.updatedAt || req.completedAt, isAr ? 'ar' : 'en')}</td>
                      <td>
                        {isAr ? ((req as any).rejectionReasonAr || req.rejectionReason || '—') : (req.rejectionReason || (req as any).rejectionReasonAr || '—')}
                      </td>
                    </tr>
                  )}
                  {req.status === 4 && (
                    <tr>
                      <td>{isAr ? `المتطلب #${idx + 1} تم الاعتماد` : `Requirement #${idx + 1} Approved`}</td>
                      <td style={{ textAlign: 'center' }}>{formatDate(req.updatedAt || req.completedAt, isAr ? 'ar' : 'en')}</td>
                      <td>
                        {req.approverSignature && typeof req.approverSignature === 'string' && req.approverSignature.startsWith('data:image') && (
                          <Box sx={{ mt: 1 }}><img src={req.approverSignature} alt='Approver Signature' style={{ maxHeight: 50, maxWidth: 160 }} /></Box>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {/* Case Closed */}
              {data.status === 1 && data.signedAt ? (
                <tr>
                  <td>{isAr ? 'تم إغلاق الحالة' : 'Case Closed'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.signedAt, isAr ? 'ar' : 'en')}</td>
                  <td>
                    {isAr ? 'تم الإغلاق بتوقيع' : 'Closed with signature'}
                    {data.signature && typeof data.signature === 'string' && data.signature.startsWith('data:image') && (
                      <Box sx={{ mt: 1 }}><img src={data.signature} alt='Signature' style={{ maxHeight: 50, maxWidth: 160 }} /></Box>
                    )}
                  </td>
                </tr>
              ) : null}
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
EnvironmentalCasePrintContent.displayName = 'EnvironmentalCasePrintContent'
export default EnvironmentalCasePrintContent
