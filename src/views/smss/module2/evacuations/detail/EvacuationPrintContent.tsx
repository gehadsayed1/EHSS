'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { EvacuationDetailDto } from '../types/evacuation-contracts'

interface Props {
  data: EvacuationDetailDto | null
  isAr: boolean
  base64Logo?: string
  evacuationStatusLabelMap: Record<number, string>
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch { return dateStr }
}

function formatFileSize(bytes: number | null | undefined): string {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function isImageFile(fileName: string | null | undefined, fileType: string | null | undefined): boolean {
  if (fileType && fileType.startsWith('image/')) return true
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase()
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'ico'].includes(ext || '')
  }
  return false
}

const EvacuationPrintContent = forwardRef<HTMLDivElement, Props>(({ data, isAr, base64Logo, evacuationStatusLabelMap }, ref) => {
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
        #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; font-size: 11px; vertical-align: top; }
        #pdf-root th { background-color: #f5f5f5; font-weight: 700; }
        #pdf-root td { font-weight: 700; }
        #pdf-root .label { font-weight: 600; background-color: #fafafa; }
        #pdf-root .sub-table td, #pdf-root .sub-table th { font-size: 10px; padding: 4px 6px; }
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
                {isAr ? 'إخلاء' : 'Evacuation'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.evacuationNumber}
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
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الإخلاء' : 'Evacuation #'}</td>
                <td style={{ width: '25%' }}>{data.evacuationNumber || '—'}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'النوع' : 'Type'}</td>
                <td style={{ width: '25%' }}>{data.typeName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                <td>{data.location || '—'}</td>
                <td className='label'>{isAr ? 'تم بواسطة' : 'Triggered By'}</td>
                <td>{data.triggeredBy || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تم الإنشاء بواسطة' : 'Created By'}</td>
                <td>{data.createdByName || '—'}</td>
                <td className='label'>{isAr ? 'تاريخ البدء' : 'Triggered At'}</td>
                <td>{formatDate(data.triggeredAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'وقت البدء' : 'Start Time'}</td>
                <td>{formatDate(data.startTime, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'وقت الانتهاء' : 'End Time'}</td>
                <td>{formatDate(data.endTime, isAr ? 'ar' : 'en')}</td>
              </tr>
              {data.actualTimeMinutes != null ? (
                <tr>
                  <td className='label'>{isAr ? 'الوقت الفعلي (دقيقة)' : 'Actual Time (min)'}</td>
                  <td>{data.actualTimeMinutes}</td>
                  <td className='label'>{isAr ? 'الوقت المستهدف (دقيقة)' : 'Target Time (min)'}</td>
                  <td>{data.targetTimeMinutes != null ? data.targetTimeMinutes : '—'}</td>
                </tr>
              ) : null}
              <tr>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td colSpan={3}>{(evacuationStatusLabelMap[data.status] ?? data.statusName) || '—'}</td>
              </tr>
            </tbody>
          </table>
          {data.description ? (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الوصف' : 'Description'}</td>
                    <td style={{ fontWeight: 400 }}>{data.description}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          ) : null}
        </Box>

        {/* Section 2: Findings */}
        {data.findings ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'النتائج' : 'Findings'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td style={{ fontWeight: 400 }}>{data.findings}</td>
                </tr>
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 3: Injuries */}
        {data.hasInjuries ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الإصابات' : 'Injuries'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'وجود إصابات' : 'Has Injuries'}</td>
                  <td>{isAr ? 'نعم' : 'Yes'}</td>
                </tr>
                {data.injuryDetails ? (
                  <tr>
                    <td className='label' style={{ width: '25%' }}>{isAr ? 'تفاصيل الإصابات' : 'Injury Details'}</td>
                    <td style={{ fontWeight: 400 }}>{data.injuryDetails}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 4: General Procedures (from template) */}
        {data.generalProcedures && data.generalProcedures.length > 0 ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الإجراءات العامة' : 'General Procedures'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? '#' : '#'}</th>
                  <th>{isAr ? 'الإجراء' : 'Procedure'}</th>
                </tr>
              </thead>
              <tbody>
                {data.generalProcedures.map((p, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'center', width: '10%' }}>{p.order ?? i + 1}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (p.stepAr || p.step) : p.step}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 5: Assembly Points (from template) */}
        {data.assemblyPoints && data.assemblyPoints.length > 0 ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'نقاط التجمع' : 'Assembly Points'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '10%', textAlign: 'center' }}>#</th>
                  <th>{isAr ? 'الاسم' : 'Name'}</th>
                  <th>{isAr ? 'الموقع' : 'Location'}</th>
                </tr>
              </thead>
              <tbody>
                {data.assemblyPoints.map((p, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'center', width: '10%' }}>{i + 1}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (p.nameAr || p.name) : p.name}</td>
                    <td style={{ fontWeight: 400 }}>{p.location || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 6: Communication Channels (from template) */}
        {data.communicationChannels && data.communicationChannels.length > 0 ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'قنوات الاتصال' : 'Communication Channels'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '10%', textAlign: 'center' }}>#</th>
                  <th>{isAr ? 'القناة' : 'Channel'}</th>
                  <th>{isAr ? 'جهة الاتصال' : 'Contact'}</th>
                </tr>
              </thead>
              <tbody>
                {data.communicationChannels.map((c, i) => (
                  <tr key={i}>
                    <td style={{ textAlign: 'center', width: '10%' }}>{i + 1}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (c.channelAr || c.channel) : c.channel}</td>
                    <td style={{ fontWeight: 400 }}>{c.contact || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 7: Team Members */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'أعضاء الفريق' : 'Team Members'}
          </Typography>
          {!data.teamMembers || data.teamMembers.length === 0 ? (
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا يوجد أعضاء' : 'No members'}</Typography>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الاسم' : 'Name'}</th>
                  <th>{isAr ? 'الدور' : 'Role'}</th>
                  <th>{isAr ? 'الإجراءات الموكلة' : 'Assigned Procedures'}</th>
                  <th style={{ textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  <th>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</th>
                </tr>
              </thead>
              <tbody>
                {data.teamMembers.map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 400 }}>{isAr ? (m.memberNameAr || m.memberName) : m.memberName}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (m.roleNameAr || m.roleName) : m.roleName}</td>
                    <td>
                      {m.assignedProcedures && m.assignedProcedures.length > 0 ? (
                        <table className='sub-table' style={{ border: 'none' }}>
                          <tbody>
                            {m.assignedProcedures.map((p, pi) => (
                              <tr key={pi}>
                                <td style={{ border: 'none', padding: '2px 4px', fontWeight: 400, fontSize: '10px' }}>
                                  {p.order}. {isAr ? (p.stepAr || p.step) : p.step}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <span style={{ fontSize: '10px', fontWeight: 400 }}>—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>
                      {m.proceduresCompleted ? (isAr ? 'مكتمل' : 'Done') : (isAr ? 'معلق' : 'Pending')}
                    </td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>
                      {m.proceduresCompletedAt ? formatDate(m.proceduresCompletedAt, isAr ? 'ar' : 'en') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Box>

        {/* Section 8: Attachments */}
        {data.attachments && data.attachments.length > 0 ? (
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
                {data.attachments.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 400 }}>{a.fileName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{a.fileType || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{formatFileSize(a.fileSize)}</td>
                    <td style={{ fontWeight: 400 }}>{a.uploadedByName || '—'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(a.uploadedAt, isAr ? 'ar' : 'en')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Render actual image attachments inline */}
            {data.attachments.filter(a => a.fileUrl && isImageFile(a.fileName, a.fileType)).map((a) => (
              <Box key={`img-${a.id}`} sx={{ mt: 1, mb: 1, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '10px', fontWeight: 600, mb: 0.5 }}>{a.fileName}</Typography>
                <img
                  src={a.fileUrl}
                  alt={a.fileName || 'attachment'}
                  crossOrigin='anonymous'
                  style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain', border: '1px solid #ccc' }}
                />
              </Box>
            ))}
          </Box>
        ) : null}

        {/* Section 9: Corrective Actions */}
        {data.correctiveActions && data.correctiveActions.length > 0 ? (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'الإجراءات التصحيحية' : 'Corrective Actions'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '5%', textAlign: 'center' }}>#</th>
                  <th>{isAr ? 'الوصف' : 'Description'}</th>
                  <th>{isAr ? 'المسؤول' : 'Assigned To'}</th>
                  <th style={{ textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
                  <th>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</th>
                  <th>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</th>
                </tr>
              </thead>
              <tbody>
                {data.correctiveActions.map((ca, i) => (
                  <tr key={ca.id}>
                    <td style={{ textAlign: 'center' }}>{i + 1}</td>
                    <td style={{ fontWeight: 400 }}>{ca.description}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (ca.assignedToUserNameAr || ca.assignedToUserName) : ca.assignedToUserName}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{ca.statusName || (ca.status === 0 ? (isAr ? 'معلق' : 'Pending') : ca.status === 1 ? (isAr ? 'قيد التنفيذ' : 'In Progress') : (isAr ? 'مكتمل' : 'Completed'))}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(ca.createdAt, isAr ? 'ar' : 'en')}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{ca.completedAt ? formatDate(ca.completedAt, isAr ? 'ar' : 'en') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        ) : null}

        {/* Section 10: Timeline */}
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
              <tr>
                <td style={{ fontWeight: 700 }}>{isAr ? 'تم الإنشاء' : 'Created'}</td>
                <td style={{ textAlign: 'center', fontWeight: 400 }}>{formatDate(data.createdAt, isAr ? 'ar' : 'en')}</td>
                <td style={{ fontWeight: 400 }}>{data.createdByName || '—'}</td>
              </tr>
              {data.startTime ? (
                <tr>
                  <td style={{ fontWeight: 700 }}>{isAr ? 'بدأ الإخلاء' : 'Started'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 400 }}>{formatDate(data.startTime, isAr ? 'ar' : 'en')}</td>
                  <td style={{ fontWeight: 400 }}>—</td>
                </tr>
              ) : null}
              {data.endTime && data.status === 2 ? (
                <tr>
                  <td style={{ fontWeight: 700 }}>{isAr ? 'انتهى الإخلاء' : 'Ended'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 400 }}>{formatDate(data.endTime, isAr ? 'ar' : 'en')}</td>
                  <td style={{ fontWeight: 400 }}>{data.findings || '—'}</td>
                </tr>
              ) : null}
              {data.status === 3 ? (
                <tr>
                  <td style={{ fontWeight: 700 }}>{isAr ? 'ألغي الإخلاء' : 'Cancelled'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 400 }}>{formatDate(data.updatedAt || data.createdAt, isAr ? 'ar' : 'en')}</td>
                  <td style={{ fontWeight: 400 }}>—</td>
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
EvacuationPrintContent.displayName = 'EvacuationPrintContent'
export default EvacuationPrintContent
