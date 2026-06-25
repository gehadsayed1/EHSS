import type { ExcelSheet } from '@/components/dashboard/DashboardExcelButton'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import { buildCompanyInfoRows, buildTaskSummaryRows } from '@/configs/dashboardExportConfig'

interface UserInfo {
  userName?: string
  employeeId?: string
  department?: string
}

export function buildBusinessExcelSheets(
  company: CompanyInfo | null,
  locale: string,
  taskSummary?: UnifiedTaskSummary | null,
  userInfo?: UserInfo
): ExcelSheet[] {
  const field = (en: string, ar: string) => (locale === 'ar' ? ar : en)
  const rows = buildCompanyInfoRows(company, locale, userInfo)
  const taskRows = buildTaskSummaryRows(taskSummary ?? null, locale)

  const sheets: ExcelSheet[] = [
    {
      name: field('Company Information', 'بيانات الشركة'),
      headers: [field('Category', 'التصنيف'), field('Field', 'الحقل'), field('Value', 'القيمة')],
      rows,
      title: field('Business Dashboard Report', 'تقرير لوحة معلومات الأعمال')
    }
  ]

  if (taskSummary && taskRows.length > 0) {
    sheets.push({
      name: field('Task Summary', 'ملخص المهام'),
      headers: [field('Status', 'الحالة'), field('Count', 'العدد')],
      rows: taskRows,
      title: field('Task Summary', 'ملخص المهام')
    })
  }

  return sheets
}
