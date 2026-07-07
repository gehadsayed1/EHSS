'use client'

import { useCallback, useState } from 'react'

import { Box, Button, CircularProgress } from '@mui/material'
import { toast } from 'react-toastify'
import * as ExcelJS from 'exceljs'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

export interface SectionGroup {
  title: string
  startRow: number
  endRow: number
  color?: string
}

export interface ExcelSheet {
  name: string
  headers: string[]
  rows: readonly (readonly (string | number | null | undefined)[])[]
  title?: string
  groups?: SectionGroup[]
  columnWidths?: number[]
  rtl?: boolean
}

export interface UserInfo {
  userName?: string
  employeeId?: string
  department?: string
}

interface Props {
  sheets: ExcelSheet[]
  filename?: string
  className?: string
  logoBase64?: string | null
  loading?: boolean
  primaryColor?: string
  userInfo?: UserInfo
  locale?: string
  companyName?: string
  requiredRoles?: string[]
}

const DEFAULT_PRIMARY = '#1E88E5'

function argbFromHex(hex: string): string {
  return `FF${hex.replace('#', '')}`
}

function lightenHex(hex: string, amount: number): string {
  const h = hex.replace('#', '')
  const r = Math.min(255, parseInt(h.substring(0, 2), 16) + Math.round(amount * (255 - parseInt(h.substring(0, 2), 16))))
  const g = Math.min(255, parseInt(h.substring(2, 4), 16) + Math.round(amount * (255 - parseInt(h.substring(2, 4), 16))))
  const b = Math.min(255, parseInt(h.substring(4, 6), 16) + Math.round(amount * (255 - parseInt(h.substring(4, 6), 16))))

  return `FF${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

const ALT_ROW_BG = 'FFF5F5F5'
const HEADER_FONT_COLOR = 'FFFFFFFF'
const BORDER_COLOR = 'FFD0D0D0'

function autoFitColumns(ws: ExcelJS.Worksheet, colCount: number, minWidth = 10, maxWidth = 55) {
  for (let c = 1; c <= colCount; c++) {
    const col = ws.getColumn(c)
    let maxLen = 0

    col.eachCell({ includeEmpty: true }, cell => {
      const val = cell.value
      const len = val != null ? String(val).length : 0

      if (len > maxLen) maxLen = len
    })

    col.width = Math.min(Math.max(maxLen + 3, minWidth), maxWidth)
  }
}

function applyCellStyle(
  cell: ExcelJS.Cell,
  options: {
    bold?: boolean
    color?: string
    bgColor?: string
    fontSize?: number
    align?: 'left' | 'center' | 'right'
    border?: boolean
    wrap?: boolean
  }
) {
  const { bold, color, bgColor, fontSize, align, border, wrap } = options

  cell.font = {
    ...(bold != null ? { bold } : {}),
    ...(color ? { color: { argb: color } } : {}),
    ...(fontSize ? { size: fontSize } : {}),
    name: 'Calibri'
  }

  if (bgColor) {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: bgColor }
    }
  }

  if (align) {
    cell.alignment = { horizontal: align, vertical: 'middle', wrapText: wrap ?? false }
  }

  if (border) {
    cell.border = {
      top: { style: 'thin', color: { argb: BORDER_COLOR } },
      bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
      left: { style: 'thin', color: { argb: BORDER_COLOR } },
      right: { style: 'thin', color: { argb: BORDER_COLOR } }
    }
  }
}

interface AugmentedRow {
  cells: (string | number | null | undefined)[]
  isSectionHeader: boolean
  sectionColor?: string
}

function buildAugmentedRows(sheet: ExcelSheet): AugmentedRow[] {
  const result: AugmentedRow[] = []

  if (!sheet.groups || sheet.groups.length === 0) {
    for (const row of sheet.rows) {
      result.push({ cells: [...row], isSectionHeader: false })
    }

    return result
  }

  const sorted = [...sheet.groups].sort((a, b) => a.startRow - b.startRow)
  let cursor = 0

  for (const g of sorted) {
    if (g.startRow < cursor) continue

    for (let i = cursor; i < g.startRow; i++) {
      result.push({ cells: [...sheet.rows[i]], isSectionHeader: false })
    }

    result.push({ cells: [g.title], isSectionHeader: true, sectionColor: g.color })

    for (let i = g.startRow; i <= g.endRow && i < sheet.rows.length; i++) {
      result.push({ cells: [...sheet.rows[i]], isSectionHeader: false })
    }

    cursor = g.endRow + 1
  }

  for (let i = cursor; i < sheet.rows.length; i++) {
    result.push({ cells: [...sheet.rows[i]], isSectionHeader: false })
  }

  return result
}

function formatDate(locale: string): string {
  const now = new Date()

  try {
    const datePart = now.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })

    const timePart = now.toLocaleTimeString(locale === 'ar' ? 'ar-SA' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })

    return `${datePart} ${timePart}`
  } catch {
    return now.toISOString().slice(0, 16).replace('T', ' ')
  }
}

function buildMetadataLine(companyName?: string, userInfo?: UserInfo, locale?: string): string {
  const isAr = locale === 'ar'
  const parts: string[] = []

  if (companyName) {
    parts.push(`${isAr ? 'الشركة' : 'Company'}: ${companyName}`)
  }

  if (userInfo?.userName) {
    parts.push(`${isAr ? 'تم التصدير بواسطة' : 'Generated by'}: ${userInfo.userName}`)
  }

  parts.push(`${isAr ? 'التاريخ' : 'Date'}: ${formatDate(locale ?? 'en')}`)

  return parts.join('  •  ')
}

export async function buildWorkbook(
  sheets: ExcelSheet[],
  logoBase64?: string | null,
  primaryColor?: string,
  userInfo?: UserInfo,
  locale?: string,
  companyName?: string
): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook()

  wb.creator = 'SSMS'
  wb.created = new Date()

  const brandColor = primaryColor ?? DEFAULT_PRIMARY
  const brandArgb = argbFromHex(brandColor)
  const brandLightArgb = lightenHex(brandColor, 0.85)

  let logoImageId: number | undefined

  if (logoBase64) {
    const raw = logoBase64.replace(/^data:image\/\w+;base64,/, '')
    const ext = logoBase64.startsWith('data:image/png') ? 'png' : 'jpeg'

    logoImageId = wb.addImage({ base64: raw, extension: ext })
  }

  for (const sheet of sheets) {
    if (sheet.rtl === undefined && locale) {
      sheet.rtl = locale === 'ar'
    }
    const ws = wb.addWorksheet(sheet.name.slice(0, 31))
    const colCount = sheet.headers.length
    let rowIdx = 1
    const augmented = buildAugmentedRows(sheet)

    ws.properties.defaultRowHeight = 22

    // ── Logo row (logo on left, metadata on right in same row) ──
    const metaText = buildMetadataLine(companyName, userInfo, locale)

    if (logoImageId != null) {
      ws.getRow(rowIdx).height = 130
      ws.addImage(logoImageId, {
        tl: { col: 0, row: rowIdx - 1 },
        ext: { width: 134, height: 125 }
      })

      if (metaText && colCount > 1) {
        ws.mergeCells(rowIdx, 2, rowIdx, colCount)
        const metaR = ws.getRow(rowIdx)
        const metaCell = metaR.getCell(2)

        metaCell.value = metaText
        applyCellStyle(metaCell, {
          fontSize: 9,
          align: sheet.rtl ? 'left' : 'right',
          color: 'FF666666',
          wrap: true
        })
      }
      rowIdx++
    } else if (metaText) {
      ws.mergeCells(rowIdx, 1, rowIdx, colCount)
      const metaR = ws.getRow(rowIdx)

      metaR.height = 22
      const metaCell = metaR.getCell(1)

      metaCell.value = metaText
      applyCellStyle(metaCell, {
        fontSize: 9,
        align: sheet.rtl ? 'right' : 'left',
        color: 'FF666666'
      })
      rowIdx++
    }

    if (sheet.title) {
      ws.mergeCells(rowIdx, 1, rowIdx, colCount)
      const r = ws.getRow(rowIdx)

      r.height = 36
      const cell = r.getCell(1)

      cell.value = sheet.title
      applyCellStyle(cell, {
        bold: true,
        color: HEADER_FONT_COLOR,
        bgColor: brandArgb,
        fontSize: 14,
        align: 'center',
        border: true
      })
      rowIdx++
    }

    if (rowIdx > 1 && augmented.length > 0) {
      ws.getRow(rowIdx).height = 6
      rowIdx++
    }

    const headerR = ws.getRow(rowIdx)

    headerR.height = 28
    sheet.headers.forEach((h, ci) => {
      const cell = headerR.getCell(ci + 1)

      cell.value = h
      applyCellStyle(cell, {
        bold: true,
        color: HEADER_FONT_COLOR,
        bgColor: brandArgb,
        fontSize: 11,
        align: 'center',
        border: true
      })
    })
    rowIdx++

    augmented.forEach((ar, ri) => {
      const r = ws.getRow(rowIdx)

      r.height = ar.isSectionHeader ? 26 : 22

      if (ar.isSectionHeader) {
        ws.mergeCells(rowIdx, 1, rowIdx, colCount)
        const cell = r.getCell(1)

        cell.value = ar.cells[0] ?? ''
        const sectionColor = ar.sectionColor ?? brandColor

        applyCellStyle(cell, {
          bold: true,
          color: HEADER_FONT_COLOR,
          bgColor: argbFromHex(sectionColor),
          fontSize: 11,
          align: sheet.rtl ? 'right' : 'left',
          border: true
        })
      } else {
        const isEven = ri % 2 === 0
        const bg = isEven ? brandLightArgb : ALT_ROW_BG
        const isRtl = sheet.rtl

        ar.cells.forEach((val, ci) => {
          const cell = r.getCell(ci + 1)

          cell.value = val ?? ''
          applyCellStyle(cell, {
            fontSize: 10,
            align: isRtl ? 'right' : ci === 0 ? 'left' : 'center',
            border: true,
            bgColor: bg
          })
        })
      }

      rowIdx++
    })

    autoFitColumns(ws, colCount)
  }

  return wb
}

export default function DashboardExcelButton({ sheets, filename, className, logoBase64, loading, primaryColor, userInfo, locale, companyName, requiredRoles }: Props) {
  const dictionary = useDictionary()
  const label = dictionary?.shared?.ExportExcel ?? 'Export Excel'
  const [exporting, setExporting] = useState(false)
  const { hasAnyRole } = useAppPermission()

  const effectiveRoles = requiredRoles ?? ['Admin', 'SafetyManager', 'CEO']
  if (!hasAnyRole(...effectiveRoles)) return null

  const isBusy = loading || exporting

  const handleExport = useCallback(async () => {
    if (isBusy) return

    const isRtl = locale === 'ar' || document.documentElement.dir === 'rtl'

    if (!sheets.length || !sheets.some(s => s.rows.length > 0)) {
      toast.error(isRtl ? 'لا توجد بيانات للتصدير' : 'No data to export')
      return
    }

    setExporting(true)

    try {
      const wb = await buildWorkbook(sheets, logoBase64, primaryColor, userInfo, locale, companyName)
      const buffer = await wb.xlsx.writeBuffer()

      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      })

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')

      a.href = url
      const fname = filename ?? `dashboard-${new Date().toISOString().slice(0, 10)}`

      a.download = `${fname}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Excel export failed:', error)
      const isRtl = document.documentElement.dir === 'rtl'

      toast.error(isRtl ? 'فشل تصدير Excel. حاول مرة أخرى.' : 'Excel export failed. Please try again.')
    } finally {
      setExporting(false)
    }
  }, [sheets, filename, logoBase64, primaryColor, userInfo, locale, companyName, isBusy])

  return (
    <Box className={className}>
      <Button
        variant='outlined'
        startIcon={exporting ? <CircularProgress size={18} /> : <i className='ri-file-excel-2-line' />}
        onClick={handleExport}
        disabled={isBusy}
      >
        {exporting ? (dictionary?.shared?.Exporting ?? 'Exporting...') : label}
      </Button>
    </Box>
  )
}
