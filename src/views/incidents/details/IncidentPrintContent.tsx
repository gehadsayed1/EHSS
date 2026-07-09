'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'
import type { CorrectiveAction } from '@/types/incidents/capa'
import type { IncidentAttachment } from '@/types/incidents/attachment'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import PrintSignature from '@/components/shared/PrintSignature'
import { printFormatDate, printFormatFileSize } from '@/utils/print/formatDate'

interface Props {
  incident: IncidentDetails | null
  witnesses?: any[]
  correctiveActions?: CorrectiveAction[]
  attachments?: IncidentAttachment[]
  isAr: boolean
  base64Logo?: string
  base64Images?: Record<string, string>
}

function isImageFile(fileName: string | null | undefined): boolean {
  if (!fileName) return false
  const ext = fileName.split('.').pop()?.toLowerCase()

  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '')
}

const IncidentPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ incident, witnesses, correctiveActions, attachments, isAr, base64Logo, base64Images }, ref) => {
    if (!incident) return null

    const location = isAr ? (incident.locationAr || incident.location) : (incident.location || incident.locationAr)
    const description = isAr ? (incident.descriptionAr || incident.description) : (incident.description || incident.descriptionAr)
    const recoveryAction = isAr ? (incident.recoveryActionAr || incident.recoveryAction) : (incident.recoveryAction || incident.recoveryActionAr)
    const locale = isAr ? 'ar' : 'en'
    const yesNo = (val: boolean) => val ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')

    const parseCauses = (causes: string | number[] | undefined): number[] => {
      if (!causes) return []
      if (Array.isArray(causes)) return causes
      try { return JSON.parse(causes) } catch { return [] }
    }

    const getImgSrc = (url: string | null | undefined): string | undefined => {
      if (!url) return undefined

      return base64Images?.[url] || url
    }

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'بلاغ حادثة' : 'Incident Report'}
        isRtl={isAr}
        base64Logo={base64Logo}
        subtitle={incident.incidentNumber}
      >
        {/* Overview */}
        <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم البلاغ' : 'Incident #'}</td>
                <td style={{ width: '25%' }}>{incident.incidentNumber}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'النوع' : 'Type'}</td>
                <td style={{ width: '25%' }}>{incident.typeName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'التاريخ والوقت' : 'Date & Time'}</td>
                <td>{printFormatDate(incident.incidentDateTime, locale)}</td>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{incident.statusName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                <td>{location}</td>
                <td className='label'>{isAr ? 'الخسارة المالية' : 'Financial Loss'}</td>
                <td>{incident.financialLoss != null ? `${incident.financialLoss} SAR` : '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المبلغ' : 'Reported By'}</td>
                <td>{incident.reportedByName || '—'}</td>
                <td className='label'>{isAr ? 'تم الإبلاغ في' : 'Reported At'}</td>
                <td>{printFormatDate(incident.reportedAt, locale)}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المسؤول المباشر' : 'Direct Officer'}</td>
                <td>{incident.directOfficerName || (isAr ? 'غير معين' : 'Not Assigned')}</td>
                <td className='label'>{isAr ? 'وقت بدء العمل' : 'Work Start Time'}</td>
                <td>{incident.workStartTime ? printFormatDate(incident.workStartTime, locale) : '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'إزالة المخاطر' : 'Hazards Removed'}</td>
                <td>{yesNo(incident.hazardsRemoved ?? false)}{incident.hazardsRemovedDetails ? `: ${incident.hazardsRemovedDetails}` : ''}</td>
                <td className='label'>{isAr ? 'إصلاح المعدات' : 'Equipment Repaired'}</td>
                <td>{yesNo(incident.equipmentRepaired ?? false)}{incident.equipmentRepairedDetails ? `: ${incident.equipmentRepairedDetails}` : ''}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'يتطلب تحقيق' : 'Requires Investigation'}</td>
                <td>{yesNo(incident.requiresInvestigation ?? false)}</td>
                <td className='label'>{isAr ? 'تاريخ القرار' : 'Decision Date'}</td>
                <td>{incident.decisionDate ? printFormatDate(incident.decisionDate, locale) : '—'}</td>
              </tr>
              {incident.closedAt && (
              <tr>
                <td className='label'>{isAr ? 'تاريخ الإغلاق' : 'Closed At'}</td>
                <td>{printFormatDate(incident.closedAt, locale)}</td>
                <td className='label'>{isAr ? 'أغلق بواسطة' : 'Closed By'}</td>
                <td>{incident.closedByName || '—'}</td>
              </tr>
              )}
            </tbody>
          </table>
          {description && (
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
          )}
          {recoveryAction && (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'إجراء الاسترداد' : 'Recovery Action'}</td>
                    <td style={{ fontWeight: 400 }}>{recoveryAction}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          )}
          {incident.decisionJustification && (
            <Box sx={{ mt: 1 }}>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'مبرر القرار' : 'Decision Justification'}</td>
                    <td style={{ fontWeight: 400 }}>{incident.decisionJustification}</td>
                  </tr>
                </tbody>
              </table>
            </Box>
          )}
        </PrintSection>

        {/* Injuries */}
        {incident.injuries && incident.injuries.length > 0 && (
          <PrintSection title={isAr ? 'الإصابات' : 'Injuries'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الاسم' : 'Name'}</th>
                  <th>{isAr ? 'نوع الإصابة' : 'Injury Type'}</th>
                  <th>{isAr ? 'منطقة الجسم' : 'Body Area'}</th>
                  <th>{isAr ? 'الإسعاف' : 'First Aid'}</th>
                  <th>{isAr ? 'الحالة الصحية' : 'Health Status'}</th>
                  <th>{isAr ? 'المنشأة الطبية' : 'Medical Facility'}</th>
                </tr>
              </thead>
              <tbody>
                {incident.injuries.map((inj, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 400 }}>
                      {isAr ? (inj.personNameAr || inj.personName) : inj.personName}
                      {inj.jobTitle ? <div style={{ fontSize: '10px' }}>{inj.jobTitle}{inj.companyName ? ` - ${inj.companyName}` : ''}</div> : null}
                    </td>
                    <td style={{ fontWeight: 400 }}>{inj.injuryTypeName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (inj.bodyAreaAr || inj.bodyArea) : (inj.bodyArea || inj.bodyAreaAr) || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{inj.firstAidTypeName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{inj.healthStatusName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{inj.medicalFacility || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {incident.injuries.filter(inj => inj.injuryImageUrl).length > 0 && (
              <Box sx={{ mt: 1 }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, mb: 1 }}>{isAr ? 'صور الإصابات' : 'Injury Images'}</Typography>
                {incident.injuries.filter(inj => inj.injuryImageUrl).map((inj, i) => (
                  <Box key={`img-${i}`} sx={{ display: 'inline-block', mr: 1, mb: 1, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '9px', mb: 0.5 }}>{inj.personName}</Typography>
                    <img src={getImgSrc(inj.injuryImageUrl) || ''} alt='injury' className='print-image' />
                  </Box>
                ))}
              </Box>
            )}
          </PrintSection>
        )}

        {/* Witnesses */}
        {witnesses && witnesses.length > 0 && (
          <PrintSection title={isAr ? 'الشهود' : 'Witnesses'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الاسم' : 'Name'}</th>
                  <th>{isAr ? 'المسمى الوظيفي' : 'Job Title'}</th>
                  <th>{isAr ? 'جهة الاتصال' : 'Contact'}</th>
                  <th>{isAr ? 'الإفادة' : 'Statement'}</th>
                </tr>
              </thead>
              <tbody>
                {witnesses.map((w, i) => (
                  <tr key={w.id || i}>
                    <td style={{ fontWeight: 400 }}>
                      {w.name || '—'}
                      {w.isEmployee ? <div style={{ fontSize: '9px' }}>{isAr ? 'موظف داخلي' : 'Internal Employee'}</div> : null}
                    </td>
                    <td style={{ fontWeight: 400 }}>{w.jobTitle || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{w.contactNumber || ''}{w.email ? ` (${w.email})` : ''}</td>
                    <td style={{ fontWeight: 400, maxWidth: 200 }}>{w.statement || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </PrintSection>
        )}

        {/* Causes Analysis */}
        <PrintSection title={isAr ? 'تحليل الأسباب' : 'Causes Analysis'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'الأسباب الأولية' : 'Initial Causes'}</td>
                <td style={{ fontWeight: 400 }}>
                  {incident.initialCausesName?.length > 0
                    ? incident.initialCausesName.join(', ')
                    : parseCauses(incident.initialCauses).length > 0
                      ? (isAr ? 'محدد' : 'Selected') + ` (${parseCauses(incident.initialCauses).length})`
                      : '—'}
                </td>
                <td className='label'>{isAr ? 'تم تعيين المحقق' : 'Investigator Assigned'}</td>
                <td style={{ fontWeight: 400 }}>{incident.investigations?.length > 0 ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الأسباب الجذرية' : 'Root Causes'}</td>
                <td style={{ fontWeight: 400 }}>
                  {incident.causesName?.length > 0
                    ? incident.causesName.join(', ')
                    : parseCauses(incident.causes).length > 0
                      ? (isAr ? 'محدد' : 'Selected') + ` (${parseCauses(incident.causes).length})`
                      : '—'}
                </td>
                <td className='label'>{isAr ? 'الإحداثيات' : 'Coordinates'}</td>
                <td style={{ fontWeight: 400 }}>{incident.coordinates || '—'}</td>
              </tr>
              {incident.siteSketch && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '8px' }}>
                    <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1 }}>{isAr ? 'رسم موقع الحادثة' : 'Site Sketch'}</Typography>
                    <img src={getImgSrc(incident.siteSketch) || incident.siteSketch} alt='Site Sketch' className='print-image' style={{ maxWidth: '80%' }} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </PrintSection>

        {/* Investigations */}
        {incident.investigations && incident.investigations.length > 0 && (
          <PrintSection title={isAr ? 'التحقيقات' : 'Investigations'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'رقم المهمة' : 'Task #'}</th>
                  <th>{isAr ? 'العنوان' : 'Title'}</th>
                  <th>{isAr ? 'المحقق' : 'Investigator'}</th>
                  <th>{isAr ? 'المرحلة' : 'Stage'}</th>
                  <th>{isAr ? 'تاريخ البداية' : 'Start Date'}</th>
                  <th>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                  <th>{isAr ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {incident.investigations.map((inv, i) => (
                  <tr key={inv.id || i}>
                    <td style={{ fontWeight: 400 }}>{inv.taskNumber || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (inv.titleAr || inv.title) : (inv.title || inv.titleAr) || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{inv.investigatorName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{inv.stageName || '—'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(inv.startDate, locale)}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(inv.dueDate, locale)}</td>
                    <td style={{ fontWeight: 400 }}>{inv.statusName || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {incident.investigations.filter(inv => inv.teamMembers?.length > 0).length > 0 && (
              <Box sx={{ mt: 2 }}>
                {incident.investigations.map((inv, ii) =>
                  inv.teamMembers && inv.teamMembers.length > 0 ? (
                    <Box key={`team-${ii}`} sx={{ mb: 1 }}>
                      <Typography sx={{ fontSize: '11px', fontWeight: 600 }}>
                        {isAr ? 'فريق' : 'Team'} - {inv.taskNumber}: {inv.teamMembers.map(m => isAr ? (m.nameAr || m.name) : m.name).join(', ')}
                      </Typography>
                    </Box>
                  ) : null
                )}
              </Box>
            )}
          </PrintSection>
        )}

        {/* Corrective Actions */}
        {correctiveActions && correctiveActions.length > 0 && (
          <PrintSection title={isAr ? 'الإجراءات التصحيحية' : 'Corrective Actions'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'رقم الإجراء' : 'Action #'}</th>
                  <th>{isAr ? 'الوصف' : 'Description'}</th>
                  <th>{isAr ? 'الأولوية' : 'Priority'}</th>
                  <th>{isAr ? 'المسؤول' : 'Assigned To'}</th>
                  <th>{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</th>
                  <th>{isAr ? 'الحالة' : 'Status'}</th>
                  <th>{isAr ? 'تاريخ الإكمال' : 'Completed At'}</th>
                </tr>
              </thead>
              <tbody>
                {correctiveActions.map((ca, i) => (
                  <tr key={ca.id || i}>
                    <td style={{ fontWeight: 400 }}>{ca.actionNumber || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{isAr ? (ca.descriptionAr || ca.description) : (ca.description || ca.descriptionAr)}</td>
                    <td style={{ fontWeight: 400 }}>{ca.priorityName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{ca.assignedToUserName || ca.assignedToDepartmentName || '—'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(ca.dueDate, locale)}</td>
                    <td style={{ fontWeight: 400 }}>{ca.statusName || '—'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{ca.completedAt ? printFormatDate(ca.completedAt, locale) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {correctiveActions.filter(ca => ca.completionSignature).length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography sx={{ fontSize: '11px', fontWeight: 600, mb: 1 }}>{isAr ? 'التوقيعات' : 'Signatures'}</Typography>
                <table>
                  <thead>
                    <tr>
                      <th>{isAr ? 'الإجراء' : 'Action'}</th>
                      <th>{isAr ? 'التوقيع' : 'Signature'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {correctiveActions.filter(ca => ca.completionSignature).map(ca => (
                      <tr key={ca.id}>
                        <td style={{ fontWeight: 400 }}>{ca.actionNumber}</td>
                        <td>
                          <PrintSignature
                            role={isAr ? 'موقّع الإجراء' : 'Action Signer'}
                            name={ca.assignedToUserName ?? undefined}
                            biometricData={ca.completionSignature}
                            date={ca.completedAt ? printFormatDate(ca.completedAt, locale) : undefined}
                            isRtl={isAr}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}
          </PrintSection>
        )}

        {/* Attachments */}
        {attachments && attachments.length > 0 && (
          <PrintSection title={isAr ? 'المرفقات' : 'Attachments'} isRtl={isAr}>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'الملف' : 'File Name'}</th>
                  <th>{isAr ? 'النوع' : 'Type'}</th>
                  <th>{isAr ? 'الحجم' : 'Size'}</th>
                  <th>{isAr ? 'الرافع' : 'Uploaded By'}</th>
                  <th>{isAr ? 'تاريخ الرفع' : 'Uploaded At'}</th>
                  <th>{isAr ? 'الوصف' : 'Description'}</th>
                </tr>
              </thead>
              <tbody>
                {attachments.map((att, i) => (
                  <tr key={att.id || i}>
                    <td style={{ fontWeight: 400 }}>{att.fileName || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{att.fileType || '—'}</td>
                    <td style={{ fontWeight: 400 }}>{printFormatFileSize(att.fileSize)}</td>
                    <td style={{ fontWeight: 400 }}>{att.uploadedByName || '—'}</td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>{printFormatDate(att.uploadedAt, locale)}</td>
                    <td style={{ fontWeight: 400 }}>{att.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {attachments.filter(a => a.fileUrl && isImageFile(a.fileName)).length > 0 && (
              <Box sx={{ mt: 1 }}>
                {attachments.filter(a => a.fileUrl && isImageFile(a.fileName)).map(att => (
                  <Box key={`img-${att.id}`} sx={{ mt: 1, mb: 1, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '10px', fontWeight: 600, mb: 0.5 }}>{att.fileName}</Typography>
                    <img
                      src={getImgSrc(att.fileUrl) || ''}
                      alt={att.fileName || 'attachment'}
                      style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain', border: '1px solid #ccc' }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </PrintSection>
        )}

        {/* Timeline */}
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
                <td style={{ fontWeight: 700 }}>{isAr ? 'تم إنشاء البلاغ' : 'Incident Created'}</td>
                <td style={{ textAlign: 'center', fontWeight: 400 }}>
                  {printFormatDate(incident.incidentDateTime, locale)}
                </td>
                <td style={{ fontWeight: 400 }}>
                  {isAr ? 'تم الإبلاغ بواسطة' : 'Reported by'}: {incident.reportedByName || '—'}
                </td>
              </tr>
              {correctiveActions && correctiveActions.length > 0 ? (
                correctiveActions.map((ca, i) => (
                  <tr key={`tl-${i}`}>
                    <td style={{ fontWeight: 700, fontSize: '10px' }}>
                      {isAr ? 'إجراء تصحيحي' : 'Corrective Action'} {ca.actionNumber}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 400, fontSize: '10px' }}>
                      {printFormatDate(ca.createdAt, locale)}
                    </td>
                    <td style={{ fontWeight: 400, fontSize: '10px' }}>
                      {isAr
                        ? (ca.descriptionAr || ca.description)?.substring(0, 80)
                        : ca.description?.substring(0, 80)}
                      {(ca.description || ca.descriptionAr || '').length > 80 ? '...' : ''}
                    </td>
                  </tr>
                ))
              ) : null}
            </tbody>
          </table>
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

IncidentPrintContent.displayName = 'IncidentPrintContent'

export default IncidentPrintContent
