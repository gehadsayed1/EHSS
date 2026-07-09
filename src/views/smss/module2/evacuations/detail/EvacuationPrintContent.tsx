'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate, printFormatFileSize } from '@/utils/print/formatDate'

import type { EvacuationDetailDto } from '../types/evacuation-contracts'

interface Props {
  data: EvacuationDetailDto | null
  isAr: boolean
  base64Logo?: string
  evacuationStatusLabelMap: Record<number, string>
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
  const locale = isAr ? 'ar' : 'en'
  return (
    <PrintContentWrapper
      ref={ref}
      title={isAr ? 'إخلاء' : 'Evacuation'}
      isRtl={isAr}
      base64Logo={base64Logo}
      subtitle={data.evacuationNumber}
    >
      {/* Section 1: Overview */}
      <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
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
              <td>{printFormatDate(data.triggeredAt, locale)}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'وقت البدء' : 'Start Time'}</td>
              <td>{printFormatDate(data.startTime, locale)}</td>
              <td className='label'>{isAr ? 'وقت الانتهاء' : 'End Time'}</td>
              <td>{printFormatDate(data.endTime, locale)}</td>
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
      </PrintSection>

      {/* Section 2: Findings */}
      {data.findings ? (
        <PrintSection title={isAr ? 'النتائج' : 'Findings'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td style={{ fontWeight: 400 }}>{data.findings}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>
      ) : null}

      {/* Section 3: Injuries */}
      {data.hasInjuries ? (
        <PrintSection title={isAr ? 'الإصابات' : 'Injuries'} isRtl={isAr}>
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
        </PrintSection>
      ) : null}

      {/* Section 4: General Procedures (from template) */}
      {data.generalProcedures && data.generalProcedures.length > 0 ? (
        <PrintSection title={isAr ? 'الإجراءات العامة' : 'General Procedures'} isRtl={isAr}>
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
        </PrintSection>
      ) : null}

      {/* Section 5: Assembly Points (from template) */}
      {data.assemblyPoints && data.assemblyPoints.length > 0 ? (
        <PrintSection title={isAr ? 'نقاط التجمع' : 'Assembly Points'} isRtl={isAr}>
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
        </PrintSection>
      ) : null}

      {/* Section 6: Communication Channels (from template) */}
      {data.communicationChannels && data.communicationChannels.length > 0 ? (
        <PrintSection title={isAr ? 'قنوات الاتصال' : 'Communication Channels'} isRtl={isAr}>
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
        </PrintSection>
      ) : null}

      {/* Section 7: Team Members */}
      <PrintSection title={isAr ? 'أعضاء الفريق' : 'Team Members'} isRtl={isAr}>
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
                    {m.proceduresCompletedAt ? printFormatDate(m.proceduresCompletedAt, locale) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 8: Attachments */}
      {data.attachments && data.attachments.length > 0 ? (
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
              {data.attachments.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontWeight: 400 }}>{a.fileName || '—'}</td>
                  <td style={{ fontWeight: 400 }}>{a.fileType || '—'}</td>
                  <td style={{ fontWeight: 400 }}>{printFormatFileSize(a.fileSize)}</td>
                  <td style={{ fontWeight: 400 }}>{a.uploadedByName || '—'}</td>
                  <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(a.uploadedAt, locale)}</td>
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
        </PrintSection>
      ) : null}

      {/* Section 9: Corrective Actions */}
      {data.correctiveActions && data.correctiveActions.length > 0 ? (
        <PrintSection title={isAr ? 'الإجراءات التصحيحية' : 'Corrective Actions'} isRtl={isAr}>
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
                  <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(ca.createdAt, locale)}</td>
                  <td style={{ fontWeight: 400, fontSize: '10px' }}>{ca.completedAt ? printFormatDate(ca.completedAt, locale) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintSection>
      ) : null}

      {/* Section 10: Timeline */}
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
            <tr>
              <td style={{ fontWeight: 700 }}>{isAr ? 'تم الإنشاء' : 'Created'}</td>
              <td style={{ textAlign: 'center', fontWeight: 400 }}>{printFormatDate(data.createdAt, locale)}</td>
              <td style={{ fontWeight: 400 }}>{data.createdByName || '—'}</td>
            </tr>
            {data.startTime ? (
              <tr>
                <td style={{ fontWeight: 700 }}>{isAr ? 'بدأ الإخلاء' : 'Started'}</td>
                <td style={{ textAlign: 'center', fontWeight: 400 }}>{printFormatDate(data.startTime, locale)}</td>
                <td style={{ fontWeight: 400 }}>—</td>
              </tr>
            ) : null}
            {data.endTime && data.status === 2 ? (
              <tr>
                <td style={{ fontWeight: 700 }}>{isAr ? 'انتهى الإخلاء' : 'Ended'}</td>
                <td style={{ textAlign: 'center', fontWeight: 400 }}>{printFormatDate(data.endTime, locale)}</td>
                <td style={{ fontWeight: 400 }}>{data.findings || '—'}</td>
              </tr>
            ) : null}
            {data.status === 3 ? (
              <tr>
                <td style={{ fontWeight: 700 }}>{isAr ? 'ألغي الإخلاء' : 'Cancelled'}</td>
                <td style={{ textAlign: 'center', fontWeight: 400 }}>{printFormatDate(data.updatedAt || data.createdAt, locale)}</td>
                <td style={{ fontWeight: 400 }}>—</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </PrintSection>
    </PrintContentWrapper>
  )
})
EvacuationPrintContent.displayName = 'EvacuationPrintContent'
export default EvacuationPrintContent
