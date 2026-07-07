'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

interface Props {
  permit: any
  isAr: boolean
  base64Logo?: string
  permitStatusLabelMap?: Record<number, string>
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

const WorkPermitPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ permit, isAr, base64Logo, permitStatusLabelMap = {} }, ref) => {
    return (
      <Box
        ref={ref}
        id='pdf-root'
        dir={isAr ? 'rtl' : 'ltr'}
        sx={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '210mm',
          minHeight: '297mm',
          bgcolor: '#ffffff',
          color: '#000000',
          px: 8, py: 6,
          zIndex: -1,
          overflow: 'visible',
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
        <style>
          {`
          #pdf-root * { color: #000000 !important; }
          #pdf-root .prevent-split { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root table { page-break-inside: auto; }
          #pdf-root tr { page-break-inside: avoid; break-inside: avoid; }
          #pdf-root thead { display: table-header-group; }
          #pdf-root tfoot { display: table-footer-group; }
          @page { margin: 15mm; size: A4; }
        `}
        </style>

        {/* ─── HEADER ─── */}
        <Box data-pdf-header sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 42, width: 'auto' }} />}
              <Box sx={{ width: '1px', height: 38, bgcolor: '#ccc', mx: 1 }} />
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '15px' }}>
                  {isAr ? 'تقرير تصريح العمل' : 'Work Permit Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px', color: '#555 !important' }}>
                  {permit.permitNumber} — {new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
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

        {/* ─── CONTENT ─── */}
        <Box data-pdf-content>
          {/* 1. BASIC INFO */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'معلومات أساسية' : 'Basic Information'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
              <tbody>
                {[
                  { label: isAr ? 'رقم التصريح' : 'Permit Number', value: permit.permitNumber },
                  { label: isAr ? 'القالب' : 'Template', value: permit.templateName },
                  { label: isAr ? 'الحالة' : 'Status', value: permitStatusLabelMap[permit.status] ?? permit.statusName ?? permit.statusNameAr },
                  { label: isAr ? 'الموقع' : 'Location', value: permit.location || permit.locationAr },
                  { label: isAr ? 'تاريخ الإصدار' : 'Issue Date', value: permit.issueDate ? formatDate(permit.issueDate, isAr ? 'ar' : 'en') : '—' },
                  { label: isAr ? 'وقت البداية' : 'Start Time', value: permit.startTime ? formatDate(permit.startTime, isAr ? 'ar' : 'en') : '—' },
                  { label: isAr ? 'وقت النهاية' : 'End Time', value: permit.endTime ? formatDate(permit.endTime, isAr ? 'ar' : 'en') : '—' },
                  { label: isAr ? 'تاريخ الإنشاء' : 'Created At', value: permit.createdAt ? formatDate(permit.createdAt, isAr ? 'ar' : 'en') : '—' },
                  { label: isAr ? 'تم الإنشاء بواسطة' : 'Created By', value: permit.createdByName || permit.createdByNameAr },
                ].map((r, i) => (
                  <tr key={i}>
                    <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{r.label}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{r.value || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>

          {/* 2. ASSIGNED PERSONS */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'الأشخاص المعينون' : 'Assigned Persons'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
              <tbody>
                {[
                  { label: isAr ? 'المنفذ' : 'Executor', value: permit.executorName || permit.executorNameAr },
                  { label: isAr ? 'مشرف السلامة' : 'Safety Supervisor', value: permit.safetySupervisorName },
                  { label: isAr ? 'رئيس القسم الطالب' : 'Dept. Head', value: permit.requestedByDeptHeadName },
                  { label: isAr ? 'مشرف المجموعة الطالب' : 'Group Supervisor', value: permit.requestedByGroupSupervisorName },
                ].map((r, i) => (
                  <tr key={i}>
                    <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{r.label}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{r.value || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>

          {/* 2.5 FORM DATA */}
          {(permit as any).formData && Object.keys((permit as any).formData).length > 0 && (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
                {isAr ? 'بيانات النموذج' : 'Form Data'}
              </Typography>
              {(permit as any).formData.ppe && Array.isArray((permit as any).formData.ppe) && (permit as any).formData.ppe.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1 }}>
                    {isAr ? 'معدات الوقاية الشخصية' : 'PPE Items'}
                  </Typography>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'الاسم' : 'Name'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(permit as any).formData.ppe.map((item: any, i: number) => (
                        <tr key={i}>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{typeof item === 'string' ? item : item.name || item.title || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Box>
              )}
              {(permit as any).formData.hazards && Array.isArray((permit as any).formData.hazards) && (permit as any).formData.hazards.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1 }}>
                    {isAr ? 'المخاطر' : 'Hazards'}
                  </Typography>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'الاسم' : 'Name'}
                        </th>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'الشدة' : 'Severity'}
                        </th>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'المصدر' : 'Source'}
                        </th>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'التحكم' : 'Control'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(permit as any).formData.hazards.map((item: any, i: number) => (
                        <tr key={i}>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.name || item.hazardName || '—'}</td>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.severity || item.severityLevel || '—'}</td>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.source || '—'}</td>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.control || item.controlMeasure || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Box>
              )}
              {(permit as any).formData.entryConditions && Array.isArray((permit as any).formData.entryConditions) && (permit as any).formData.entryConditions.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '11px', mb: 1 }}>
                    {isAr ? 'شروط الدخول' : 'Entry Conditions'}
                  </Typography>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                    <thead>
                      <tr>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'الشرط' : 'Condition'}
                        </th>
                        <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                          {isAr ? 'القيمة' : 'Value'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(permit as any).formData.entryConditions.map((item: any, i: number) => (
                        <tr key={i}>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.name || item.condition || item.label || '—'}</td>
                          <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{item.value !== undefined ? String(item.value) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Box>
              )}
              {(permit as any).formData.fireWatchRequired !== undefined && (
                <Box sx={{ mb: 2 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>
                          {isAr ? 'مطلوب مراقب حريق' : 'Fire Watch Required'}
                        </td>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>
                          {(permit as any).formData.fireWatchRequired ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>
              )}
              {Object.entries((permit as any).formData).filter(([key, val]) =>
                !['ppe', 'hazards', 'entryConditions', 'fireWatchRequired'].includes(key) &&
                (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
              ).length > 0 && (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                  <tbody>
                    {Object.entries((permit as any).formData).filter(([key, val]) =>
                      !['ppe', 'hazards', 'entryConditions', 'fireWatchRequired'].includes(key) &&
                      (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
                    ).map(([key, val], i) => (
                      <tr key={i}>
                        <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>
                          {key}
                        </td>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>
                          {typeof val === 'boolean' ? (val ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')) : String(val)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Box>
          )}

          {/* 3. REQUIREMENTS */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'المتطلبات' : 'Requirements'}
            </Typography>
            {!permit.requirements || permit.requirements.length === 0 ? (
              <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لا توجد متطلبات' : 'No requirements'}</Typography>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                        {isAr ? 'البند' : 'Item'}
                      </th>
                      <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                        {isAr ? 'التصنيف' : 'Category'}
                      </th>
                      <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 80 }}>
                        {isAr ? 'مكتمل' : 'Done'}
                    </th>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                      {isAr ? 'ملاحظات' : 'Notes'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {permit.requirements.map((req: any) => (
                    <tr key={req.id}>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{isAr && req.nameAr ? req.nameAr : req.name}</td>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{req.category || '—'}</td>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                        {req.isChecked ? '✓' : '—'}
                      </td>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{req.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>

          {/* 4. WORKERS */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'العمال' : 'Workers'}
            </Typography>
            {!permit.workers || permit.workers.length === 0 ? (
              <Typography sx={{ fontSize: '11px' }}>{isAr ? 'لا يوجد عمال' : 'No workers'}</Typography>
            ) : (
              <>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                      {isAr ? 'العامل' : 'Worker'}
                    </th>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 80 }}>
                      {isAr ? 'مؤكد' : 'Acked'}
                    </th>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                      {isAr ? 'تاريخ التأكيد' : 'Ack. Date'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {permit.workers.map((w: any) => (
                    <tr key={w.id}>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{w.workerName}</td>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                        {w.isAcknowledged ? '✓' : '—'}
                      </td>
                      <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>
                        {w.acknowledgedAt ? formatDate(w.acknowledgedAt, isAr ? 'ar' : 'en') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {permit.workers && permit.workers.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>
                          {isAr ? 'الإجمالي' : 'Total Workers'}
                        </td>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 600 }}>
                          {permit.workers.length}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>
                          {isAr ? 'مؤكد' : 'Acknowledged'}
                        </td>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                          {permit.workers.filter((w: any) => w.isAcknowledged).length}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>
                          {isAr ? 'قيد الانتظار' : 'Pending'}
                        </td>
                        <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                          {permit.workers.filter((w: any) => !w.isAcknowledged).length}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>
              )}
              </>
            )}
          </Box>

          {/* 5. SIGNATURES */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'التوقيعات' : 'Signatures'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                      {isAr ? 'الجهة' : 'Role'}
                    </th>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                      {isAr ? 'الخطوة' : 'Step'}
                    </th>
                    <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 60 }}>
                      {isAr ? 'مُوقع' : 'Signed'}
                  </th>
                  <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 100 }}>
                    {isAr ? 'التاريخ' : 'Date'}
                  </th>
                  <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 80 }}>
                    {isAr ? 'التوقيع' : 'Signature'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { role: isAr ? 'رئيس القسم' : 'Dept. Head', step: isAr ? 'مسودة ← قيد الانتظار' : 'Draft → Pending', signed: permit.isDeptHeadSigned, date: permit.deptHeadSignedAt, sig: permit.deptHeadSignature },
                  { role: isAr ? 'مشرف المجموعة' : 'Group Supervisor', step: isAr ? 'قيد الانتظار ← قيد المراجعة' : 'Pending → Under Review', signed: permit.isGroupSupervisorSigned, date: permit.groupSupervisorSignedAt, sig: permit.groupSupervisorSignature },
                  { role: isAr ? 'مشرف السلامة' : 'Safety Supervisor', step: isAr ? 'قيد المراجعة ← معتمد' : 'Under Review → Approved', signed: permit.isSafetySupervisorSigned, date: permit.safetySupervisorSignedAt, sig: permit.safetySupervisorSignature },
                  { role: isAr ? 'المنفذ (الإنجاز)' : 'Executor (Completion)', step: isAr ? 'معتمد ← مكتمل' : 'Approved → Completed', signed: permit.isExecutorCompleted, date: permit.executorCompletedAt, sig: permit.executorCompletionSignature },
                  { role: isAr ? 'مدير السلامة (الإغلاق)' : 'Safety Mgr (Closure)', step: isAr ? 'مكتمل ← مغلق' : 'Completed → Closed', signed: permit.isSafetyManagerClosed, date: permit.safetyManagerClosedAt, sig: permit.safetyManagerSignature },
                ].map((s, i) => (
                  <tr key={i}>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600 }}>{s.role}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center', fontSize: '9px' }}>
                      {s.step || '—'}
                    </td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                      {s.signed ? '✓' : '—'}
                    </td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                      {s.date ? formatDate(s.date, isAr ? 'ar' : 'en') : '—'}
                    </td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                      {s.sig && s.sig.startsWith('data:image') ? (
                        <img src={s.sig} alt='signature' style={{ height: 30, maxWidth: 70, objectFit: 'contain' }} />
                      ) : s.signed ? (isAr ? 'موجود' : 'Provided') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>

          {/* 6. TIMELINE */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'الجدول الزمني' : 'Timeline'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'الحدث' : 'Event'}
                  </th>
                      <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                        {isAr ? 'الوصف' : 'Description'}
                      </th>
                      <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 140 }}>
                        {isAr ? 'التاريخ' : 'Date'}
                      </th>
                    </tr>
              </thead>
              <tbody>
                {[
                  { event: isAr ? 'تم إنشاء التصريح' : 'Permit Created', desc: isAr ? `تم إنشاء التصريح بواسطة ${permit.createdByName || permit.createdByNameAr || ''}` : `Permit created by ${permit.createdByName || permit.createdByNameAr || ''}`, date: permit.createdAt },
                  permit.isDeptHeadSigned ? { event: isAr ? 'توقيع رئيس القسم' : 'Dept. Head Signed', desc: isAr ? 'تمت الموافقة من رئيس القسم (مسودة ← قيد الانتظار)' : 'Approved by Dept. Head (Draft → Pending)', date: permit.deptHeadSignedAt } : null,
                  permit.isGroupSupervisorSigned ? { event: isAr ? 'توقيع مشرف المجموعة' : 'Group Supervisor Signed', desc: isAr ? 'تمت الموافقة من مشرف المجموعة (قيد الانتظار ← قيد المراجعة)' : 'Approved by Group Supervisor (Pending → Under Review)', date: permit.groupSupervisorSignedAt } : null,
                  permit.isSafetySupervisorSigned ? { event: isAr ? 'توقيع مشرف السلامة' : 'Safety Supervisor Signed', desc: isAr ? 'تمت الموافقة من مشرف السلامة (قيد المراجعة ← معتمد)' : 'Approved by Safety Supervisor (Under Review → Approved)', date: permit.safetySupervisorSignedAt } : null,
                  permit.workStartedAt ? { event: isAr ? 'بدء العمل' : 'Work Started', desc: isAr ? 'تم بدء العمل في الموقع' : 'Work has started at site', date: permit.workStartedAt } : null,
                  permit.isExecutorCompleted ? { event: isAr ? 'اكتمال العمل' : 'Work Completed', desc: isAr ? 'تم إكمال العمل بواسطة المنفذ (معتمد ← مكتمل)' : 'Work completed by Executor (Approved → Completed)', date: permit.executorCompletedAt } : null,
                  permit.isSafetyManagerClosed ? { event: isAr ? 'إغلاق التصريح' : 'Permit Closed', desc: isAr ? 'تم إغلاق التصريح بواسطة مدير السلامة (مكتمل ← مغلق)' : 'Permit closed by Safety Manager (Completed → Closed)', date: permit.safetyManagerClosedAt } : null,
                ].filter(Boolean).map((ev: any, i: number) => (
                  <tr key={i}>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{ev.event}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{ev.desc || '—'}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                      {ev.date ? formatDate(ev.date, isAr ? 'ar' : 'en') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </Box>

        {/* ─── FOOTER ─── */}
        <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #ccc' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
            <span>{isAr ? `تم إنشاؤه بواسطة نظام EHSS` : `Generated by EHSS System`}</span>
            <span>{isAr ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</span>
          </Box>
        </Box>
      </Box>
    )
  }
)

WorkPermitPrintContent.displayName = 'WorkPermitPrintContent'

export default WorkPermitPrintContent
