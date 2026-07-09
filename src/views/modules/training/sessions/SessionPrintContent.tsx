'use client'

import { forwardRef } from 'react'

import { Box } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import PrintSignature from '@/components/shared/PrintSignature'
import { printFormatDate } from '@/utils/print/formatDate'

import type { TrainingSession, SessionAttendance } from '@/types/training'

interface Props {
  session: TrainingSession | null
  attendances?: SessionAttendance[]
  isAr: boolean
  base64Logo?: string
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
    const locale = isAr ? 'ar' : 'en'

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
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير الدورة التدريبية' : 'Training Session Report'}
        isRtl={isAr}
        base64Logo={base64Logo}
        subtitle={session.sessionNumber || programTitle}
      >
        {/* Section 1: Session Overview */}
        <PrintSection title={isAr ? 'نظرة عامة على الدورة' : 'Session Overview'} isRtl={isAr}>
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
                <td>{formatDateOnly(session.startDate, locale)}</td>
                <td className='label'>{isAr ? 'تاريخ النهاية' : 'End Date'}</td>
                <td>{formatDateOnly(session.endDate, locale)}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'وقت البداية' : 'Start Time'}</td>
                <td>{session.startTime ? printFormatDate(session.startTime, locale) : '—'}</td>
                <td className='label'>{isAr ? 'وقت النهاية' : 'End Time'}</td>
                <td>{session.endTime ? printFormatDate(session.endTime, locale) : '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'سنة الخطة' : 'Plan Year'}</td>
                <td>{session.planYear ?? '—'}</td>
                <td className='label'>{isAr ? 'المدة (ساعات)' : 'Duration (hrs)'}</td>
                <td>{session.durationHours ?? '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'التصنيف' : 'Category'}</td>
                <td>{session.category ?? '—'}</td>
                <td className='label'>{isAr ? 'مسجل' : 'Recording'}</td>
                <td>{session.recordingUrl ? (isAr ? 'متاح' : 'Available') : '—'}</td>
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
        </PrintSection>

        {/* Section 2: Attendance */}
        {attendances && attendances.length > 0 ? (
          <PrintSection title={isAr ? 'سجل الحضور' : 'Attendance Records'} isRtl={isAr}>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'الموظف' : 'Employee'}</th>
                    <th>{isAr ? 'وقت الحضور' : 'Attendance Time'}</th>
                    <th>{isAr ? 'وقت المغادرة' : 'Departure Time'}</th>
                    <th>{isAr ? 'الحالة' : 'Status'}</th>
                    <th>{isAr ? 'التقييم' : 'Rating'}</th>
                    <th>{isAr ? 'درجة القبلي' : 'Pre-Test'}</th>
                    <th>{isAr ? 'درجة البعدي' : 'Post-Test'}</th>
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
                        {att.attendanceTime ? printFormatDate(att.attendanceTime, locale) : '—'}
                      </td>
                      <td style={{ fontWeight: 400, fontSize: '10px' }}>
                        {att.departureTime ? printFormatDate(att.departureTime, locale) : '—'}
                      </td>
                      <td style={{ fontWeight: 400 }}>{att.statusName || '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.ratingStars != null ? `${att.ratingStars}★` : att.rating ?? '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.preTestScore != null ? att.preTestScore : '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.postTestScore != null ? att.postTestScore : '—'}</td>
                      <td style={{ fontWeight: 400 }}>{att.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {attendances.some(a => a.signature) && (
                <Box sx={{ mt: 2 }}>
                  {attendances.filter(a => a.signature).map(att => (
                    <PrintSignature
                      key={`sig-${att.id}`}
                      role={isAr ? `توقيع ${att.employeeName}` : `${att.employeeName} Signature`}
                      signatureSrc={att.signature!}
                      isSigned={true}
                      isRtl={isAr}
                    />
                  ))}
                </Box>
              )}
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
          </PrintSection>
        ) : null}
      </PrintContentWrapper>
    )
  }
)

SessionPrintContent.displayName = 'SessionPrintContent'
export default SessionPrintContent
