'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpaceGasReading } from '@/services/operations-safety-services/confinedSpace'

interface Props {
  data: ConfinedSpacePermitDetailType | null
  gasReadings: ConfinedSpaceGasReading[]
  isAr: boolean
  base64Logo?: string
  permitStatusLabelMap: Record<number, string>
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch { return dateStr }
}

const PermitPrintContent = forwardRef<HTMLDivElement, Props>(({ data, gasReadings, isAr, base64Logo, permitStatusLabelMap }, ref) => {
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
                {isAr ? 'تصريح دخول الأماكن المغلقة' : 'Confined Space Permit'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {data.permitNumber}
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
                <td>{formatDate(data.startDate, isAr ? 'ar' : 'en')}</td>
                <td className='label'>{isAr ? 'تاريخ النهاية' : 'End Date'}</td>
                <td>{formatDate(data.endDate, isAr ? 'ar' : 'en')}</td>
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
              {isAr ? 'تاريخ الإنشاء' : 'Created At'}: {formatDate((data as any).createdAt, isAr ? 'ar' : 'en')}
            </Typography>
          ) : null}
        </Box>

        {/* Section 2: Hazards */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'المخاطر' : 'Hazards'}
          </Typography>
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
        </Box>

        {/* Section 3: Entry Conditions */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'شروط الدخول' : 'Entry Conditions'}
          </Typography>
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
        </Box>

        {/* Section 4: Required PPE */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'معدات الوقاية الشخصية' : 'Required PPE'}
          </Typography>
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
        </Box>

        {/* Section 5: Safety Requirements */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'متطلبات السلامة' : 'Safety Requirements'}
          </Typography>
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
        </Box>

        {/* Section 6: Workers */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'العمال' : 'Workers'}
          </Typography>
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
        </Box>

        {/* Section 7: Gas Readings */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'قراءات الغاز' : 'Gas Readings'}
          </Typography>
          {gasReadings.length === 0 ? (
            <Typography sx={{ fontSize: '11px', fontWeight: 700 }}>{isAr ? 'لا توجد قراءات' : 'No readings'}</Typography>
          ) : (
            gasReadings.map((g: any, gi: number) => (
              <Box key={g.id || `gas-${gi}`} sx={{ mb: 2 }}>
                <Typography sx={{ fontSize: '10px', fontWeight: 600, mb: 0.5 }}>
                  {isAr ? 'القراءة في' : 'Reading at'}: {formatDate(g.readingTime, isAr ? 'ar' : 'en')}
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
        </Box>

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
                <th style={{ width: '20%' }}>{isAr ? 'المستخدم' : 'User'}</th>
              </tr>
            </thead>
            <tbody>
              {data.createdAt ? (
                <tr>
                  <td>{isAr ? 'تم إنشاء التصريح' : 'Permit Created'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.createdAt, isAr ? 'ar' : 'en')}</td>
                  <td>{data.createdByName || '—'}</td>
                </tr>
              ) : null}
              {data.safetySupervisorSignedAt ? (
                <tr>
                  <td>{isAr ? 'توقيع مشرف السلامة' : 'Safety Supervisor Signed'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.safetySupervisorSignedAt, isAr ? 'ar' : 'en')}</td>
                  <td>—</td>
                </tr>
              ) : null}
              {data.workStartedAt ? (
                <tr>
                  <td>{isAr ? 'بدء العمل' : 'Work Started'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.workStartedAt, isAr ? 'ar' : 'en')}</td>
                  <td>—</td>
                </tr>
              ) : null}
              {data.workCompletedAt ? (
                <tr>
                  <td>{isAr ? 'اكتمال العمل' : 'Work Completed'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.workCompletedAt, isAr ? 'ar' : 'en')}</td>
                  <td>—</td>
                </tr>
              ) : null}
              {data.closedAt ? (
                <tr>
                  <td>{isAr ? 'إغلاق التصريح' : 'Permit Closed'}</td>
                  <td style={{ textAlign: 'center' }}>{formatDate(data.closedAt, isAr ? 'ar' : 'en')}</td>
                  <td>{data.closedByName || '—'}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </Box>

        {/* Section 9: Signatures */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
            {isAr ? 'التوقيعات' : 'Signatures'}
          </Typography>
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
                <td style={{ textAlign: 'center' }}>{formatDate(data.safetySupervisorSignedAt, isAr ? 'ar' : 'en')}</td>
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
                <td style={{ textAlign: 'center' }}>{formatDate(data.workStartedAt, isAr ? 'ar' : 'en')}</td>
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
                <td style={{ textAlign: 'center' }}>{formatDate(data.workCompletedAt, isAr ? 'ar' : 'en')}</td>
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
                <td style={{ textAlign: 'center' }}>{formatDate(data.closedAt, isAr ? 'ar' : 'en')}</td>
              </tr>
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
PermitPrintContent.displayName = 'PermitPrintContent'
export default PermitPrintContent
