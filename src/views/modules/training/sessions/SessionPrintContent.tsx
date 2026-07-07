'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { TrainingSession, SessionAttendance } from '@/types/training'

interface Props {
  session: TrainingSession | null
  attendances?: SessionAttendance[]
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch {
    return dateStr
  }
}

function formatDateOnly(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    })
  } catch {
    return dateStr
  }
}

const SessionPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ session, attendances, isAr, base64Logo }, ref) => {
    if (!session) return null

    const programTitle = isAr
      ? (session.programNameAr || session.programName || session.sessionNumber || '—')
      : (session.programName || session.programNameAr || session.sessionNumber || '—')
    const location = isAr ? (session.locationAr || session.location) : (session.location || session.locationAr)
    const trainerName = isAr
      ? (session.trainerNameAr || session.trainerName || session.externalTrainerNameAr || session.externalTrainerName || '—')
      : (session.trainerName || session.trainerNameAr || session.externalTrainerName || session.externalTrainerNameAr || '—')

    const plannedN = session.plannedParticipants ?? session.capacity ?? 0
    const actualN = session.actualParticipants ?? session.attendeesCount ?? 0

    const statusMap: Record<string, string> = {
      '0': isAr ? 'مخطط' : 'Planned',
      '1': isAr ? 'قيد التنفيذ' : 'In Progress',
      '2': isAr ? 'مكتمل' : 'Completed',
      '3': isAr ? 'ملغي' : 'Cancelled',
      planned: isAr ? 'مخطط' : 'Planned',
      in_progress: isAr ? 'قيد التنفيذ' : 'In Progress',
      inprogress: isAr ? 'قيد التنفيذ' : 'In Progress',
      completed: isAr ? 'مكتمل' : 'Completed',
      cancelled: isAr ? 'ملغي' : 'Cancelled'
    }
    const statusText = statusMap[String(session.status).toLowerCase()] || String(session.status)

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
          #pdf-root th, #pdf-root td { border: 1px solid #ccc; padding: 6px 8px; text-align: ${isAr ? 'right' : 'left'}; font-size: 11px; vertical-align: top; }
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
                  {isAr ? 'تقرير الدورة التدريبية' : 'Training Session Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {session.sessionNumber || programTitle}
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
          {/* Section 1: Session Overview */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'نظرة عامة على الدورة' : 'Session Overview'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم الدورة' : 'Session #'}</td>
                  <td style={{ width: '25%' }}>{session.sessionNumber || '—'}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'البرنامج' : 'Program'}</td>
                  <td style={{ width: '25%' }}>{programTitle}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                  <td>{statusText}</td>
                  <td className='label'>{isAr ? 'المدرب' : 'Trainer'}</td>
                  <td>{trainerName}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
                  <td>{location || '—'}</td>
                  <td className='label'>{isAr ? 'المشاركون' : 'Participants'}</td>
                  <td>{`${actualN} / ${plannedN}`}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'تاريخ البداية' : 'Start Date'}</td>
                  <td>{formatDateOnly(session.startDate, isAr ? 'ar' : 'en')}</td>
                  <td className='label'>{isAr ? 'تاريخ النهاية' : 'End Date'}</td>
                  <td>{formatDateOnly(session.endDate, isAr ? 'ar' : 'en')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'وقت البداية' : 'Start Time'}</td>
                  <td>{session.startTime ? formatDate(session.startTime, isAr ? 'ar' : 'en') : '—'}</td>
                  <td className='label'>{isAr ? 'وقت النهاية' : 'End Time'}</td>
                  <td>{session.endTime ? formatDate(session.endTime, isAr ? 'ar' : 'en') : '—'}</td>
                </tr>
              </tbody>
            </table>
            {session.onlineLink ? (
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الرابط الإلكتروني' : 'Online Link'}</td>
                      <td style={{ fontWeight: 400 }}>{session.onlineLink}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            ) : null}
          </Box>

          {/* Section 2: Attendance */}
          {attendances && attendances.length > 0 ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'سجل الحضور' : 'Attendance Records'}
              </Typography>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'الموظف' : 'Employee'}</th>
                    <th>{isAr ? 'وقت الحضور' : 'Attendance Time'}</th>
                    <th>{isAr ? 'وقت المغادرة' : 'Departure Time'}</th>
                    <th>{isAr ? 'الحالة' : 'Status'}</th>
                    <th>{isAr ? 'ملاحظات' : 'Notes'}</th>
                  </tr>
                </thead>
                <tbody>
                  {attendances.map((att, i) => (
                    <tr key={att.id || i}>
                      <td style={{ fontWeight: 400 }}>
                        {isAr ? (att.employeeNameAr || att.employeeName) : (att.employeeName || att.employeeNameAr) || '—'}
                      </td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>
                        {att.attendanceTime ? formatDate(att.attendanceTime, isAr ? 'ar' : 'en') : '—'}
                      </td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>
                        {att.departureTime ? formatDate(att.departureTime, isAr ? 'ar' : 'en') : '—'}
                      </td>
                      <td style={{ fontWeight: 400 }}>{att.statusName || '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '35%' }}>{isAr ? 'إجمالي الحضور' : 'Total Attendees'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{attendances.length}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            </Box>
          ) : null}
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

SessionPrintContent.displayName = 'SessionPrintContent'
export default SessionPrintContent
