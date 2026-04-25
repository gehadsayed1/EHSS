'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import classNames from 'classnames'
import { FileText, Trash2 } from 'lucide-react'
import classnames from 'classnames'

// MUI Imports
import Typography from '@mui/material/Typography'

import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'

import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import type { ButtonProps } from '@mui/material'
import { Box, Button, IconButton, TablePagination } from '@mui/material'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'

import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'

import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import ExternalEntitiesRegisterDialog from './ExternalEntitiesRegisterDialog'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import type { ExternalEntity, ExternalEntityParams } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'

// Types
type EntityType = 'government' | 'regulatory' | 'other'
type PermissionLevel = 'view' | 'comment' | 'reply' | 'sign' | 'sending'

type EntityDataType = {
  id: number
  entityName: string
  entityType: EntityType
  contactPerson: string
  phoneNumber: string
  email: string
  username?: string
  permissions?: PermissionLevel[]
}
declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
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
  // States
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

const columnHelper = createColumnHelper<ExternalEntity>()

const ExternalEntitiesTableList = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const tableRef = useRef<HTMLDivElement>(null)

  const router = useRouter()

  // Maps for Display Labels & Styling
  const entityTypeMap: Record<string, string> = {
    government: dictionary['module_1'].entities.types.government,
    regulatory: dictionary['module_1'].entities.types.regulatory,
    supplier: dictionary['module_1'].entities.types.supplier,
    contractor: dictionary['module_1'].entities.types.contractor,
    consultant: dictionary['module_1'].entities.types.consultant,
    other: dictionary['module_1'].entities.types.other
  }

  const permissionStyles: Record<PermissionLevel, string> = {
    view: 'bg-blue-100 text-blue-700',
    comment: 'bg-purple-100 text-purple-700',
    reply: 'bg-indigo-100 text-indigo-700',
    sign: 'bg-green-100 text-green-700',
    sending: 'bg-orange-100 text-orange-700'
  }

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useGlobalSearch<ExternalEntity, ExternalEntityParams>(externalEntitiesService.getPagedExternalEntities, {
    Page: 1,
    PageSize: 10,
    SortBy: 'id',
    SortOrder: 'desc'
  })

  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})

  /* const columns = useMemo<ColumnDef<ExternalEntity, any>[]>(
    () => [
      columnHelper.accessor('entityName', {
        header: dictionary['module_1'].entities.fields.entityName,
        cell: ({ row }) => <Typography className='font-medium text-primary'>{row.original.entityName}</Typography>
      }),

      columnHelper.accessor('entityType', {
        header: dictionary['module_1'].entities.fields.entityType,
        cell: ({ row }) => <Typography>{entityTypeMap[row.original.entityType]}</Typography>
      }),

      columnHelper.accessor('contactPerson', {
        header: dictionary['module_1'].entities.fields.contactPerson,
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography className='text-sm font-medium'>{row.original.contactPerson}</Typography>
            <Typography className='text-xs text-gray-500'>{row.original.phoneNumber}</Typography>
          </div>
        )
      }),

      columnHelper.accessor('email', {
        header: dictionary['module_1'].entities.fields.email,
        cell: ({ row }) => <Typography className='text-sm'>{row.original.email}</Typography>
      }),

      columnHelper.accessor('permissions', {
        header: dictionary['module_1'].entities.fields.permissions,
        cell: ({ row }) => (
          <div className='flex flex-wrap gap-1 max-w-[200px]'>
            {row.original.permissions?.map(perm => (
              <span key={perm} className={`px-2 py-0.5 text-[10px] rounded-full ${permissionStyles[perm]}`}>
                {dictionary['module_1'].entities.permission_labels[perm]}
              </span>
            )) || '-'}
          </div>
        )
      }),

      columnHelper.accessor('username', {
        header: dictionary['module_1'].entities.fields.username,
        cell: ({ row }) =>
          row.original.username ? (
            <div className='flex items-center gap-1'>
              <i className='ri-user-settings-line text-xs' />
              <Typography className='text-sm'>{row.original.username}</Typography>
            </div>
          ) : (
            '-'
          )
      }),

      columnHelper.accessor('id', {
        header: dictionary['module_1'].entities.fields.action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-primary',
                children: <i className='ri-edit-box-line text-[22px]' />
              }}
              dialogProps={{ mode: 'edit', data: row.original }}
              dialog={ExternalEntitiesRegisterDialog}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-error',
                children: <Trash2 />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: dictionary['module_1'].entities.actions.deleteTitle,
                description: dictionary['module_1'].entities.actions.deleteDescription,
                onConfirm: () => console.log('delete entity', row.original.id),
                icon: Trash2,
                btnColor: 'error'
              }}
            />
          </div>
        )
      })
    ],
    [dictionary]
  ) */

  const columns = useMemo<ColumnDef<ExternalEntity, any>[]>(
    () => [
      // Name
      columnHelper.accessor('name', {
        header: dictionary['module_1'].entities.fields.name,
        cell: ({ row }) => <Typography className='font-medium text-primary'>{row.original.name}</Typography>
      }),

      // Entity Type
      columnHelper.accessor('entityType', {
        header: dictionary['module_1'].entities.fields.entityType,
        cell: ({ row }) => {
          const typeKey = row.original.entityType?.toLowerCase()
          const translatedType = entityTypeMap[typeKey] || row.original.entityType

          return <Typography>{translatedType}</Typography>
        }
      }),

      // Contact Person
      columnHelper.accessor('contactPerson', {
        header: dictionary['module_1'].entities.fields.contactPerson,
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography className='text-sm font-medium'>{row.original.contactPerson}</Typography>
            <Typography className='text-xs text-gray-500'>{row.original.phoneNumber}</Typography>
          </div>
        )
      }),

      // Status (isActive)
      columnHelper.accessor('isActive', {
        header: dictionary['module_1'].entities.fields.status,
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 text-xs rounded-full ${
              row.original.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {row.original.isActive
              ? dictionary['module_1'].entities.status.active
              : dictionary['module_1'].entities.status.inactive}
          </span>
        )
      }),

      // Actions
      columnHelper.accessor('id', {
        header: dictionary['module_1'].entities.fields.action,
        cell: ({ row }) => (
          <div className='flex items-center'>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-primary',
                children: <i className='ri-edit-box-line text-[22px]' />
              }}
              dialogProps={{ mode: 'edit', externalEntitydata: row.original, refetch: refetch }}
              dialog={ExternalEntitiesRegisterDialog}
            />

            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-error',
                children: <Trash2 />
              }}
              dialog={ConfirmDialog}
              dialogProps={{
                title: dictionary['module_1'].entities.actions.deleteTitle,
                description: dictionary['module_1'].entities.actions.deleteDescription,
                onConfirm: () => console.log('delete entity', row.original.id),
                icon: Trash2,
                btnColor: 'error'
              }}
            />
          </div>
        )
      })
    ],
    [dictionary, entityTypeMap]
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

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: dictionary['module_1'].entities.search_placeholder,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'status',
      label: dictionary['module_1'].entities.fields.status,
      type: 'select',
      options: [
        { value: true, label: dictionary['module_1'].entities.status.active },
        { value: false, label: dictionary['module_1'].entities.status.inactive }
      ],
      size: { xs: 12, md: 2 }
    },
    {
      name: 'entityType',
      label: dictionary['module_1'].entities.fields.entityType,
      type: 'select',
      options: Object.entries(dictionary['module_1'].entities.types).map(([key, label]) => ({
        value: key,
        label: label as string
      })),
      size: { xs: 12, md: 2 }
    }
  ]

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex flex-1 flex-col'>
          {/* Header Section */}
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <i className='ri-government-line w-8 h-8 text-[var(--mui-palette-primary-contrastText)] text-2xl' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].entities.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].entities.list_title}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={dictionary['module_1'].entities.search_placeholder}
                      className='min-w-[200px]'
                    />

                    <div className='flex items-center max-sm:flex-col gap-4 is-auto'>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          children: dictionary['module_1'].entities.actions.register,
                          color: 'primary',
                          variant: 'contained',
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={ExternalEntitiesRegisterDialog}
                        dialogProps={{ refetch: refetch }}
                      />
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          children: dictionary['shared'].Export,
                          color: 'secondary',
                          variant: 'outlined',
                          startIcon: <i className='ri-upload-2-line' />,
                          className: 'h-full min-w-[140px]'
                        }}
                        dialog={PrintTableModal}
                        dialogProps={{ tableRef: tableRef }}
                      />
                    </div>
                  </div>
                }
              />
              <SearchFilterBar params={queryParams} onChange={updateParams} fields={filterFields} />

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
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={columns.length} style={{ padding: '48px 16px', textAlign: 'center' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                            <Box
                              sx={{
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                border: '3px solid',
                                borderColor: 'primary.main',
                                borderTopColor: 'transparent',
                                animation: 'spin 0.8s linear infinite',
                                '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                              }}
                            />
                            <Typography variant='body2' color='text.secondary'>
                              {dictionary['shared'].Loading}
                            </Typography>
                          </Box>
                        </td>
                      </tr>
                    ) : data.length === 0 ? (
                      <tr>
                        <td colSpan={columns.length} style={{ padding: '56px 16px', textAlign: 'center' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                            <i
                              className='ri-file-search-line'
                              style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                            />
                            <Typography variant='body1' color='text.secondary' fontWeight={500}>
                              {dictionary['shared'].No_data_available}
                            </Typography>
                          </Box>
                        </td>
                      </tr>
                    ) : (
                      table.getRowModel().rows.map(row => (
                        <tr
                          key={row.id}
                          style={{
                            borderBottom: '1px solid var(--mui-palette-divider)',
                            transition: 'background 0.15s',
                            cursor: 'pointer'
                          }}
                          className={classnames({ selected: row.getIsSelected() })}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                          onClick={() => {
                            router.push(`${window.location.pathname}/${row.original.id}`)
                          }}
                        >
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <TablePagination
                component='div'
                count={meta.totalCount}
                page={meta.page - 1}
                rowsPerPage={meta.pageSize}
                onPageChange={(_, page) => updateParams({ Page: page + 1 })}
                onRowsPerPageChange={e => updateParams({ PageSize: Number(e.target.value), Page: 1 })}
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
                labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExternalEntitiesTableList
