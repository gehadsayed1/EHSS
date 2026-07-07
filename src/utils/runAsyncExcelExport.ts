import { buildListExcelSheet } from '@/utils/buildListExcelSheet'
import { buildWorkbook } from '@/components/dashboard/DashboardExcelButton'
import type { ListExportColumn, ListExportOptions } from '@/utils/listExcelColumns'

export interface AsyncExportProps {
  logoBase64?: string | null
  userName?: string
  employeeId?: string
  locale: string
  primaryColor?: string
  companyName?: string
  onSuccess?: () => void
  onError?: (err: unknown) => void
}

export async function runAsyncExcelExport<T>(
  fetcher: () => Promise<T[]>,
  columns: ListExportColumn<T>[],
  options: ListExportOptions,
  props: AsyncExportProps
): Promise<void> {
  const data = await fetcher()
  const sheets = buildListExcelSheet(data, columns, options)
  const wb = await buildWorkbook(
    sheets,
    props.logoBase64,
    props.primaryColor ?? '#8C57FF',
    { userName: props.userName, employeeId: props.employeeId },
    props.locale,
    props.companyName
  )
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${options.filename}-${props.locale}-${new Date().toISOString().slice(0, 10)}.xlsx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
