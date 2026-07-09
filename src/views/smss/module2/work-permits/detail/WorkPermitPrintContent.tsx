'use client'

import { forwardRef } from 'react'

import { Box, Typography } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import PrintSignature from '@/components/shared/PrintSignature'
import { printFormatDate } from '@/utils/print/formatDate'

interface Props {
  permit: any
  isAr: boolean
  base64Logo?: string
  permitStatusLabelMap?: Record<number, string>
}

const WorkPermitPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ permit, isAr, base64Logo, permitStatusLabelMap = {} }, ref) => {
    const locale = isAr ? 'ar' : 'en'
    const yesNo = (val: boolean) => val ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير تصريح العمل' : 'Work Permit Report'}
        isRtl={isAr}
        base64Logo={base64Logo}
        subtitle={`${permit.permitNumber} — ${new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`}
      >
        {/* 1. BASIC INFO */}
        <PrintSection title={isAr ? 'معلومات أساسية' : 'Basic Information'} isRtl={isAr}>
          <table>
            <tbody>
              {[
                { label: isAr ? 'رقم التصريح' : 'Permit Number', value: permit.permitNumber },
                { label: isAr ? 'القالب' : 'Template', value: permit.templateName },
                { label: isAr ? 'الحالة' : 'Status', value: permitStatusLabelMap[permit.status] ?? permit.statusName ?? permit.statusNameAr },
                { label: isAr ? 'الموقع' : 'Location', value: permit.location || permit.locationAr },
                { label: isAr ? 'تاريخ الإصدار' : 'Issue Date', value: permit.issueDate ? printFormatDate(permit.issueDate, locale) : '—' },
                { label: isAr ? 'وقت البداية' : 'Start Time', value: permit.startTime ? printFormatDate(permit.startTime, locale) : '—' },
                { label: isAr ? 'وقت النهاية' : 'End Time', value: permit.endTime ? printFormatDate(permit.endTime, locale) : '—' },
                { label: isAr ? 'تاريخ الإنشاء' : 'Created At', value: permit.createdAt ? printFormatDate(permit.createdAt, locale) : '—' },
                { label: isAr ? 'تم الإنشاء بواسطة' : 'Created By', value: permit.createdByName || permit.createdByNameAr },
              ].map((r, i) => (
                <tr key={i}>
                  <td className='label' style={{ width: '35%' }}>{r.label}</td>
                  <td style={{ fontWeight: 400 }}>{r.value || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintSection>

        {/* 2. ASSIGNED PERSONS */}
        <PrintSection title={isAr ? 'الأشخاص المعينون' : 'Assigned Persons'} isRtl={isAr}>
          <table>
            <tbody>
              {[
                { label: isAr ? 'المنفذ' : 'Executor', value: permit.executorName || permit.executorNameAr },
                { label: isAr ? 'مشرف السلامة' : 'Safety Supervisor', value: permit.safetySupervisorName },
                { label: isAr ? 'رئيس القسم الطالب' : 'Dept. Head', value: permit.requestedByDeptHeadName },
                { label: isAr ? 'مشرف المجموعة الطالب' : 'Group Supervisor', value: permit.requestedByGroupSupervisorName },
              ].map((r, i) => (
                <tr key={i}>
                  <td className='label' style={{ width: '35%' }}>{r.label}</td>
                  <td style={{ fontWeight: 400 }}>{r.value || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintSection>

        {/* 2.5 FORM DATA */}
        {(permit as any).formData && Object.keys((permit as any).formData).length > 0 && (
          <PrintSection title={isAr ? 'بيانات النموذج' : 'Form Data'} isRtl={isAr}>
            {(permit as any).formData.ppe && Array.isArray((permit as any).formData.ppe) && (permit as any).formData.ppe.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1, color: '#1B2A4A' }}>
                  {isAr ? 'معدات الوقاية الشخصية' : 'PPE Items'}
                </Typography>
                <table>
                  <thead>
                    <tr>
                      <th className='print-table-header'>{isAr ? 'الاسم' : 'Name'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(permit as any).formData.ppe.map((item: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 400 }}>{typeof item === 'string' ? item : item.name || item.title || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}
            {(permit as any).formData.hazards && Array.isArray((permit as any).formData.hazards) && (permit as any).formData.hazards.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1, color: '#1B2A4A' }}>
                  {isAr ? 'المخاطر' : 'Hazards'}
                </Typography>
                <table>
                  <thead>
                    <tr>
                      <th className='print-table-header'>{isAr ? 'الاسم' : 'Name'}</th>
                      <th className='print-table-header'>{isAr ? 'الشدة' : 'Severity'}</th>
                      <th className='print-table-header'>{isAr ? 'المصدر' : 'Source'}</th>
                      <th className='print-table-header'>{isAr ? 'التحكم' : 'Control'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(permit as any).formData.hazards.map((item: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 400 }}>{item.name || item.hazardName || '—'}</td>
                        <td style={{ fontWeight: 400 }}>{item.severity || item.severityLevel || '—'}</td>
                        <td style={{ fontWeight: 400 }}>{item.source || '—'}</td>
                        <td style={{ fontWeight: 400 }}>{item.control || item.controlMeasure || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}
            {(permit as any).formData.entryConditions && Array.isArray((permit as any).formData.entryConditions) && (permit as any).formData.entryConditions.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1, color: '#1B2A4A' }}>
                  {isAr ? 'شروط الدخول' : 'Entry Conditions'}
                </Typography>
                <table>
                  <thead>
                    <tr>
                      <th className='print-table-header'>{isAr ? 'الشرط' : 'Condition'}</th>
                      <th className='print-table-header'>{isAr ? 'القيمة' : 'Value'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(permit as any).formData.entryConditions.map((item: any, i: number) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 400 }}>{item.name || item.condition || item.label || '—'}</td>
                        <td style={{ fontWeight: 400 }}>{item.value !== undefined ? String(item.value) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Box>
            )}
            {(permit as any).formData.fireWatchRequired !== undefined && (
              <Box sx={{ mb: 2 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '35%' }}>
                        {isAr ? 'مطلوب مراقب حريق' : 'Fire Watch Required'}
                      </td>
                      <td>{yesNo((permit as any).formData.fireWatchRequired)}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            )}
            {Object.entries((permit as any).formData).filter(([key, val]) =>
              !['ppe', 'hazards', 'entryConditions', 'fireWatchRequired'].includes(key) &&
              (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
            ).length > 0 && (
              <table>
                <tbody>
                  {Object.entries((permit as any).formData).filter(([key, val]) =>
                    !['ppe', 'hazards', 'entryConditions', 'fireWatchRequired'].includes(key) &&
                    (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
                  ).map(([key, val], i) => (
                    <tr key={i}>
                      <td className='label' style={{ width: '35%' }}>{key}</td>
                      <td>{typeof val === 'boolean' ? yesNo(val) : String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </PrintSection>
        )}

        {/* 3. REQUIREMENTS */}
        <PrintSection title={isAr ? 'المتطلبات' : 'Requirements'} isRtl={isAr}>
          {!permit.requirements || permit.requirements.length === 0 ? (
            <Typography sx={{ fontSize: '11px', color: '#5A6C7D' }}>{isAr ? 'لا توجد متطلبات' : 'No requirements'}</Typography>
          ) : (
            <table>
              <thead>
                <tr>
                  <th className='print-table-header'>{isAr ? 'البند' : 'Item'}</th>
                  <th className='print-table-header'>{isAr ? 'التصنيف' : 'Category'}</th>
                  <th className='print-table-header' style={{ textAlign: 'center', width: 80 }}>{isAr ? 'مكتمل' : 'Done'}</th>
                  <th className='print-table-header'>{isAr ? 'ملاحظات' : 'Notes'}</th>
                </tr>
              </thead>
              <tbody>
                {permit.requirements.map((req: any) => (
                  <tr key={req.id}>
                    <td style={{ fontWeight: 400 }}>{isAr && req.nameAr ? req.nameAr : req.name}</td>
                    <td style={{ fontWeight: 400 }}>{req.category || '—'}</td>
                    <td style={{ textAlign: 'center', fontWeight: 400 }}>{req.isChecked ? '✓' : '—'}</td>
                    <td style={{ fontWeight: 400 }}>{req.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </PrintSection>

        {/* 4. WORKERS */}
        <PrintSection title={isAr ? 'العمال' : 'Workers'} isRtl={isAr}>
          {!permit.workers || permit.workers.length === 0 ? (
            <Typography sx={{ fontSize: '11px', color: '#5A6C7D' }}>{isAr ? 'لا يوجد عمال' : 'No workers'}</Typography>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th className='print-table-header'>{isAr ? 'العامل' : 'Worker'}</th>
                    <th className='print-table-header' style={{ textAlign: 'center', width: 80 }}>{isAr ? 'مؤكد' : 'Acked'}</th>
                    <th className='print-table-header'>{isAr ? 'تاريخ التأكيد' : 'Ack. Date'}</th>
                  </tr>
                </thead>
                <tbody>
                  {permit.workers.map((w: any) => (
                    <tr key={w.id}>
                      <td style={{ fontWeight: 400 }}>{w.workerName}</td>
                      <td style={{ textAlign: 'center', fontWeight: 400 }}>{w.isAcknowledged ? '✓' : '—'}</td>
                      <td style={{ fontWeight: 400 }}>{w.acknowledgedAt ? printFormatDate(w.acknowledgedAt, locale) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Box sx={{ mt: 1 }}>
                <table>
                  <tbody>
                    <tr>
                      <td className='label' style={{ width: '35%' }}>{isAr ? 'الإجمالي' : 'Total Workers'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{permit.workers.length}</td>
                    </tr>
                    <tr>
                      <td className='label' style={{ width: '35%' }}>{isAr ? 'مؤكد' : 'Acknowledged'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 400 }}>{permit.workers.filter((w: any) => w.isAcknowledged).length}</td>
                    </tr>
                    <tr>
                      <td className='label' style={{ width: '35%' }}>{isAr ? 'قيد الانتظار' : 'Pending'}</td>
                      <td style={{ textAlign: 'center', fontWeight: 400 }}>{permit.workers.filter((w: any) => !w.isAcknowledged).length}</td>
                    </tr>
                  </tbody>
                </table>
              </Box>
            </>
          )}
        </PrintSection>

        {/* 5. SIGNATURES */}
        <PrintSection title={isAr ? 'التوقيعات' : 'Signatures'} isRtl={isAr}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {[
              { role: isAr ? 'رئيس القسم' : 'Dept. Head', name: permit.requestedByDeptHeadName, signed: permit.isDeptHeadSigned, biometricData: permit.deptHeadSignature, date: permit.deptHeadSignedAt },
              { role: isAr ? 'مشرف المجموعة' : 'Group Supervisor', name: permit.requestedByGroupSupervisorName, signed: permit.isGroupSupervisorSigned, biometricData: permit.groupSupervisorSignature, date: permit.groupSupervisorSignedAt },
              { role: isAr ? 'مشرف السلامة' : 'Safety Supervisor', name: permit.safetySupervisorName, signed: permit.isSafetySupervisorSigned, biometricData: permit.safetySupervisorSignature, date: permit.safetySupervisorSignedAt },
              { role: isAr ? 'المنفذ' : 'Executor', name: permit.executorName || permit.executorNameAr, signed: permit.isExecutorCompleted, biometricData: permit.executorCompletionSignature, date: permit.executorCompletedAt },
              { role: isAr ? 'مدير السلامة' : 'Safety Manager', name: undefined, signed: permit.isSafetyManagerClosed, biometricData: permit.safetyManagerSignature, date: permit.safetyManagerClosedAt },
            ].filter(s => s.signed).map((s, i) => (
              <Box key={i} sx={{ flex: '1 1 180px', maxWidth: '45%' }}>
                <PrintSignature
                  role={s.role}
                  name={s.name}
                  biometricData={s.biometricData}
                  isSigned={s.signed}
                  date={s.date ? printFormatDate(s.date, locale) : undefined}
                  isRtl={isAr}
                />
              </Box>
            ))}
            {(!permit.isDeptHeadSigned && !permit.isGroupSupervisorSigned && !permit.isSafetySupervisorSigned && !permit.isExecutorCompleted && !permit.isSafetyManagerClosed) && (
              <Typography sx={{ fontSize: '11px', color: '#5A6C7D' }}>
                {isAr ? 'لا توجد توقيعات بعد' : 'No signatures yet'}
              </Typography>
            )}
          </Box>
        </PrintSection>

        {/* 6. TIMELINE */}
        <PrintSection title={isAr ? 'الجدول الزمني' : 'Timeline'} isRtl={isAr}>
          <table>
            <thead>
              <tr>
                <th className='print-table-header'>{isAr ? 'الحدث' : 'Event'}</th>
                <th className='print-table-header'>{isAr ? 'الوصف' : 'Description'}</th>
                <th className='print-table-header' style={{ textAlign: 'center', width: 140 }}>{isAr ? 'التاريخ' : 'Date'}</th>
              </tr>
            </thead>
            <tbody>
              {[
                { event: 'Permit Created', eventAr: 'تم إنشاء التصريح', desc: `Permit created by ${permit.createdByName || permit.createdByNameAr || ''}`, descAr: `تم إنشاء التصريح بواسطة ${permit.createdByName || permit.createdByNameAr || ''}`, date: permit.createdAt },
                permit.isDeptHeadSigned ? { event: 'Dept. Head Signed', eventAr: 'توقيع رئيس القسم', desc: 'Approved by Dept. Head (Draft → Pending)', descAr: 'تمت الموافقة من رئيس القسم (مسودة ← قيد الانتظار)', date: permit.deptHeadSignedAt } : null,
                permit.isGroupSupervisorSigned ? { event: 'Group Supervisor Signed', eventAr: 'توقيع مشرف المجموعة', desc: 'Approved by Group Supervisor (Pending → Under Review)', descAr: 'تمت الموافقة من مشرف المجموعة (قيد الانتظار ← قيد المراجعة)', date: permit.groupSupervisorSignedAt } : null,
                permit.isSafetySupervisorSigned ? { event: 'Safety Supervisor Signed', eventAr: 'توقيع مشرف السلامة', desc: 'Approved by Safety Supervisor (Under Review → Approved)', descAr: 'تمت الموافقة من مشرف السلامة (قيد المراجعة ← معتمد)', date: permit.safetySupervisorSignedAt } : null,
                permit.workStartedAt ? { event: 'Work Started', eventAr: 'بدء العمل', desc: 'Work has started at site', descAr: 'تم بدء العمل في الموقع', date: permit.workStartedAt } : null,
                permit.isExecutorCompleted ? { event: 'Work Completed', eventAr: 'اكتمال العمل', desc: 'Work completed by Executor (Approved → Completed)', descAr: 'تم إكمال العمل بواسطة المنفذ (معتمد ← مكتمل)', date: permit.executorCompletedAt } : null,
                permit.isSafetyManagerClosed ? { event: 'Permit Closed', eventAr: 'إغلاق التصريح', desc: 'Permit closed by Safety Manager (Completed → Closed)', descAr: 'تم إغلاق التصريح بواسطة مدير السلامة (مكتمل ← مغلق)', date: permit.safetyManagerClosedAt } : null,
              ].filter(Boolean).map((ev: any, i: number) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, fontSize: '10px' }}>{isAr ? ev.eventAr : ev.event}</td>
                  <td style={{ fontWeight: 400, fontSize: '10px' }}>{isAr ? ev.descAr : ev.desc || '—'}</td>
                  <td style={{ fontWeight: 400, fontSize: '10px', textAlign: 'center' }}>
                    {ev.date ? printFormatDate(ev.date, locale) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

WorkPermitPrintContent.displayName = 'WorkPermitPrintContent'

export default WorkPermitPrintContent
