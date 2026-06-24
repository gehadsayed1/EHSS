'use client'

import { useCallback } from 'react'

import { Box, Button } from '@mui/material'
import { toast } from 'react-toastify'
import * as XLSX from 'xlsx'

import { useDictionary } from '@/contexts/DictionaryContext'

export interface ExcelSheet {
  name: string
  headers: string[]
  rows: readonly (readonly (string | number | null | undefined)[])[]
}

interface Props {
  sheets: ExcelSheet[]
  filename?: string
  className?: string
}

export default function DashboardExcelButton({ sheets, filename, className }: Props) {
  const dictionary = useDictionary()
  const label = dictionary?.shared?.ExportExcel ?? 'Export Excel'

  const handleExport = useCallback(() => {
    try {
      const wb = XLSX.utils.book_new()

      sheets.forEach(({ name, headers, rows }) => {
        const data = [headers, ...rows.map(r => r.map(c => c ?? ''))]
        const ws = XLSX.utils.aoa_to_sheet(data)

        XLSX.utils.book_append_sheet(wb, ws, name)
      })

      const fname = filename ?? `dashboard-${new Date().toISOString().slice(0, 10)}`

      XLSX.writeFile(wb, `${fname}.xlsx`)
    } catch (error) {
      console.error('Excel export failed:', error)
      const isRtl = document.documentElement.dir === 'rtl'

      toast.error(isRtl ? 'فشل تصدير Excel. حاول مرة أخرى.' : 'Excel export failed. Please try again.')
    }
  }, [sheets, filename])

  return (
    <Box className={className}>
      <Button variant='outlined' startIcon={<i className='ri-file-excel-2-line' />} onClick={handleExport}>
        {label}
      </Button>
    </Box>
  )
}
