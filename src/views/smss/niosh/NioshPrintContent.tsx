'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { NioshAnalysisDTO } from '@/services/nioshService'

interface Props {
  analysis: NioshAnalysisDTO | null
  isAr: boolean
  base64Logo?: string
}

function formatDate(dateStr: string | null | undefined, locale: string) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  } catch { return dateStr }
}

function safeFixed(value: number | null | undefined, decimals: number): string {
  if (value == null || isNaN(value)) return '—'
  return value.toFixed(decimals)
}

function couplingLabel(value: number | null | undefined, isAr: boolean): string {
  const labelsAr: Record<number, string> = { 1: 'جيد', 2: 'متوسط', 3: 'ضعيف' }
  const labelsEn: Record<number, string> = { 1: 'Good', 2: 'Fair', 3: 'Poor' }
  return value != null ? (isAr ? (labelsAr[value] ?? '—') : (labelsEn[value] ?? '—')) : '—'
}

const NioshPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ analysis, isAr, base64Logo }, ref) => {
    if (!analysis) return null

    const riskLabel = analysis.lRiskStatus === 1
      ? (isAr ? 'مقبول' : 'Acceptable')
      : analysis.lRiskStatus === 2
        ? (isAr ? 'خطر متوسط' : 'Moderate Risk')
        : analysis.lRiskStatus === 3
          ? (isAr ? 'خطر عالي' : 'High Risk')
          : '—'

    const multipliersPresent = analysis.hm != null || analysis.vm != null || analysis.dm != null ||
      analysis.am != null || analysis.fm != null || analysis.cm != null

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
                  {isAr ? 'تحليل NIOSH' : 'NIOSH Analysis Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {analysis.taskName}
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
          {/* Section 1: Analysis Identity */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'معلومات التحليل' : 'Analysis Information'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'اسم المهمة' : 'Task Name'}</td>
                  <td style={{ width: '25%' }}>{analysis.taskName}</td>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'المحلل' : 'Analyst'}</td>
                  <td style={{ width: '25%' }}>{isAr ? (analysis.analystNameAr || analysis.analystName) : analysis.analystName || '—'}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
                  <td>{isAr ? (analysis.departmentNameAr || analysis.departmentName) : analysis.departmentName || '—'}</td>
                  <td className='label'>{isAr ? 'تاريخ التحليل' : 'Analysis Date'}</td>
                  <td>{formatDate(analysis.createdAt, isAr ? 'ar' : 'en')}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'مستوى الخطر' : 'Risk Level'}</td>
                  <td colSpan={3}>{riskLabel}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 2: Task Details */}
          {(analysis.taskDescription || analysis.locationName || analysis.notes) && (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'تفاصيل المهمة' : 'Task Details'}
              </Typography>
              <table>
                <tbody>
                  {analysis.taskDescription && (
                    <tr>
                      <td className='label' style={{ width: '25%' }}>{isAr ? 'الوصف' : 'Description'}</td>
                      <td style={{ fontWeight: 400 }}>{analysis.taskDescription}</td>
                    </tr>
                  )}
                  {analysis.locationName && (
                    <tr>
                      <td className='label' style={{ width: '25%' }}>{isAr ? 'الموقع' : 'Location'}</td>
                      <td style={{ fontWeight: 400 }}>{analysis.locationName}</td>
                    </tr>
                  )}
                  {analysis.notes && (
                    <tr>
                      <td className='label' style={{ width: '25%' }}>{isAr ? 'ملاحظات' : 'Notes'}</td>
                      <td style={{ fontWeight: 400 }}>{analysis.notes}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Box>
          )}

          {/* Section 3: Parameters */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'المعاملات' : 'Parameters'}
            </Typography>
            <table>
              <thead>
                <tr>
                  <th>{isAr ? 'المعامل' : 'Parameter'}</th>
                  <th>{isAr ? 'القيمة' : 'Value'}</th>
                  <th>{isAr ? 'المعامل' : 'Parameter'}</th>
                  <th>{isAr ? 'القيمة' : 'Value'}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className='label'>H ({isAr ? 'سم' : 'cm'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.h_cm, 2)}</td>
                  <td className='label'>V ({isAr ? 'سم' : 'cm'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.v_cm, 2)}</td>
                </tr>
                <tr>
                  <td className='label'>D ({isAr ? 'سم' : 'cm'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.d_cm, 2)}</td>
                  <td className='label'>A (°)</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.a_deg, 2)}</td>
                </tr>
                <tr>
                  <td className='label'>F ({isAr ? 'رفعة/دقيقة' : 'lifts/min'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.f_perMin, 2)}</td>
                  <td className='label'>{isAr ? 'المدة' : 'Duration'} ({isAr ? 'ساعة' : 'hrs'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.durationHours, 2)}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'الإمساك' : 'Coupling'}</td>
                  <td style={{ fontWeight: 400 }}>{couplingLabel(analysis.coupling, isAr)}</td>
                  <td className='label'>{isAr ? 'وزن الحمولة' : 'Load Weight'} ({isAr ? 'كجم' : 'kg'})</td>
                  <td style={{ fontWeight: 400 }}>{safeFixed(analysis.loadWeightKg, 2)}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'نظام الوحدات' : 'Unit System'}</td>
                  <td colSpan={3} style={{ fontWeight: 400 }}>
                    {analysis.unitSystem === 0 ? (isAr ? 'متري' : 'Metric') : analysis.unitSystem === 1 ? (isAr ? 'إمبراطوري' : 'Imperial') : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 4: Multipliers */}
          {multipliersPresent && (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'معاملات NIOSH' : 'NIOSH Multipliers'}
              </Typography>
              <table>
                <thead>
                  <tr>
                    <th>{isAr ? 'المعامل' : 'Multiplier'}</th>
                    <th>{isAr ? 'القيمة' : 'Value'}</th>
                    <th>{isAr ? 'المعامل' : 'Multiplier'}</th>
                    <th>{isAr ? 'القيمة' : 'Value'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className='label'>HM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.hm, 3)}</td>
                    <td className='label'>VM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.vm, 3)}</td>
                  </tr>
                  <tr>
                    <td className='label'>DM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.dm, 3)}</td>
                    <td className='label'>AM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.am, 3)}</td>
                  </tr>
                  <tr>
                    <td className='label'>FM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.fm, 3)}</td>
                    <td className='label'>CM</td>
                    <td style={{ fontWeight: 400 }}>{safeFixed(analysis.cm, 3)}</td>
                  </tr>
                </tbody>
              </table>
              <Box sx={{ mt: 1, fontSize: '10px', fontStyle: 'italic' }}>
                {isAr ? 'RWL = LC × HM × VM × DM × AM × FM × CM  |  LI = وزن الحمولة ÷ RWL' : 'RWL = LC × HM × VM × DM × AM × FM × CM  |  LI = Load Weight ÷ RWL'}
              </Box>
            </Box>
          )}

          {/* Section 5: Results */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'نتائج التحليل' : 'Analysis Results'}
            </Typography>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '25%' }}>{isAr ? 'مؤشر الرفع (LI)' : 'Lifting Index (LI)'}</td>
                  <td style={{ width: '25%', fontWeight: 700 }}>{safeFixed(analysis.li, 2)}</td>
                  <td className='label' style={{ width: '25%' }}>RWL ({isAr ? 'كجم' : 'kg'})</td>
                  <td style={{ width: '25%', fontWeight: 700 }}>{safeFixed(analysis.rwL_Kg, 2)}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'مستوى الخطر' : 'Risk Level'}</td>
                  <td colSpan={3} style={{ fontWeight: 700 }}>{riskLabel}</td>
                </tr>
                <tr>
                  <td className='label'>{isAr ? 'التفسير' : 'Interpretation'}</td>
                  <td colSpan={3} style={{ fontWeight: 400 }}>
                    {analysis.li == null
                      ? '—'
                      : analysis.li < 1
                        ? (isAr ? 'آمن — LI أقل من 1' : 'Safe — LI less than 1')
                        : analysis.li <= 3
                          ? (isAr ? 'خطر متوسط — LI بين 1 و 3' : 'Moderate Risk — LI between 1 and 3')
                          : (isAr ? 'خطر عالي — LI أكبر من 3' : 'High Risk — LI greater than 3')}
                  </td>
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
  }
)

NioshPrintContent.displayName = 'NioshPrintContent'
export default NioshPrintContent
