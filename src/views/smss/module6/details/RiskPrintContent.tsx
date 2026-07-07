'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

interface Props {
  risk: any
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

const RiskPrintContent = forwardRef<HTMLDivElement, Props>(({ risk, isAr, base64Logo }, ref) => {
  if (!risk) return null
  const statusLabels: Record<string, string> = {
    '0': isAr ? 'مفتوح' : 'Open',
    '1': isAr ? 'قيد المعالجة' : 'In Progress',
    '2': isAr ? 'قيد المراقبة' : 'Monitoring',
    '3': isAr ? 'مغلق' : 'Closed'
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
        #pdf-root table { page-break-inside: auto; }
        #pdf-root tr { page-break-inside: avoid; break-inside: avoid; }
        #pdf-root thead { display: table-header-group; }
        @page { margin: 15mm; size: A4; }
      `}</style>

      <Box data-pdf-header sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 42, width: 'auto' }} />}
            <Box sx={{ width: '1px', height: 38, bgcolor: '#ccc', mx: 1 }} />
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '15px' }}>
                {isAr ? 'تقرير المخاطر' : 'Risk Report'}
              </Typography>
              <Typography sx={{ fontSize: '10px' }}>
                {risk.riskNumber} — {new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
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

      <Box data-pdf-content>
        {/* 1. BASIC INFO */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
            {isAr ? 'معلومات أساسية' : 'Basic Information'}
          </Typography>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <tbody>
              {[
                { label: isAr ? 'رقم المخاطرة' : 'Risk Number', value: risk.riskNumber },
                { label: isAr ? 'العنوان' : 'Title', value: isAr && risk.titleAr ? risk.titleAr : risk.title },
                { label: isAr ? 'الوصف' : 'Description', value: isAr && risk.descriptionAr ? risk.descriptionAr : risk.description },
                { label: isAr ? 'الموقع' : 'Location', value: risk.locationName },
                { label: isAr ? 'القسم' : 'Department', value: risk.departmentName },
                { label: isAr ? 'النشاط' : 'Activity', value: risk.activityName },
                { label: isAr ? 'مالك المخاطرة' : 'Risk Owner', value: risk.riskOwnerName },
                { label: isAr ? 'الحالة' : 'Status', value: statusLabels[String(risk.status)] || risk.statusName },
                { label: isAr ? 'مادة كيميائية' : 'Is Chemical', value: risk.isChemical ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No') },
                { label: isAr ? 'تم الإنشاء بواسطة' : 'Created By', value: risk.createdByName || '—' },
                { label: isAr ? 'تاريخ الإنشاء' : 'Created At', value: formatDate(risk.createdAt, isAr ? 'ar' : 'en') },
                { label: isAr ? 'تاريخ التنفيذ' : 'Implemented At', value: risk.implementedAt ? formatDate(risk.implementedAt, isAr ? 'ar' : 'en') : '—' },
              ].filter(r => r.value).map((r, i) => (
                <tr key={i}>
                  <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{r.label}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{r.value || '—'}</td>
                </tr>
              ))}
              {(risk as any).hazardIcon && (
                <tr>
                  <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{isAr ? 'رمز الخطر' : 'Hazard Type'}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>
                    {(risk as any).hazardIconUrl && <img src={(risk as any).hazardIconUrl} style={{ height: 20, verticalAlign: 'middle', marginRight: 4 }} alt='' />}
                    {(risk as any).hazardIcon}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Box>

        {/* 2. CONTROLS */}
        <Box className='prevent-split' sx={{ mb: 4 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
            {isAr ? 'إجراءات التحكم' : 'Control Measures'}
          </Typography>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
            <tbody>
              {[
                { label: isAr ? 'الضوابط الحالية' : 'Current Controls', value: isAr && risk.currentControlsAr ? risk.currentControlsAr : risk.currentControls },
                { label: isAr ? 'آلية التعرض' : 'Exposure Mechanism', value: isAr && risk.exposureMechanismAr ? risk.exposureMechanismAr : risk.exposureMechanism },
                { label: isAr ? 'الضوابط المطلوبة' : 'Required Controls', value: isAr && risk.requiredControlsAr ? risk.requiredControlsAr : risk.requiredControls },
                { label: isAr ? 'الجهة المسؤولة' : 'Responsible Party', value: risk.responsiblePartyName },
                { label: isAr ? 'القسم المسؤول' : 'Responsible Dept.', value: risk.responsibleDepartmentName },
                { label: isAr ? 'تاريخ التنفيذ' : 'Due Date', value: risk.implementationDueDate ? formatDate(risk.implementationDueDate, isAr ? 'ar' : 'en') : '—' },
              ].map((r, i) => (
                <tr key={i}>
                  <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{r.label}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{r.value || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>

        {/* 3. CONTROL MEASURES LIST */}
        {risk.controlMeasures && risk.controlMeasures.length > 0 && (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'قائمة إجراءات التحكم' : 'Control Measures List'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الرقم' : '#'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'الإجراء' : 'Measure'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'النوع' : 'Type'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'المسؤول' : 'Owner'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'القسم المسؤول' : 'Resp. Dept.'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'تاريخ البداية' : 'Start Date'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'حالة التحقق' : 'Verification'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'تاريخ التحقق' : 'Verified At'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {risk.controlMeasures.map((cm: any, index: number) => {
                  const verStatus = (cm as any).verificationStatus
                  const verText = verStatus === 0 ? (isAr ? 'غير موثّق' : 'Not Verified')
                    : verStatus === 1 ? (isAr ? 'قيد التحقق' : 'In Progress')
                    : verStatus === 2 ? (isAr ? 'موثّق' : 'Verified')
                    : '—'
                  return (
                    <tr key={cm.id}>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 600 }}>{cm.controlNumber || (cm as any).controlNumber || (index + 1)}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{isAr && cm.descriptionAr ? cm.descriptionAr : cm.description}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{cm.controlType || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{cm.responsiblePerson || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{(cm as any).responsibleDepartmentName || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(cm as any).startDate ? formatDate((cm as any).startDate, isAr ? 'ar' : 'en') : '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(cm as any).dueDate ? formatDate((cm as any).dueDate, isAr ? 'ar' : 'en') : '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{verText}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(cm as any).verifiedAt ? formatDate((cm as any).verifiedAt, isAr ? 'ar' : 'en') : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Box>
        )}

        {/* 4. ASSESSMENTS */}
        {risk.assessments && risk.assessments.length > 0 && (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'التقييمات' : 'Assessments'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'التاريخ' : 'Date'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'المقيّم' : 'Assessor'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الاحتمال الأصلي' : 'Inherent L'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الشدة الأصلية' : 'Inherent S'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'المستوى الأصلي' : 'Inherent Level'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الاحتمال المتبقي' : 'Residual L'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الشدة المتبقية' : 'Residual S'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'المستوى المتبقي' : 'Residual Level'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'القرار' : 'Decision'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'الضوابط الحالية' : 'Existing Controls'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'ملاحظات' : 'Notes'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {risk.assessments.map((a: any) => (
                  <tr key={a.id}>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{a.assessmentDate ? formatDate(a.assessmentDate, isAr ? 'ar' : 'en') : '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{a.assessorName || '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{a.likelihood ?? '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{a.severity ?? '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 700 }}>{a.riskLevel || '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(a as any).residualLikelihood ?? '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(a as any).residualSeverity ?? '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 700 }}>{(a as any).residualRiskLevel || '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(a as any).decision || '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{(a as any).existingControlsAr || (a as any).existingControls || '—'}</td>
                    <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{(a as any).notesAr || (a as any).notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}

        {/* 5. REVIEWS */}
        {risk.reviews && risk.reviews.length > 0 && (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'المراجعات' : 'Reviews'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الرقم' : '#'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'تاريخ المراجعة' : 'Review Date'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'المراجع' : 'Reviewer'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'الفعالية' : 'Effectiveness'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'يتطلب تحديث' : 'Req. Update'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'إجراءات جديدة' : 'New Actions'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                    {isAr ? 'الملاحظات' : 'Notes'}
                  </th>
                  <th style={{ padding: '4px 4px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                    {isAr ? 'المراجعة القادمة' : 'Next Review'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {risk.reviews.map((r: any, index: number) => {
                  const eff = (r as any).effectivenessResult
                  const effText = eff === 0 ? (isAr ? 'فعال' : 'Effective')
                    : eff === 1 ? (isAr ? 'فعال جزئياً' : 'Partially Effective')
                    : eff === 2 ? (isAr ? 'غير فعال' : 'Not Effective')
                    : '—'
                  return (
                    <tr key={r.id}>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center', fontWeight: 600 }}>{(r as any).reviewNumber || (index + 1)}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{r.reviewDate ? formatDate(r.reviewDate, isAr ? 'ar' : 'en') : '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{r.reviewerName || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{effText}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(r as any).requiresUpdate ? (isAr ? 'نعم' : 'Yes') : '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{(r as any).newActionsAr || (r as any).newActions || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc' }}>{r.notes || '—'}</td>
                      <td style={{ padding: '3px 4px', border: '1px solid #ccc', textAlign: 'center' }}>{(r as any).nextReviewDate ? formatDate((r as any).nextReviewDate, isAr ? 'ar' : 'en') : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Box>
        )}

        {/* 6. CHEMICAL INFO */}
        {risk.isChemical && (
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', borderBottom: '1px solid #333', pb: 0.5, mb: 2 }}>
              {isAr ? 'معلومات المادة الكيميائية' : 'Chemical Information'}
            </Typography>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
              <tbody>
                {[
                  { label: isAr ? 'معرّف المنتج' : 'Product Identifier', value: risk.chemicalProductIdentifier },
                  { label: isAr ? 'تحديد المخاطر' : 'Hazard ID', value: risk.chemicalHazardIdentification },
                  { label: isAr ? 'التركيب' : 'Composition', value: risk.chemicalComposition },
                  { label: isAr ? 'الإسعافات الأولية' : 'First Aid', value: risk.chemicalFirstAid },
                  { label: isAr ? 'مكافحة الحرائق' : 'Fire Fighting', value: risk.chemicalFireFighting },
                  { label: isAr ? 'التعامل والتخزين' : 'Handling & Storage', value: risk.chemicalHandlingStorage },
                  { label: isAr ? 'ضوابط التعرض' : 'Exposure Controls', value: risk.chemicalExposureControls },
                  { label: isAr ? 'الخواص الفيزيائية' : 'Physical Properties', value: risk.chemicalPhysicalProperties },
                  { label: isAr ? 'الثبات والتفاعل' : 'Stability & Reactivity', value: risk.chemicalStabilityReactivity },
                  { label: isAr ? 'معلومات سمية' : 'Toxicological Info', value: risk.chemicalToxicologicalInfo },
                  { label: isAr ? 'معلومات بيئية' : 'Ecological Info', value: risk.chemicalEcologicalInfo },
                  { label: isAr ? 'التخلص' : 'Disposal', value: risk.chemicalDisposal },
                  { label: isAr ? 'معلومات النقل' : 'Transport Info', value: risk.chemicalTransportInfo },
                  { label: isAr ? 'معلومات تنظيمية' : 'Regulatory Info', value: risk.chemicalRegulatoryInfo },
                ].filter(r => r.value).map((r, i) => (
                  <tr key={i}>
                    <td style={{ width: '35%', padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600, backgroundColor: '#f5f5f5' }}>{r.label}</td>
                    <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{r.value || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        )}

        {/* 7. SIGNATURES */}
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
                <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                  {isAr ? 'التوقيع' : 'Signature'}
                </th>
                <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: isAr ? 'right' : 'left' }}>
                  {isAr ? 'الاسم' : 'Name'}
                </th>
                <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center' }}>
                  {isAr ? 'التاريخ' : 'Date'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { role: isAr ? 'المنفذ' : 'Implementer', signature: risk.implementerSignature, name: (risk as any).implementerName, date: risk.implementedAt },
                { role: isAr ? 'مدير السلامة' : 'Safety Manager', signature: risk.safetyManagerSignature, name: (risk as any).safetyManagerName, date: risk.closedAt },
              ].map((s, i) => (
                <tr key={i}>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc', fontWeight: 600 }}>{s.role}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>
                    {s.signature && typeof s.signature === 'string' && s.signature.startsWith('data:image')
                      ? <img src={s.signature} style={{ maxHeight: 28, maxWidth: 100 }} alt='' />
                      : s.signature ? '✓' : '—'}
                  </td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>{s.name || '—'}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>{s.date ? formatDate(s.date, isAr ? 'ar' : 'en') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>

        {/* 8. TIMELINE */}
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
                <th style={{ padding: '5px 6px', border: '1px solid #ccc', backgroundColor: '#eaeaea', fontWeight: 700, textAlign: 'center', width: 140 }}>
                  {isAr ? 'التاريخ' : 'Date'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { event: isAr ? 'تم إنشاء المخاطرة' : 'Risk Created', date: risk.createdAt },
                risk.implementedAt ? { event: isAr ? 'تم التنفيذ' : 'Implemented', date: risk.implementedAt } : null,
                risk.closedAt ? { event: isAr ? 'تم الإغلاق' : 'Closed', date: risk.closedAt } : null,
              ].filter(Boolean).map((ev: any, i: number) => (
                <tr key={i}>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc' }}>{ev.event}</td>
                  <td style={{ padding: '4px 6px', border: '1px solid #ccc', textAlign: 'center' }}>{ev.date ? formatDate(ev.date, isAr ? 'ar' : 'en') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Box>

      <Box sx={{ mt: 4, pt: 2, borderTop: '1px solid #ccc' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px' }}>
          <span>{isAr ? 'تم إنشاؤه بواسطة نظام EHSS' : 'Generated by EHSS System'}</span>
          <span>{isAr ? 'جميع الحقوق محفوظة' : 'All rights reserved'}</span>
        </Box>
      </Box>
    </Box>
  )
})

RiskPrintContent.displayName = 'RiskPrintContent'

export default RiskPrintContent
