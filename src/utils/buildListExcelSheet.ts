import { format } from 'date-fns'

import type { ExcelSheet } from '@/components/dashboard/DashboardExcelButton'
import type { ListExportColumn, ListExportOptions } from '@/utils/listExcelColumns'

function getValue<T>(item: T, column: ListExportColumn<T>, index: number): string | number | null | undefined {
  const { key } = column

  if (typeof key === 'function') {
    return key(item, index)
  }

  if (Array.isArray(key)) {
    return (key as (keyof T)[]).map(k => item[k]).join(' ')
  }

  return (item as any)[key] as string | number | null | undefined
}

function formatCellValue(value: string | number | null | undefined, formatType?: 'date' | 'number' | 'text'): string | number {
  if (value == null || value === '') return '-'

  if (formatType === 'date') {
    const date = new Date(value)
    if (!isNaN(date.getTime())) {
      return format(date, 'yyyy-MM-dd HH:mm')
    }
    return '-'
  }

  if (typeof value === 'number' && formatType === 'number') {
    return value
  }

  return String(value)
}

export function buildListExcelSheet<T>(
  data: T[],
  columns: ListExportColumn<T>[],
  options: ListExportOptions
): ExcelSheet[] {
  const headers = columns.map((col) => col.label)
  const columnWidths = columns.map((col) => col.width ?? 20)

  const rows: (readonly (string | number | null | undefined)[])[] = data.map((item, idx) => {
    return columns.map((col) => {
      const raw = getValue(item, col, idx)
      return formatCellValue(raw, col.format)
    })
  })

  return [
    {
      name: options.sheetName ?? options.filename,
      headers,
      rows,
      title: options.title ?? undefined,
      columnWidths,
      rtl: options.rtl
    }
  ]
}
