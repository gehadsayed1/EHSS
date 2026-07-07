export type ListExportKey<T> = keyof T | (keyof T)[] | string | ((item: T, index: number) => string | number | null | undefined)

export interface ListExportColumn<T = any> {
  key: ListExportKey<T>
  label: string
  labelKey?: string
  width?: number
  format?: 'date' | 'number' | 'text'
  align?: 'left' | 'center' | 'right'
}

export interface ListExportOptions {
  filename: string
  sheetName?: string
  title?: string
  rtl?: boolean
}
