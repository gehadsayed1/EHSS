'use client'

import { forwardRef } from 'react'

import { Box } from '@mui/material'

import PrintContentWrapper from '@/components/shared/PrintContentWrapper'
import PrintSection from '@/components/shared/PrintSection'
import { printFormatDate } from '@/utils/print/formatDate'

import type { TrainingProgram } from '@/types/training'

interface Props {
  program: TrainingProgram | null
  isAr: boolean
  base64Logo?: string
}

const ProgramPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ program, isAr, base64Logo }, ref) => {
    if (!program) return null
    const locale = isAr ? 'ar' : 'en'

    const name = isAr
      ? (program.nameAr || program.name || program.programNumber || '—')
      : (program.name || program.nameAr || program.programNumber || '—')
    const objective = isAr ? (program.objectiveAr || program.objective) : (program.objective || program.objectiveAr)

    let statusLabel = String(program.status)
    if (program.statusName) statusLabel = program.statusName
    else if (program.status === 0) statusLabel = isAr ? 'نشط' : 'Active'
    else if (program.status === 1) statusLabel = isAr ? 'معلق' : 'Suspended'
    else if (program.status === 2) statusLabel = isAr ? 'ملغي' : 'Cancelled'

    return (
      <PrintContentWrapper
        ref={ref}
        title={isAr ? 'تقرير البرنامج التدريبي' : 'Training Program Report'}
        isRtl={isAr}
        base64Logo={base64Logo}
        subtitle={program.programNumber || name}
      >
        {/* Section 1: Program Overview */}
        <PrintSection title={isAr ? 'نظرة عامة على البرنامج' : 'Program Overview'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'رقم البرنامج' : 'Program #'}</td>
                <td style={{ width: '25%' }}>{program.programNumber || '—'}</td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'الاسم' : 'Name'}</td>
                <td style={{ width: '25%' }}>{name}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'التصنيف' : 'Category'}</td>
                <td>{program.categoryName || '—'}</td>
                <td className='label'>{isAr ? 'نوع التقديم' : 'Delivery Type'}</td>
                <td>{program.deliveryTypeName || '—'}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'المدة' : 'Duration'}</td>
                <td>{isAr ? `${program.durationHours} ساعة` : `${program.durationHours} Hrs`}</td>
                <td className='label'>{isAr ? 'الحالة' : 'Status'}</td>
                <td>{statusLabel}</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'الإدارة المستهدفة' : 'Target Dept.'}</td>
                <td>{program.targetDepartmentName || (isAr ? 'الكل' : 'All')}</td>
                <td className='label'>{isAr ? 'المزود' : 'Provider'}</td>
                <td>{program.providerName || (isAr ? 'غير محدد' : 'Not specified')}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 2: Assessment Metrics */}
        <PrintSection title={isAr ? 'متطلبات التقييم' : 'Assessment Metrics'} isRtl={isAr}>
          <table>
            <tbody>
              <tr>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'اختبار قبلي' : 'Pre-Test'}</td>
                <td style={{ width: '25%' }}>
                  {program.hasPreTest ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                </td>
                <td className='label' style={{ width: '25%' }}>{isAr ? 'اختبار بعدي' : 'Post-Test'}</td>
                <td style={{ width: '25%' }}>
                  {program.hasPostTest ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                </td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'درجة النجاح' : 'Passing Score'}</td>
                <td colSpan={3}>{program.passingScore}%</td>
              </tr>
              <tr>
                <td className='label'>{isAr ? 'تم الإنشاء بواسطة' : 'Created By'}</td>
                <td>{program.createdByName || '—'}</td>
                <td className='label'>{isAr ? 'تاريخ الإنشاء' : 'Created At'}</td>
                <td>{program.createdAt ? printFormatDate(program.createdAt, locale) : '—'}</td>
              </tr>
            </tbody>
          </table>
        </PrintSection>

        {/* Section 3: Objective */}
        {objective ? (
          <PrintSection title={isAr ? 'الهدف' : 'Objective'} isRtl={isAr}>
            <table>
              <tbody>
                <tr>
                  <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الهدف' : 'Objective'}</td>
                  <td style={{ fontWeight: 400, whiteSpace: 'pre-wrap' }}>{objective}</td>
                </tr>
              </tbody>
            </table>
          </PrintSection>
        ) : null}
      </PrintContentWrapper>
    )
  }
)

ProgramPrintContent.displayName = 'ProgramPrintContent'
export default ProgramPrintContent
