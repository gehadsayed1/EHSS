'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpaceGasReading } from '@/services/operations-safety-services/confinedSpace'

interface Props {
  data: ConfinedSpacePermitDetailType | null
  gasReadings: ConfinedSpaceGasReading[]
  isAr: boolean
  base64Logo?: string
  permitStatusLabelMap: Record<number, string>
}

const PermitPrintContent = forwardRef<HTMLDivElement, Props>(({ data, gasReadings, isAr, base64Logo, permitStatusLabelMap }, ref) => {
  if (!data) return null
  const locale = isAr ? 'ar' : 'en'
  return (
    <PrintContentWrapper
      ref={ref}
      title={isAr ? 'تصريح دخول الأماكن المغلقة' : 'Confined Space Permit'}
      isRtl={isAr}
      base64Logo={base64Logo}
      subtitle={data.permitNumber}
    >
      {/* Section 1: Overview */}
      <PrintSection title={isAr ? 'نظرة عامة' : 'Overview'} isRtl={isAr}>
        <table>
          <tbody>
            <tr>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم التصريح' : 'Permit #'}</td>
              <td style={{ width: '25%' }}>{data.permitNumber || '—'}</td>
              <td className='label' style={{ width: '25%' }}>{isAr ? 'القالب' : 'Template'}</td>
              <td style={{ width: '25%' }}>{data.templateName || '—'}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الموقع' : 'Location'}</td>
              <td>{data.location || data.locationAr || '—'}</td>
              <td className='label'>{isAr ? 'المشرف' : 'Supervisor'}</td>
              <td>{data.supervisorName || '—'}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'تاريخ البداية' : 'Start Date'}</td>
              <td>{printFormatDate(data.startDate, locale)}</td>
              <td className='label'>{isAr ? 'تاريخ النهاية' : 'End Date'}</td>
              <td>{printFormatDate(data.endDate, locale)}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
              <td>{(permitStatusLabelMap[data.status] ?? data.statusName) || '—'}</td>
              <td className='label'>{isAr ? 'مشرف السلامة' : 'Safety Supervisor'}</td>
              <td>{(data as any).safetySupervisorName || '—'}</td>
            </tr>
            <tr>
              <td className='label'>{isAr ? 'الحدود' : 'Boundaries'}</td>
              <td>{(data as any).boundariesAr || (data as any).boundaries || '—'}</td>
              <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created By'}</td>
              <td>{data.createdByName || '—'}</td>
            </tr>
          </tbody>
        </table>
        {(data as any).createdAt ? (
          <Typography sx={{ fontSize: '11px', mt: 1, fontWeight: 700 }}>
            {isAr ? 'تاريخ الإنشاء' : 'Created At'}: {printFormatDate((data as any).createdAt, locale)}
          </Typography>
        ) : null}
      </PrintSection>

      {/* Section 2: Hazards */}
      <PrintSection title={isAr ? 'المخاطر' : 'Hazards'} isRtl={isAr}>
        {!(data as any).hazards || (data as any).hazards.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد مخاطر' : 'No hazards'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الاسم' : 'Name'}</th>
                <th>{isAr ? 'الشدة' : 'Severity'}</th>
                <th>{isAr ? 'المصدر' : 'Source'}</th>
                <th>{isAr ? 'التحكم' : 'Control'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).hazards.map((h: any, hi: number) => (
                <tr key={h.id || hi}>
                  <td>{isAr ? (h.nameAr || h.name) : (h.name || h.nameAr) || '—'}</td>
                  <td>{isAr ? (h.severityAr || h.severity) : (h.severity || h.severityAr) || '—'}</td>
                  <td>{isAr ? (h.sourceAr || h.source) : (h.source || h.sourceAr) || '—'}</td>
                  <td>{isAr ? (h.controlAr || h.control) : (h.control || h.controlAr) || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 3: Entry Conditions */}
      <PrintSection title={isAr ? 'شروط الدخول' : 'Entry Conditions'} isRtl={isAr}>
        {!(data as any).entryConditions || (data as any).entryConditions.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد شروط دخول' : 'No entry conditions'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'الشرط' : 'Condition'}</th>
                <th>{isAr ? 'المتطلب' : 'Requirement'}</th>
                <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'تحقق' : 'Met'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).entryConditions.map((e: any, ei: number) => (
                <tr key={e.id || `ec-${ei}`}>
                  <td>{isAr ? (e.conditionAr || e.condition) : (e.condition || e.conditionAr) || '—'}</td>
                  <td>{isAr ? (e.requirementAr || e.requirement) : (e.requirement || e.requirementAr) || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{e.isMet ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 4: Required PPE */}
      <PrintSection title={isAr ? 'معدات الوقاية الشخصية' : 'Required PPE'} isRtl={isAr}>
        {!(data as any).ppeItems || (data as any).ppeItems.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد معدات وقاية' : 'No PPE items'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'القطعة' : 'Item Name'}</th>
                <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'تم التوفير' : 'Met'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).ppeItems.map((p: any, pi: number) => (
                <tr key={p.id || `ppe-${pi}`}>
                  <td>{isAr ? (p.nameAr || p.name) : (p.name || p.nameAr) || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{p.isMet ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 5: Safety Requirements */}
      <PrintSection title={isAr ? 'متطلبات السلامة' : 'Safety Requirements'} isRtl={isAr}>
        {!(data as any).safetyItems || (data as any).safetyItems.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد متطلبات سلامة' : 'No safety requirements'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'المتطلب' : 'Requirement Name'}</th>
                <th style={{ width: '10%', textAlign: 'center' }}>{isAr ? 'تحقق' : 'Met'}</th>
              </tr>
            </thead>
            <tbody>
              {(data as any).safetyItems.map((s: any, si: number) => (
                <tr key={s.id || `si-${si}`}>
                  <td>{isAr ? (s.nameAr || s.name) : (s.name || s.nameAr) || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{s.isMet ? '✓' : '✗'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </PrintSection>

      {/* Section 6: Workers */}
      <PrintSection title={isAr ? 'العمال' : 'Workers'} isRtl={isAr}>
        {!data.workers || data.workers.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا يوجد عمال' : 'No workers'}</Typography>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{isAr ? 'العامل' : 'Worker'}</th>
                <th>{isAr ? 'الدور' : 'Role'}</th>
                <th style={{ width: '20%', textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {data.workers.map((w: any, wi: number) => (
                <tr key={w.id || `w-${wi}`}>
                  <td>{w.workerName || w.workerNameAr || '—'}</td>
                  <td>{w.role || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{w.hasAcknowledged ? (isAr ? 'مؤكد' : 'Acknowledged') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {((data as any).totalWorkers != null || (data as any).acknowledgedWorkers != null || (data as any).completedWorkers != null) && (
          <Typography sx={{ fontSize: '11px', mt: 1, fontWeight: 700 }}>
            {isAr ? 'إجمالي العمال' : 'Total Workers'}: {(data as any).totalWorkers ?? '—'} | {isAr ? 'مؤكد' : 'Acknowledged'}: {(data as any).acknowledgedWorkers ?? '—'} | {isAr ? 'مكتمل' : 'Completed'}: {(data as any).completedWorkers ?? '—'}
          </Typography>
        )}
      </PrintSection>

      {/* Section 7: Gas Readings */}
      <PrintSection title={isAr ? 'قراءات الغاز' : 'Gas Readings'} isRtl={isAr}>
        {gasReadings.length === 0 ? (
          <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد قراءات' : 'No readings'}</Typography>
        ) : (
          gasReadings.map((g: any, gi: number) => (
            <Box key={g.id || `gas-${gi}`} sx={{ mb: 2 }}>
              <Typography sx={{ fontSize: '10px', fontWeight: 600, mb: 0.5 }}>
                {isAr ? 'القراءة في' : 'Reading at'}: {printFormatDate(g.readingTime, locale)}
              </Typography>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'النوع' : 'Type'}</th>
                    <th style={{ width: '25%', textAlign: 'center' }}>{isAr ? 'القراءة' : 'Reading'}</th>
                    <th style={{ width: '15%', textAlign: 'center' }}>{isAr ? 'النتيجة' : 'Result'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Oxygen</td>
                    <td style={{ textAlign: 'center' }}>{g.oxygenLevel ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>{g.oxygenLevel != null && g.oxygenLevel >= 19.5 && g.oxygenLevel <= 23.5 ? (isAr ? 'آمن' : 'Safe') : '—'}</td>
                  </tr>
                  <tr>
                    <td>Flammable</td>
                    <td style={{ textAlign: 'center' }}>{g.flammableGas ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>{g.flammableGas != null && g.flammableGas < 10 ? (isAr ? 'آمن' : 'Safe') : '—'}</td>
                  </tr>
                  <tr>
                    <td>CO</td>
                    <td style={{ textAlign: 'center' }}>{g.carbonMonoxide ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>{g.carbonMonoxide != null && g.carbonMonoxide < 50 ? (isAr ? 'آمن' : 'Safe') : '—'}</td>
                  </tr>
                  <tr>
                    <td>H2S</td>
                    <td style={{ textAlign: 'center' }}>{g.hydrogenSulfide ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>{g.hydrogenSulfide != null && g.hydrogenSulfide < 10 ? (isAr ? 'آمن' : 'Safe') : '—'}</td>
                  </tr>
              </tbody>
            </table>
            {(g.recordedByName || g.notes) && (
              <Typography sx={{ fontSize: '10px', fontWeight: 600, mt: 0.5 }}>
                {g.recordedByName ? `${isAr ? 'سجل بواسطة' : 'Recorded By'}: ${g.recordedByName}` : ''}
                {g.recordedByName && g.notes ? ' | ' : ''}
                {g.notes ? `${isAr ? 'ملاحظات' : 'Notes'}: ${g.notes}` : ''}
              </Typography>
            )}
          </Box>
          ))
        )}
      </PrintSection>

      {/* Section 8: Timeline */}
      <PrintSection title={isAr ? 'الجدول الزمني' : 'Timeline'} isRtl={isAr}>
        <table>
          <thead>
            <tr>
              <th>{isAr ? 'الحدث' : 'Event'}</th>
              <th style={{ width: '30%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
              <th style={{ width: '20%' }}>{isAr ? 'المستخدم' : 'User'}</th>
            </tr>
          </thead>
          <tbody>
            {data.createdAt ? (
              <tr>
                <td>{isAr ? 'تم إنشاء التصريح' : 'Permit Created'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(data.createdAt, locale)}</td>
                <td>{data.createdByName || '—'}</td>
              </tr>
            ) : null}
            {data.safetySupervisorSignedAt ? (
              <tr>
                <td>{isAr ? 'توقيع مشرف السلامة' : 'Safety Supervisor Signed'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(data.safetySupervisorSignedAt, locale)}</td>
                <td>—</td>
              </tr>
            ) : null}
            {data.workStartedAt ? (
              <tr>
                <td>{isAr ? 'بدء العمل' : 'Work Started'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(data.workStartedAt, locale)}</td>
                <td>—</td>
              </tr>
            ) : null}
            {data.workCompletedAt ? (
              <tr>
                <td>{isAr ? 'اكتمال العمل' : 'Work Completed'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(data.workCompletedAt, locale)}</td>
                <td>—</td>
              </tr>
            ) : null}
            {data.closedAt ? (
              <tr>
                <td>{isAr ? 'إغلاق التصريح' : 'Permit Closed'}</td>
                <td style={{ textAlign: 'center' }}>{printFormatDate(data.closedAt, locale)}</td>
                <td>{data.closedByName || '—'}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </PrintSection>

      {/* Section 9: Signatures */}
      <PrintSection title={isAr ? 'التوقيعات' : 'Signatures'} isRtl={isAr}>
        <table>
          <thead>
            <tr>
              <th>{isAr ? 'النوع' : 'Type'}</th>
              <th style={{ width: '20%', textAlign: 'center' }}>{isAr ? 'الحالة' : 'Status'}</th>
              <th style={{ width: '30%', textAlign: 'center' }}>{isAr ? 'التاريخ' : 'Date'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{isAr ? 'مشرف السلامة' : 'Safety Supervisor'}</td>
              <td style={{ textAlign: 'center' }}>
                {data.safetySupervisorSignature?.startsWith('data:image')
                  ? <img src={data.safetySupervisorSignature} alt='' style={{ maxHeight: 28 }} />
                  : data.safetySupervisorSignature
                    ? (isAr ? 'تم التوقيع' : 'Signed')
                    : (isAr ? 'غير موقع' : 'Not Signed')}
              </td>
              <td style={{ textAlign: 'center' }}>{printFormatDate(data.safetySupervisorSignedAt, locale)}</td>
            </tr>
            <tr>
              <td>{isAr ? 'بدء العمل' : 'Work Start'}</td>
              <td style={{ textAlign: 'center' }}>
                {data.workStartSignature?.startsWith('data:image')
                  ? <img src={data.workStartSignature} alt='' style={{ maxHeight: 28 }} />
                  : data.workStartSignature
                    ? (isAr ? 'تم التوقيع' : 'Signed')
                    : (isAr ? 'غير موقع' : 'Not Signed')}
              </td>
              <td style={{ textAlign: 'center' }}>{printFormatDate(data.workStartedAt, locale)}</td>
            </tr>
            <tr>
              <td>{isAr ? 'اكتمال العمل' : 'Work Completed'}</td>
              <td style={{ textAlign: 'center' }}>
                {data.workCompletedSignature?.startsWith('data:image')
                  ? <img src={data.workCompletedSignature} alt='' style={{ maxHeight: 28 }} />
                  : data.workCompletedSignature
                    ? (isAr ? 'تم التوقيع' : 'Signed')
                    : (isAr ? 'غير موقع' : 'Not Signed')}
              </td>
              <td style={{ textAlign: 'center' }}>{printFormatDate(data.workCompletedAt, locale)}</td>
            </tr>
            <tr>
              <td>{isAr ? 'الإغلاق' : 'Closure'}</td>
              <td style={{ textAlign: 'center' }}>
                {data.closeSignature?.startsWith('data:image')
                  ? <img src={data.closeSignature} alt='' style={{ maxHeight: 28 }} />
                  : data.closeSignature
                    ? (isAr ? 'تم التوقيع' : 'Signed')
                    : (isAr ? 'غير موقع' : 'Not Signed')}
              </td>
              <td style={{ textAlign: 'center' }}>{printFormatDate(data.closedAt, locale)}</td>
            </tr>
          </tbody>
        </table>
      </PrintSection>
    </PrintContentWrapper>
  )
})
PermitPrintContent.displayName = 'PermitPrintContent'
export default PermitPrintContent
