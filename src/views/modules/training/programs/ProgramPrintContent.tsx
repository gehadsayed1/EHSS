'use client'

import { forwardRef } from 'react'

import { Box, Typography, Divider } from '@mui/material'

import type { TrainingProgram } from '@/types/training'

interface Props {
  program: TrainingProgram | null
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

const ProgramPrintContent = forwardRef<HTMLDivElement, Props>(
  ({ program, isAr, base64Logo }, ref) => {
    if (!program) return null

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
                  {isAr ? 'تقرير البرنامج التدريبي' : 'Training Program Report'}
                </Typography>
                <Typography sx={{ fontSize: '10px' }}>
                  {program.programNumber || name}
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
          {/* Section 1: Program Overview */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'نظرة عامة على البرنامج' : 'Program Overview'}
            </Typography>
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
          </Box>

          {/* Section 2: Assessment Metrics */}
          <Box className='prevent-split' sx={{ mb: 4 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
              {isAr ? 'متطلبات التقييم' : 'Assessment Metrics'}
            </Typography>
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
                  <td>{program.createdAt ? formatDate(program.createdAt, isAr ? 'ar' : 'en') : '—'}</td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Section 3: Objective */}
          {objective ? (
            <Box className='prevent-split' sx={{ mb: 4 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '13px', mb: 2, borderBottom: '1px solid #ccc', pb: 0.5 }}>
                {isAr ? 'الهدف' : 'Objective'}
              </Typography>
              <table>
                <tbody>
                  <tr>
                    <td className='label' style={{ width: '12.5%' }}>{isAr ? 'الهدف' : 'Objective'}</td>
                    <td style={{ fontWeight: 400, whiteSpace: 'pre-wrap' }}>{objective}</td>
                  </tr>
                </tbody>
              </table>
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

ProgramPrintContent.displayName = 'ProgramPrintContent'
export default ProgramPrintContent
