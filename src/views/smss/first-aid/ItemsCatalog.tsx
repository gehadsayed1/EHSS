'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'

import { useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Trash2, Plus } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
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

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { itemCatalogExportColumns } from '@/utils/exportColumns'

import type { ItemCatalog } from '@/services/firstAidService'
import { getItemsCatalogPaged, createItemCatalog, updateItemCatalog, deleteItemCatalog } from '@/services/firstAidService'

type CatalogFormValues = {
  name: string
  nameAr: string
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

const CatalogDialog = ({
  open,
  onClose,
  onSave,
  initial,
  t
}: {
  open: boolean
  onClose: () => void
  onSave: (data: CatalogFormValues) => Promise<void>
  initial?: ItemCatalog
  t: any
}) => {
  const schema = v.object({
    name: v.pipe(v.string(), v.nonEmpty(t.item_catalog.validation.name)),
    nameAr: v.pipe(v.string(), v.nonEmpty(t.item_catalog.validation.name_ar))
  })

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CatalogFormValues>({
    resolver: valibotResolver(schema),
    defaultValues: { name: initial?.name ?? '', nameAr: initial?.nameAr ?? '' }
  })

  useEffect(() => {
    if (open) reset({ name: initial?.name ?? '', nameAr: initial?.nameAr ?? '' })
  }, [open, initial, reset])

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>{initial ? t.item_catalog.edit_title : t.item_catalog.add_title}</DialogTitle>
      <form onSubmit={handleSubmit(onSave)}>
        <DialogContent className='flex flex-col gap-4 pt-2'>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                label={t.item_catalog.fields.name}
                error={!!errors.name}
                helperText={errors.name?.message}
                {...field}
              />
            )}
          />
          <Controller
            name='nameAr'
            control={control}
            render={({ field }) => (
              <TextField
                fullWidth
                label={t.item_catalog.fields.name_ar}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
                {...field}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant='outlined' color='secondary'>
            {t.item_catalog.actions.cancel}
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {t.item_catalog.actions.save}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

const columnHelper = createColumnHelper<ItemCatalog>()

const ItemsCatalog = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']

  const [data, setData] = useState<ItemCatalog[]>([])
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ItemCatalog | null>(null)

  const loadItems = useCallback(() => {
    getItemsCatalogPaged({ page: page + 1, pageSize, searchTerm: searchTerm || undefined })
      .then(res => {
        setData(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => {
        setData([])
        setTotalCount(0)
      })
  }, [page, pageSize, searchTerm])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const handleSearchChange = (value: string | number) => {
    setSearchTerm(String(value))
    setPage(0)
  }

  const handleSave = async (formData: CatalogFormValues) => {
    if (selectedItem) {
      await updateItemCatalog(selectedItem.id, formData)
    } else {
      await createItemCatalog(formData)
    }

    loadItems()
    setDialogOpen(false)
    setSelectedItem(null)
  }

  const handleDelete = async (id: string) => {
    await deleteItemCatalog(id)
    loadItems()
  }

  const canManage = hasPermission(PERMISSIONS.FIRST_AID.EDIT) || hasPermission(PERMISSIONS.FIRST_AID.MANAGE)

  const columns: ColumnDef<ItemCatalog, any>[] = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: t.item_catalog.fields.name,
        cell: ({ row }) => <Typography variant='body2'>{row.original.name}</Typography>
      }),
      columnHelper.accessor('nameAr', {
        header: t.item_catalog.fields.name_ar,
        cell: ({ row }) => <Typography variant='body2'>{row.original.nameAr}</Typography>
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <div className='text-end'>{(dictionary['navigation'] as any)?.actions || 'Actions'}</div>,
        cell: ({ row }) => (
          <div className='flex justify-end gap-1'>
            {canManage && (
              <IconButton
                size='small'
                className='text-warning'
                onClick={() => {
                  setSelectedItem(row.original)
                  setDialogOpen(true)
                }}
              >
                <i className='ri-edit-box-line text-[18px]' />
              </IconButton>
            )}
            {canManage && (
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  size: 'small',
                  className: 'text-error',
                  children: <Trash2 size={16} />
                }}
                dialog={ConfirmDialog}
                dialogProps={{
                  title: t.item_catalog.actions.deleteTitle,
                  description: t.item_catalog.actions.deleteDescription,
                  onConfirm: () => handleDelete(row.original.id),
                  icon: Trash2,
                  btnColor: 'error'
                }}
              />
            )}
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, canManage]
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
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <div>
                  <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.item_catalog.title}</h1>
                  <Typography variant='body2' color='text.secondary'>
                    {t.item_catalog.subtitle}
                  </Typography>
                </div>
              </div>
              {canManage && (
                <Button
                  variant='contained'
                  startIcon={<Plus size={16} />}
                  onClick={() => {
                    setSelectedItem(null)
                    setDialogOpen(true)
                  }}
                >
                  {t.item_catalog.actions.add}
                </Button>
              )}
            </div>
          </div>

          <div className='p-6 pt-0'>
            <Card sx={{ boxShadow: 0 }}>
              <CardHeader
                title={t.item_catalog.list_title}
                action={
                  <div className='flex items-center gap-2'>
                    <ExportButton
                      fetcher={async () => {
                        const result = await getItemsCatalogPaged({ pageSize: 10000 })
                        return result.items || []
                      }}
                      columns={itemCatalogExportColumns}
                      filename='first-aid-items-catalog'
                      sheetName='Item Catalog'
                      rtl={locale === 'ar'}
                      iconOnly
                      permission={PERMISSIONS.EXPORT.ANY}
                    />
                    <DebouncedInput
                      value={searchTerm}
                      onChange={handleSearchChange}
                      placeholder={t.item_catalog.search_placeholder}
                      sx={{ minWidth: 240 }}
                    />
                  </div>
                }
              />
              <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                <div className='overflow-x-auto'>
                  <table className={tableStyles.table}>
                    <thead>
                      {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map(header => (
                            <th key={header.id}>
                              {header.isPlaceholder ? null : (
                                <div
                                  className={classNames({ 'flex items-center': header.column.getIsSorted(), 'cursor-pointer select-none': header.column.getCanSort() })}
                                  onClick={header.column.getToggleSortingHandler()}
                                >
                                  {flexRender(header.column.columnDef.header, header.getContext())}
                                  {{
                                    asc: <i className='ri-arrow-up-s-line text-xl' />,
                                    desc: <i className='ri-arrow-down-s-line text-xl' />
                                  }[header.column.getIsSorted() as string] ?? null}
                                </div>
                              )}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody>
                      {table.getRowModel().rows.length === 0 ? (
                        <tr>
                          <td colSpan={columns.length} className='text-center py-6'>
                            <Typography color='text.secondary'>{dictionary['shared'].No_data_available}</Typography>
                          </td>
                        </tr>
                      ) : (
                        table.getRowModel().rows.map(row => (
                          <tr key={row.id}>
                            {row.getVisibleCells().map(cell => (
                              <td key={cell.id}>
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <CatalogDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setSelectedItem(null)
        }}
        onSave={handleSave}
        initial={selectedItem ?? undefined}
        t={t}
      />
    </div>
  )
}

export default ItemsCatalog
