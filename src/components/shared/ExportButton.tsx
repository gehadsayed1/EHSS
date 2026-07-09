'use client'

import { useState } from 'react'

import { Button, CircularProgress, Box } from '@mui/material'
import { toast } from 'react-hot-toast'
import { useSession } from 'next-auth/react'

import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import { useAppPermission } from '@/hooks/usePermissions'
import { buildListExcelSheet } from '@/utils/buildListExcelSheet'
import { buildWorkbook } from '@/components/dashboard/DashboardExcelButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { ListExportColumn } from '@/utils/listExcelColumns'
import type { AppPermission } from '@/types/smss/permissionsTypes'

interface ExportButtonProps<T = any> {
  fetcher: () => Promise<T[]>
  columns: ListExportColumn<T>[]
  filename: string
  sheetName?: string
  title?: string
  rtl?: boolean
  langValue?: string
  primaryColor?: string
  buttonLabel?: string
  onSuccess?: () => void
  onError?: (err: unknown) => void
  iconOnly?: boolean
  loading?: boolean
  requiredRoles?: string[]
  permission?: AppPermission
  dataReady?: boolean
}

export default function ExportButton<T = any>({
  fetcher,
  columns,
  filename,
  sheetName,
  title,
  rtl,
  langValue,
  primaryColor = '#8C57FF',
  buttonLabel,
  onSuccess,
  onError,
  iconOnly,
  loading,
  requiredRoles,
  permission,
  dataReady = true
}: ExportButtonProps<T>) {
  const { hasAnyRole, hasPermission } = useAppPermission()
  const effectiveRoles = requiredRoles ?? ['Admin', 'SafetyManager', 'CEO']

  if (permission && !hasPermission(permission)) return null
  if (!hasAnyRole(...effectiveRoles)) return null

  const resolvedRtl = rtl ?? (langValue ? langValue === 'ar' : undefined)
  const [exporting, setExporting] = useState(false)
  const { data: session } = useSession()
  const { base64: logoBase64, isLoading: logoLoading } = useBase64Img()
  const dictionary = useDictionary()
  const defaultLabel = dictionary?.shared?.ExportExcel ?? 'Export Excel'

  const resolveLabel = (col: ListExportColumn): string => {
    if (!col.labelKey) return col.label
    const parts = col.labelKey.split('.')
    let val: any = dictionary
    for (const part of parts) {
      val = val?.[part]
      if (val === undefined) return col.label
    }
    return typeof val === 'string' ? val : col.label
  }

  const handleClick = async () => {
    if (exporting) return
    setExporting(true)
    try {
      const data = await fetcher()

      if (!data || data.length === 0) {
        const isRtl = document.documentElement.lang === 'ar'
        toast.error(isRtl ? 'لا توجد بيانات للتصدير' : 'No data to export')
        return
      }
      const locale = document.documentElement.lang || 'en'
      const userName =
        locale === 'ar'
          ? session?.user?.fullNameAr || session?.user?.fullName
          : session?.user?.fullName || session?.user?.fullNameAr

      const resolvedColumns = columns.map((col) => ({
        ...col,
        label: resolveLabel(col)
      }))
      const sheets = buildListExcelSheet(data, resolvedColumns, {
        filename,
        sheetName: sheetName ?? filename,
        title,
        rtl: resolvedRtl ?? locale === 'ar'
      })

      const wb = await buildWorkbook(
        sheets,
        logoBase64,
        primaryColor,
        { userName, employeeId: session?.user?.employeeId ?? undefined },
        locale
      )

      const buffer = await wb.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}-${locale}-${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast.success('Exported successfully')
      onSuccess?.()
    } catch (err) {
      console.error('Export failed:', err)
      toast.error('Failed to export')
      onError?.(err)
    } finally {
      setExporting(false)
    }
  }

  if (iconOnly) {
    return (
      <Box
        component='button'
        onClick={handleClick}
      disabled={loading || exporting || logoLoading || !dataReady}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: '10px',
        border: 'none',
        bgcolor: loading || exporting || logoLoading || !dataReady ? 'action.disabled' : 'success.main',
        color: '#fff',
        cursor: loading || exporting || logoLoading || !dataReady ? 'default' : 'pointer',
        '&:hover': { bgcolor: loading || exporting || logoLoading || !dataReady ? 'action.disabled' : 'success.dark' },
          transition: 'background-color 0.2s'
        }}
      >
        {loading || exporting || logoLoading || !dataReady ? (
          <CircularProgress size={18} sx={{ color: '#fff' }} />
        ) : (
          <i className='ri-file-excel-2-line' style={{ fontSize: 20 }} />
        )}
      </Box>
    )
  }

  return (
    <Button
      variant='outlined'
      color='success'
      startIcon={
        loading || exporting || logoLoading ? (
          <Box sx={{ display: 'flex' }}>
            <CircularProgress size={16} color='inherit' />
          </Box>
        ) : (
          <i className='ri-file-excel-2-line' />
        )
      }
      onClick={handleClick}
      disabled={loading || exporting || logoLoading || !dataReady}
      sx={{
        borderRadius: 0.5,
        fontWeight: 600,
        textTransform: 'none',
        borderColor: 'success.main',
        color: 'success.main',
        '&:hover': { borderColor: 'success.dark', bgcolor: 'success.lighter' }
      }}
    >
      {buttonLabel || defaultLabel}
    </Button>
  )
}
