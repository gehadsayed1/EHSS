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
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

import type { FirstAidAlert } from '@/services/firstAidService'
import { getAlertsPaged, resolveAlert, getBoxesPaged } from '@/services/firstAidService'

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

  const [data, setData] = useState<FirstAidAlert[]>([])
  const [boxNumberMap, setBoxNumberMap] = useState<Record<string, string>>({})
  const [globalFilter, setGlobalFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [resolveOpen, setResolveOpen] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<FirstAidAlert | null>(null)

  useEffect(() => {
    getBoxesPaged({ pageSize: 1000 }).then(res => {
      const map: Record<string, string> = {}
      res.items.forEach(b => { map[b.id] = b.boxNumber })
      setBoxNumberMap(map)
    }).catch(() => {})
  }, [])

  const loadAlerts = useCallback(() => {
    getAlertsPaged({ pageNumber: page + 1, pageSize, searchTerm: globalFilter || undefined })
      .then(res => {
        setData(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => setData([]))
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
      columnHelper.accessor('firstAidBoxNumber', {
        header: t.alerts.fields.box,
        cell: ({ row }) => (
          <Typography
            className='font-medium text-primary cursor-pointer'
            onClick={() => router.push(`/${locale}/first-aid/boxes/${row.original.firstAidBoxId}`)}
          >
            {boxNumberMap[row.original.firstAidBoxId] ?? row.original.firstAidBoxNumber ?? row.original.firstAidBoxId}
          </Typography>
        )
      }),
      columnHelper.accessor('firstAidItemName', {
        header: t.alerts.fields.item,
        cell: ({ row }) => <Typography>{row.original.firstAidItemName}</Typography>
      }),
      columnHelper.accessor('alertType', {
        header: t.alerts.fields.type,
        cell: ({ row }) => (
          <Chip
            label={
              t.alerts.types[row.original.alertType as keyof typeof t.alerts.types] ?? row.original.alertTypeName
            }
            color={alertTypeColor[row.original.alertType] ?? 'default'}
            size='small'
          />
        )
      }),
      columnHelper.accessor('messageAr', {
        header: t.alerts.fields.message,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.secondary'>
            {row.original.messageAr || row.original.message}
          </Typography>
        )
      }),
      columnHelper.accessor('status', {
        header: t.alerts.fields.status,
        cell: ({ row }) => (
          <Chip
            label={
              t.alerts.status[row.original.status as keyof typeof t.alerts.status] ?? row.original.statusName
            }
            color={row.original.status === 'Active' ? 'error' : 'success'}
            size='small'
            variant='tonal'
          />
        )
      }),
      columnHelper.accessor('createdAt', {
        header: t.alerts.fields.created_at,
        cell: ({ row }) => (
          <Typography variant='body2'>{new Date(row.original.createdAt).toLocaleDateString()}</Typography>
        )
      }),
      columnHelper.accessor('id', {
        header: t.boxes.action,
        cell: ({ row }) =>
          row.original.status === 'Active' ? (
            <Button
              variant='outlined'
              color='success'
              size='small'
              onClick={() => {
                setSelectedAlert(row.original)
                setResolveOpen(true)
              }}
            >
              {t.alerts.actions.resolve}
            </Button>
          ) : null
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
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

  if (!hasPermission('FirstAid.View')) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {locale === 'ar' ? 'غير مصرح لك' : 'Access Denied'}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {locale === 'ar' ? 'لا تملك صلاحية عرض التنبيهات' : 'You do not have permission to view alerts'}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {locale === 'ar' ? 'رجوع' : 'Go Back'}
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
                    <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        variant: 'outlined',
                        color: 'secondary',
                        startIcon: <i className='ri-upload-2-line' />,
                        className: 'min-w-[120px]',
                        children: dictionary['shared'].Export
                      }}
                      dialog={PrintTableModal}
                      dialogProps={{ tableRef }}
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
    </div>
  )
}

export default Alerts
