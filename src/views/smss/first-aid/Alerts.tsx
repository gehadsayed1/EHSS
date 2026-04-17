'use client'

import { useState, useEffect, useMemo, useRef } from 'react'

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
import type { TextFieldProps } from '@mui/material/TextField'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues
} from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'

import type { FirstAidAlert } from '@/services/firstAidService'
import { getAlerts, resolveAlert } from '@/services/firstAidService'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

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

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)

  const [data, setData] = useState<FirstAidAlert[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [resolveOpen, setResolveOpen] = useState(false)
  const [selectedAlert, setSelectedAlert] = useState<FirstAidAlert | null>(null)

  const loadAlerts = () => {
    getAlerts()
      .then(setData)
      .catch(() => setData([]))
  }

  useEffect(() => {
    loadAlerts()
  }, [])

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
          <Typography className='font-medium'>{row.original.firstAidBoxNumber ?? row.original.firstAidBoxId}</Typography>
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
            label={t.alerts.types[row.original.alertType as keyof typeof t.alerts.types] ?? row.original.alertTypeName}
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
            label={t.alerts.status[row.original.status as keyof typeof t.alerts.status] ?? row.original.statusName}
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
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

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
            <div className='flex items-center gap-3'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-error-main)] rounded-full'>
                <AlertTriangle className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.alerts.title}</h1>
            </div>
          </div>

          <div className='p-6 pt-0'>
            <Card sx={{ boxShadow: 0 }}>
              <CardHeader
                title={t.alerts.list_title}
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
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
                  {table.getFilteredRowModel().rows.length === 0 ? (
                    <tbody>
                      <tr>
                        <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                          {dictionary['shared'].No_data_available}
                        </td>
                      </tr>
                    </tbody>
                  ) : (
                    <tbody>
                      {table
                        .getRowModel()
                        .rows.slice(0, table.getState().pagination.pageSize)
                        .map(row => (
                          <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                            {row.getVisibleCells().map(cell => (
                              <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  )}
                </table>
              </div>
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
