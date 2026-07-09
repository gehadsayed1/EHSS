'use client'

import { forwardRef } from 'react'
import { Box } from '@mui/material'

import type { NioshAnalysisDTO } from '@/services/nioshService'
import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

interface Props {
  analysis: NioshAnalysisDTO | null
  isAr: boolean
  base64Logo?: string
}

function safeFixed(value: number | null | undefined, decimals: number): string {
  if (value == null || isNaN(value)) return '\u2014'
  return value.toFixed(decimals)
}

function couplingLabel(value: number | null | undefined, isAr: boolean): string {
  const labelsAr: Record<number, string> = { 1: 'جيد', 2: 'متوسط', 3: 'ضعيف' }
  const labelsEn: Record<number, string> = { 1: 'Good', 2: 'Fair', 3: 'Poor' }
  return value != null ? (isAr ? (labelsAr[value] ?? '\u2014') : (labelsEn[value] ?? '\u2014')) : '\u2014'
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
          : '\u2014'

    const multipliersPresent = analysis.hm != null || analysis.vm != null || analysis.dm != null ||
      analysis.am != null || analysis.fm != null || analysis.cm != null

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تحليل NIOSH' : 'NIOSH Analysis Report'}
        subtitle={analysis.taskName}
        isRtl={isAr}
        base64Logo={base64Logo}
      >
        {/* Section 1: Analysis Identity */}
        <PrintSection title={isAr ? 'معلومات التحليل' : 'Analysis Information'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'اسم المهمة' : 'Task Name'}</td>
                <td style={{ width: '25%' }}>{analysis.taskName}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'المحلل' : 'Analyst'}</td>
                <td style={{ width: '25%' }}>{isAr ? (analysis.analystNameAr || analysis.analystName) : analysis.analystName || '\u2014'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'القسم' : 'Department'}</td>
                <td>{isAr ? (analysis.departmentNameAr || analysis.departmentName) : analysis.departmentName || '\u2014'}</td>
                <td className='label'>{isAr ? 'تاريخ التحليل' : 'Analysis Date'}</td>
                <td>{printFormatDate(analysis.createdAt, isAr ? 'ar' : 'en')}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'مستوى الخطر' : 'Risk Level'}</td>
                <td colSpan={3}>{riskLabel}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 2: Task Details */}
        {(analysis.taskDescription || analysis.locationName || analysis.notes) && (
          <PrintSection title={isAr ? 'تفاصيل المهمة' : 'Task Details'} isRtl={isAr}>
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
          </PrintSection>
        )}

        {/* Section 3: Parameters */}
        <PrintSection title={isAr ? 'المعاملات' : 'Parameters'} isRtl={isAr}>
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
                  {analysis.unitSystem === 0 ? (isAr ? 'متري' : 'Metric') : analysis.unitSystem === 1 ? (isAr ? 'إمبراطوري' : 'Imperial') : '\u2014'}
                </td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 4: Multipliers */}
        {multipliersPresent && (
          <PrintSection title={isAr ? 'معاملات NIOSH' : 'NIOSH Multipliers'} isRtl={isAr}>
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
          </PrintSection>
        )}

        {/* Section 5: Results */}
        <PrintSection title={isAr ? 'نتائج التحليل' : 'Analysis Results'} isRtl={isAr}>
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
                    ? '\u2014'
                    : analysis.li < 1
                      ? (isAr ? 'آمن — LI أقل من 1' : 'Safe — LI less than 1')
                      : analysis.li <= 3
                        ? (isAr ? 'خطر متوسط — LI بين 1 و 3' : 'Moderate Risk — LI between 1 and 3')
                        : (isAr ? 'خطر عالي — LI أكبر من 3' : 'High Risk — LI greater than 3')}
                </td>
              </tr>
            </tbody>
          </table>
        </PrintSection>
      </PrintContentWrapper>
    )
  }
)

NioshPrintContent.displayName = 'NioshPrintContent'
export default NioshPrintContent
