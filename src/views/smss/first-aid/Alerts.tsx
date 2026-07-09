'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { AlertTriangle } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

import type { FirstAidAlert } from '@/services/firstAidService'
import { getAlertsPaged, resolveAlert } from '@/services/firstAidService'
import ExportButton from '@/components/shared/ExportButton'
import { alertExportColumns } from '@/utils/exportColumns'

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)

  useEffect(() => setValue(initialValue), [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

type ResolveFormValues = { signature: string }

const ResolveDialog = ({
  open,
  onClose,
  onConfirm,
  t
}: {
  open: boolean
  onClose: () => void
  onConfirm: (data: ResolveFormValues) => Promise<void>
  t: any
}) => {
  const schema = v.object({
    signature: v.pipe(v.string(), v.nonEmpty(t.items.validation.signature))
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ResolveFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: { signature: '' }
  })

  useEffect(() => {
    if (open) reset({ signature: '' })
  }, [open, reset])

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{t.alerts.resolve_title}</DialogTitle>
      <form onSubmit={handleSubmit(onConfirm)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          <Typography variant='body2' color='text.secondary'>
            {t.alerts.actions.resolveDescription}
          </Typography>
          <div>
            <Typography variant='body2' className='mb-1'>
              {t.items.fields.signature}
            </Typography>
            <Controller
              name='signature'
              control={control}
              render={({ field }) => <SignaturePadField value={field.value} onChange={field.onChange} />}
            />
            {errors.signature && (
              <Typography variant='caption' color='error'>
                {errors.signature.message}
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.alerts.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.alerts.actions.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

const alertTypeKeyMap: Record<number, 'LowStock' | 'Expiring' | 'Expired'> = {
  0: 'LowStock',
  1: 'Expiring',
  2: 'Expired'
}

const alertStatusKeyMap: Record<number, 'Active' | 'Resolved'> = {
  0: 'Active',
  1: 'Resolved'
}

const alertTypeColor: Record<string, 'error' | 'warning'> = {
  LowStock: 'warning',
  Expiring: 'warning',
  Expired: 'error'
}

const Alerts = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const { base64: companyLogo } = useBase64Img()

  const [data, setData] = useState<FirstAidAlert[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [resolveOpen, setResolveOpen] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<FirstAidAlert | null>(null)

  const loadAlerts = useCallback(() => {
    getAlertsPaged({ page: page + 1, pageSize, searchTerm: globalFilter || undefined })
      .then(res => {
        setData(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => { setData([]); setTotalCount(0) })
  }, [page, pageSize, globalFilter])

  useEffect(() => {
    loadAlerts()
  }, [loadAlerts])

  const handleSearchChange = (value: string | number) => {
    setGlobalFilter(String(value))
    setPage(0)
  }

  const handleResolve = async (formData: ResolveFormValues) => {
    if (!selectedAlert) return
    await resolveAlert(selectedAlert.id, { alertId: selectedAlert.id, signature: formData.signature })
    loadAlerts()
    setResolveOpen(false)
    setSelectedAlert(null)
  }

  const columnHelper = createColumnHelper<FirstAidAlert>()

  const columns = useMemo<ColumnDef<FirstAidAlert, any>[]>(
    () => [
      columnHelper.accessor('boxNumber', {
        header: t.alerts.fields.box,
        cell: ({ row }) => (
          <Typography
            className='font-medium text-primary cursor-pointer'
            onClick={() => router.push(`/${locale}/first-aid/boxes/${row.original.firstAidBoxId}`)}
          >
            {row.original.boxNumber ?? row.original.firstAidBoxNumber ?? row.original.firstAidBoxId}
          </Typography>
        )
      }),
      columnHelper.accessor('firstAidItemName', {
        header: t.alerts.fields.item,
        cell: ({ row }) => (
          <Typography>
            {locale === 'ar'
              ? (row.original.firstAidItemNameAr || row.original.firstAidItemName)
              : row.original.firstAidItemName}
          </Typography>
        )
      }),
      columnHelper.accessor('alertType', {
        header: t.alerts.fields.type,
        cell: ({ row }) => {
          const key = alertTypeKeyMap[row.original.alertType]

          return (
            <Chip
              label={key ? t.alerts.types[key] : row.original.alertTypeName}
              color={key ? alertTypeColor[key] : 'default'}
              size='small'
            />
          )
        }
      }),
      columnHelper.accessor('messageAr', {
        header: t.alerts.fields.message,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.secondary'>
            {locale === 'ar'
              ? (row.original.messageAr || row.original.message)
              : (row.original.message || row.original.messageAr)}
          </Typography>
        )
      }),
      columnHelper.accessor('status', {
        header: t.alerts.fields.status,
        cell: ({ row }) => {
          const key = alertStatusKeyMap[row.original.status]

          return (
            <Chip
              label={key ? t.alerts.status[key] : row.original.statusName}
              color={row.original.status === 0 ? 'error' : 'success'}
              size='small'
              variant='tonal'
            />
          )
        }
      }),
      columnHelper.accessor('createdAt', {
        header: t.alerts.fields.created_at,
        cell: ({ row }) => (
          <Typography variant='body2'>{new Date(row.original.createdAt).toLocaleDateString()}</Typography>
        )
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, locale]
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    rowCount: totalCount,
    filterFns: {
      fuzzy: () => true
    }
  })

  if (!hasPermission(PERMISSIONS.FIRST_AID.VIEW)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.view_alerts}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <Button
                  variant='text'
                  color='inherit'
                  startIcon={<i className='ri-arrow-left-line' />}
                  onClick={() => router.push(`/${locale}/first-aid/dashboard`)}
                  sx={{ minWidth: 'unset', px: 1, mr: 1 }}
                />
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-error-main)] rounded-full'>
                  <AlertTriangle className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.alerts.title}</h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full'>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={t.alerts.list_title}
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={handleSearchChange}
                      placeholder={t.alerts.search_placeholder}
                      className='min-w-[200px]'
                    />
                    <ExportButton
                      fetcher={async () => {
                        const result = await getAlertsPaged({ pageSize: 10000 })
                        return result.items || []
                      }}
                      columns={alertExportColumns}
                      filename='first-aid-alerts'
                      sheetName='Alerts'
                      rtl={locale === 'ar'}
                      iconOnly
                      permission={PERMISSIONS.EXPORT.ANY}
                    />
                    <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        variant: 'outlined',
                        color: 'secondary',
                        startIcon: <i className='ri-printer-line' />,
                        className: 'min-w-[120px]',
                        children: dictionary['shared'].Export
                      }}
                      dialog={PrintTableModal}
                      dialogProps={{ tableRef: printRef }}
                    />
                  </div>
                }
              />
              <div className='overflow-x-auto' ref={tableRef}>
                <table className={tableStyles.table}>
                  <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                          <th key={header.id}>
                            {header.isPlaceholder ? null : (
                              <div
                                className={classNames({
                                  'flex items-center': header.column.getIsSorted(),
                                  'cursor-pointer select-none': header.column.getCanSort()
                                })}
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {{
                                  asc: <i className='ri-arrow-up-s-line text-xl' />,
                                  desc: <i className='ri-arrow-down-s-line text-xl' />
                                }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                              </div>
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  {data.length === 0 ? (
                    <tbody>
                      <tr>
                        <td colSpan={columns.length} className='text-center'>
                          {dictionary['shared'].No_data_available}
                        </td>
                      </tr>
                    </tbody>
                  ) : (
                    <tbody>
                      {table.getRowModel().rows.map(row => (
                        <tr key={row.id}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  )}
                </table>
              </div>
              <TablePagination
                component='div'
                count={totalCount}
                page={page}
                rowsPerPage={pageSize}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${dictionary['shared'].of} ${count}`}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={e => {
                  setPageSize(parseInt(e.target.value, 10))
                  setPage(0)
                }}
              />
            </Card>
          </div>
        </div>
      </div>

      <ResolveDialog
        open={resolveOpen}
        onClose={() => {
          setResolveOpen(false)
          setSelectedAlert(null)
        }}
        onConfirm={handleResolve}
        t={t}
      />

      {/* Hidden print-friendly content for PrintTableModal */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, overflow: 'hidden', height: 0 }}>
        <div ref={printRef} style={{ width: '100%', direction: locale === 'ar' ? 'rtl' : 'ltr', padding: '20px', fontFamily: 'Cairo, sans-serif', boxSizing: 'border-box' }}>
          <style>{`html, body { overflow-x: hidden !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box; }`}</style>
          <div style={{ marginBottom: '20px', paddingBottom: '14px', borderBottom: '2px solid #32475c', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Logo + brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src={companyLogo || '/images/logos/SSMS_Logo.png'} alt='Logo' style={{ height: '125px', width: 'auto' }} />
              <div style={{ width: '2px', height: '48px', background: '#32475c', margin: '0 4px' }} />
              <div>
                <p style={{ margin: 0, fontWeight: 900, color: '#32475c', fontSize: '18px', lineHeight: '1' }}>EHSS</p>
                <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: 600 }}>
                  {locale === 'ar' ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                </p>
              </div>
            </div>
            {/* Title + date + count */}
            <div style={{ textAlign: locale === 'ar' ? 'left' : 'right' }}>
              <p style={{ margin: 0, fontWeight: 800, color: '#000', fontSize: '15px' }}>{t.alerts.title}</p>
              <p style={{ margin: '4px 0 0', color: '#666', fontSize: '13px' }}>
                {new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p style={{ margin: '2px 0 0', color: '#888', fontSize: '12px' }}>{`${t.alerts.list_title} — ${totalCount}`}</p>
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px', tableLayout: 'fixed' }}>
            <thead>
              <tr style={{ background: '#fff3f3' }}>
                {[t.alerts.fields.box, t.alerts.fields.item, t.alerts.fields.type, t.alerts.fields.message, t.alerts.fields.status, t.alerts.fields.created_at].map((h, i) => (
                  <th key={i} style={{ border: '1px solid #f0c7c7', padding: '12px 16px', fontWeight: 700, color: '#32475c', textAlign: 'inherit', wordBreak: 'break-word' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => {
                const typeKey = alertTypeKeyMap[row.alertType]
                const statusKey = alertStatusKeyMap[row.status]

                return (
                  <tr key={row.id} style={{ background: i % 2 === 0 ? '#fff' : '#fff8f8' }}>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px', wordBreak: 'break-word' }}>{row.boxNumber ?? row.firstAidBoxNumber ?? row.firstAidBoxId}</td>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px', wordBreak: 'break-word' }}>
                      {locale === 'ar' ? (row.firstAidItemNameAr || row.firstAidItemName) : row.firstAidItemName}
                    </td>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px' }}>
                      <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: '4px', fontSize: '13px', fontWeight: 600, background: typeKey === 'Expired' ? '#fde8e8' : '#fff3e0', color: typeKey === 'Expired' ? '#c62828' : '#e65100' }}>
                        {typeKey ? t.alerts.types[typeKey] : row.alertTypeName}
                      </span>
                    </td>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px', wordBreak: 'break-word', color: '#555' }}>
                      {locale === 'ar' ? (row.messageAr || row.message) : (row.message || row.messageAr)}
                    </td>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px' }}>
                      <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: '4px', fontSize: '13px', fontWeight: 600, background: row.status === 0 ? '#fde8e8' : '#e6f4ea', color: row.status === 0 ? '#c62828' : '#1e7e34' }}>
                        {statusKey ? t.alerts.status[statusKey] : row.statusName}
                      </span>
                    </td>
                    <td style={{ border: '1px solid #f0e0e0', padding: '11px 16px', wordBreak: 'break-word' }}>
                      {new Date(row.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Alerts
