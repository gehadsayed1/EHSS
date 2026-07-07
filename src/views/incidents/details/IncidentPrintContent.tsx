'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'
import type { CorrectiveAction } from '@/types/incidents/capa'
import type { IncidentAttachment } from '@/types/incidents/attachment'

interface Props {
  incident: IncidentDetails | null
  witnesses?: any[]
  correctiveActions?: CorrectiveAction[]
  attachments?: IncidentAttachment[]
  isAr: boolean
  base64Logo?: string
  /** Record of URL → base64 data URL for injury/attachment images */
  base64Images?: Record<string, string>
}

function isImageFile(fileName: string | null | undefined): boolean {
  if (!fileName) return false
  const ext = fileName.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '')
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

const IncidentPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ incident, witnesses, correctiveActions, attachments, isAr, base64Logo, base64Images }, ref) => {
    if (!incident) return null

    const location = isAr ? (incident.locationAr || incident.location) : (incident.location || incident.locationAr)
    const description = isAr ? (incident.descriptionAr || incident.description) : (incident.description || incident.descriptionAr)
    const recoveryAction = isAr ? (incident.recoveryActionAr || incident.recoveryAction) : (incident.recoveryAction || incident.recoveryActionAr)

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
                  {isAr ? 'بلاغ حادثة' : 'Incident Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {incident.incidentNumber}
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
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم البلاغ' : 'Incident #'}</td>
                  <td style={{ width: '25%' }}>{incident.incidentNumber}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'النوع' : 'Type'}</td>
                  <td style={{ width: '25%' }}>{incident.typeName || '—'}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'التاريخ والوقت' : 'Date & Time'}</td>
                  <td>{formatDate(incident.incidentDateTime, isAr ? 'ar' : 'en')}</td>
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
                  <td className='label'>{isAr ? 'المسؤول المباشر' : 'Direct Officer'}</td>
                  <td>{incident.directOfficerName || (isAr ? 'غير معين' : 'Not Assigned')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'إزالة المخاطر' : 'Hazards Removed'}</td>
                  <td>{incident.hazardsRemoved ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
                  <td className='label'>{isAr ? 'إصلاح المعدات' : 'Equipment Repaired'}</td>
                  <td>{incident.equipmentRepaired ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'يتطلب تحقيق' : 'Requires Investigation'}</td>
                  <td colSpan={3}>{incident.requiresInvestigation ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}</td>
                </tr>
              </tbody>
            </table>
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
            {recoveryAction ? (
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
            ) : null}
            {incident.decisionJustification ? (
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
            ) : null}
          </Box>

          {/* Section 2: Injuries */}
          {incident.injuries && incident.injuries.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'الإصابات' : 'Injuries'}
              </Typography>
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
              {incident.injuries.filter(inj => inj.injuryImageUrl).length > 0 ? (
                <Box sx={{ mt: 1 }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 600, mb: 1 }}>{isAr ? 'صور الإصابات' : 'Injury Images'}</Typography>
              {incident.injuries.filter(inj => inj.injuryImageUrl).map((inj, i) => (
                  <Box key={`img-${i}`} sx={{ display: 'inline-block', mr: 1, mb: 1, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: '9px', mb: 0.5 }}>{inj.personName}</Typography>
                    <img src={getImgSrc(inj.injuryImageUrl) || ''} alt='injury' style={{ maxHeight: 120, maxWidth: 160, border: '1px solid #ccc' }} />
                  </Box>
                ))}
                </Box>
              ) : null}
            </Box>
          ) : null}

          {/* Section 3: Witnesses */}
          {witnesses && witnesses.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'الشهود' : 'Witnesses'}
              </Typography>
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
                      <td style={{ fontWeight: 400 }}>
                        {w.contactNumber || ''}{w.email ? ` (${w.email})` : ''}
                      </td>
                      <td style={{ fontWeight: 400, maxWidth: 200 }}>{w.statement || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          ) : null}

          {/* Section 4: Causes */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'تحليل الأسباب' : 'Causes Analysis'}
            </Typography>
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
                </tr>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'الأسباب الجذرية' : 'Root Causes'}</td>
                  <td style={{ fontWeight: 400 }}>
                    {incident.causesName?.length > 0
                      ? incident.causesName.join(', ')
                      : parseCauses(incident.causes).length > 0
                        ? (isAr ? 'محدد' : 'Selected') + ` (${parseCauses(incident.causes).length})`
                        : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 5: Investigations */}
          {incident.investigations && incident.investigations.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'التحقيقات' : 'Investigations'}
              </Typography>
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
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(inv.startDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(inv.dueDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400 }}>{inv.statusName || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {incident.investigations.filter(inv => inv.teamMembers?.length > 0).length > 0 ? (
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
              ) : null}
            </Box>
          ) : null}

          {/* Section 6: Corrective Actions */}
          {correctiveActions && correctiveActions.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'الإجراءات التصحيحية' : 'Corrective Actions'}
              </Typography>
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
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(ca.dueDate, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400 }}>{ca.statusName || '—'}</td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{ca.completedAt ? formatDate(ca.completedAt, isAr ? 'ar' : 'en') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {correctiveActions.filter(ca => ca.completionSignature).length > 0 ? (
                <Box sx={{ mt: 1 }}>
                  <Typography sx={{ fontSize: '11px', fontWeight: 600, mb: 1 }}>{isAr ? 'التوقيعات' : 'Signatures'}</Typography>
                  <table>
                    <thead>
                      <tr>
                        <th>{isAr ? 'الإجراء' : 'Action'}</th>
                        <th>{isAr ? 'التوقيع' : 'Signature'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {correctiveActions.filter(ca => ca.completionSignature).map((ca, i) => (
                        <tr key={`sig-${i}`}>
                          <td style={{ fontWeight: 400 }}>{ca.actionNumber}</td>
                          <td>
                            {ca.completionSignature?.startsWith('data:image') ? (
                              <img src={ca.completionSignature} alt='signature' style={{ maxHeight: 30 }} />
                            ) : (
                              <span style={{ fontWeight: 400 }}>{isAr ? 'موقع' : 'Signed'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Box>
              ) : null}
            </Box>
          ) : null}

          {/* Section 7: Attachments */}
          {attachments && attachments.length > 0 ? (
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
                    <th>{isAr ? 'الوصف' : 'Description'}</th>
                  </tr>
                </thead>
                <tbody>
                  {attachments.map((att, i) => (
                    <tr key={att.id || i}>
                      <td style={{ fontWeight: 400 }}>{att.fileName || '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.fileType || '—'}</td>
                      <td style={{ fontWeight: 400 }}>{formatFileSize(att.fileSize)}</td>
                      <td style={{ fontWeight: 400 }}>{att.uploadedByName || '—'}</td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>{formatDate(att.uploadedAt, isAr ? 'ar' : 'en')}</td>
                      <td style={{ fontWeight: 400 }}>{att.description || '—'}</td>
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
                      src={getImgSrc(att.fileUrl) || ''}
                      alt={att.fileName || 'attachment'}
                      style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain', border: '1px solid #ccc' }}
                    />
                  </Box>
                ))}
                </Box>
              ) : null}
            </Box>
          ) : null}

          {/* Section 8: Timeline */}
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
                  <td style={{ fontWeight: 700 }}>{isAr ? 'تم إنشاء البلاغ' : 'Incident Created'}</td>
                  <td style={{ textAlign: 'center', fontWeight: 400 }}>
                    {formatDate(incident.incidentDateTime, isAr ? 'ar' : 'en')}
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
                        {formatDate(ca.createdAt, isAr ? 'ar' : 'en')}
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
IncidentPrintContent.displayName = 'IncidentPrintContent'
export default IncidentPrintContent
