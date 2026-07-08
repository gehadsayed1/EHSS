'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'
import Link from 'next/link'

import classnames from 'classnames'

import { Award, Trash2 } from 'lucide-react'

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
import { useLicenses } from '@/hooks/companyDataModule/useLicenses'
import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'
import { licenseService } from '@/services/(companyDataModule)/licenseService'
import ContractRegisterDialog from './ContractRegisterDialog'
import ViewContractAttachmentsDialog from './ViewContractAttachmentsDialog'
import RenewContractDialog from './RenewContractDialog'

import { contractsService } from '@/services/(companyDataModule)/contractService'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import type { Contract, ContractDataType, ContractParams } from '@/types/smss/companyDataModule/contractsTypes'
import ExporTableModal from '@/components/ssmsComponents/ExportTableModal'
import ExportButton from '@/components/shared/ExportButton'
import { contractExportColumns } from '@/utils/exportColumns'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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

const columnHelper = createColumnHelper<Contract>()

export const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
  children,
  color,
  variant
})

const ContractssTableList = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()

  const params = useParams()
  const { lang: locale } = params

  const tableRef = useRef<HTMLDivElement>(null)

  const statusMap = {
    active: {
      label: dictionary['module_1'].contracts.status.valid,
      class: 'bg-green-100 text-green-700'
    },
    expired: {
      label: dictionary['module_1'].contracts.status.expired,
      class: 'bg-red-100 text-red-700'
    },
    renewing: {
      label: dictionary['module_1'].contracts.status.renewing,
      class: 'bg-yellow-100 text-yellow-700'
    },
    cancelled: {
      label: dictionary['module_1'].contracts.status.cancelled,
      class: 'bg-gray-200 text-gray-700'
    }
  }

  // States
  const [rowSelection, setRowSelection] = useState({})

  const [globalFilter, setGlobalFilter] = useState('')

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useGlobalSearch<Contract, ContractParams>(contractsService.getPagedContracts, {
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const columns = useMemo<ColumnDef<Contract, any>[]>(
    () => [
      columnHelper.accessor('contractNumber', {
        header: dictionary['module_1'].contracts.fields.contractNumber,
        cell: ({ row }) => <Typography>{row.original.contractNumber}</Typography>
      }),
      columnHelper.accessor('contractorName', {
        header: dictionary['module_1'].contracts.fields.contractor,
        cell: ({ row }) => (
          <Typography className='font-medium'>
            {locale == 'ar' ? row.original.contractorName : row.original.contractorName}
          </Typography>
        )
      }),

      columnHelper.accessor('endDate', {
        header: dictionary['module_1'].contracts.fields.endDate,
        cell: ({ row }) => (
          <Typography>
            {new Date(row.original.endDate!).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}
          </Typography>
        )
      }),

      columnHelper.accessor('value', {
        header: dictionary['module_1'].contracts.fields.contractValue,
        cell: ({ row }) => <Typography>{row.original.value + ' ' + row.original.currency}</Typography>
      }),

      columnHelper.accessor('status', {
        header: dictionary['module_1'].contracts.fields.status,
        cell: ({ row }) => {
          const statusKey = row.original.status.toLowerCase() as keyof typeof statusMap
          const status = statusMap[statusKey]

          if (!status) return row.original.status

          return <span className={`px-2 py-1 text-xs rounded-full ${status.class}`}>{status.label}</span>
        }
      }),

      columnHelper.accessor('id', {
        id: 'actions',
        header: dictionary['shared'].Actions,
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* View */}
            <PermissionGate permission={PERMISSIONS.CONTRACTS.VIEW}>
              <Link
                href={`/${locale}/master-data-compliance-management/contracts/${row.original.id}`}
                prefetch={false}
                className='inline-flex'
              >
                <IconButton className='text-info' title={dictionary['module_1'].contracts.actions.view}>
                  <i className='ri-file-info-line text-[22px]' />
                </IconButton>
              </Link>
            </PermissionGate>
            {/* Edit */}
            <PermissionGate permission={PERMISSIONS.CONTRACTS.EDIT}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-primary',
                  title: dictionary['module_1'].contracts.actions.edit,

                  children: <i className='ri-edit-box-line text-[22px]' />
                }}
                dialogProps={{ mode: 'edit', contractData: row.original, refetch: refetch }}
                dialog={ContractRegisterDialog}
              />
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.CONTRACTS.VIEW}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-info',
                  title: dictionary['module_1'].contracts.actions.view_attachments,
                  children: <i className='ri-eye-line text-[22px]' />
                }}
                dialog={ViewContractAttachmentsDialog}
                dialogProps={{
                  contractData: row.original,
                  locale: locale
                }}
              />
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.CONTRACTS.RENEW}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-success',
                  title: dictionary['module_1'].contracts.actions.renew_contract,
                  children: <i className='ri-refresh-line text-[22px]' />
                }}
                dialog={RenewContractDialog}
                dialogProps={{
                  contractData: row.original,
                  refreshData: () => refetch()
                }}
              />
            </PermissionGate>
            {/* Delete */}
            <PermissionGate permission={PERMISSIONS.CONTRACTS.DELETE}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-error',
                  title: dictionary['module_1'].contracts.actions.deleteTitle,
                  children: <Trash2 />
                }}
                dialog={ConfirmDialog}
                dialogProps={{
                  title: dictionary['module_1'].contracts.actions.deleteTitle,
                  description: dictionary['module_1'].contracts.actions.deleteDescription,
                  onConfirm: () => contractsService.deleteContract(row.original.id!),
                  icon: Trash2,
                  btnColor: 'error'
                }}
              />
            </PermissionGate>
          </div>
        )
      })
    ],
    []
  )

  const sorting = useMemo(() => {
    return queryParams.SortBy ? [{ id: queryParams.SortBy, desc: queryParams.SortOrder === 'desc' }] : []
  }, [queryParams.SortBy, queryParams.SortOrder])

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      sorting
    },

    onSortingChange: updater => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (newSorting.length > 0) {
        const newSortBy = newSorting[0].id
        const newSortOrder = newSorting[0].desc ? 'desc' : 'asc'

        if (newSortBy === queryParams.SortBy && newSortOrder === queryParams.SortOrder) {
          return
        }

        updateParams({
          SortBy: newSortBy,
          SortOrder: newSortOrder
        })
      }
    },

    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const [ContractTypesOptions, setContractTypesOptions] = useState<any[]>([])

  useEffect(() => {
    const fetchAllOptions = async () => {
      try {
        let typesRes = await contractsService.getContractTypesPaged({ PageSize: 1000 })

        setContractTypesOptions(typesRes?.items || [])
      } catch (error) {
        console.error('Error fetching form options:', error)
      }
    }

    fetchAllOptions()
  }, [])

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: dictionary['module_1'].contracts.Search_Contracts,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'status',
      label: dictionary['module_1'].contracts.fields.status,
      type: 'select',
      options: [
        { label: 'All', value: '' },
        { value: 'active', label: dictionary['module_1'].contracts.status.valid },
        { value: 'renewing', label: dictionary['module_1'].contracts.status.renewing },
        { value: 'expired', label: dictionary['module_1'].contracts.status.expired },
        { value: 'cancelled', label: dictionary['module_1'].contracts.status.cancelled }
      ],
      size: { xs: 12, md: 2 }
    },
    {
      name: 'licenseTypeId',
      label: dictionary['module_1'].contracts.fields.contractType,
      type: 'select',
      options: ContractTypesOptions.map(item => ({
        label: locale === 'ar' ? item.nameAr : item.name,
        value: item.id
      })),
      size: { xs: 12, md: 2 }
    },
    {
      name: 'from',
      label: dictionary['shared'].FromDate,
      type: 'date',
      size: { xs: 12, md: 2 }
    },
    {
      name: 'to',
      label: dictionary['shared'].ToDate,
      type: 'date',
      size: { xs: 12, md: 2 }
    }
  ]

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classnames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Award className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].contracts.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].contracts.Contracts_List}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    {/* <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={dictionary['module_1'].licenses.Search_Licenses}
                      className='min-w-[200px]'
                    /> */}

                    <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
                      <PermissionGate permission={PERMISSIONS.CONTRACTS.CREATE}>
                        <OpenDialogOnElementClick
                          element={Button}
                          elementProps={{
                            ...buttonProps(
                              dictionary['module_1'].contracts.actions.register_contract,
                              'primary',
                              'contained'
                            ),
                            className: 'h-full min-w-[140px]'
                          }}
                          dialog={ContractRegisterDialog}
                          dialogProps={{ refetch: refetch }}
                        />
                      </PermissionGate>
                      <ExportButton
                        fetcher={async () => {
                          const result = await contractsService.getPagedContracts({ PageSize: 10000 })
                          return result.items || []
                        }}
                        columns={contractExportColumns}
                        filename='contracts'
                        sheetName='Contracts'
                        rtl={locale === 'ar'}
                        permission={PERMISSIONS.EXPORT.ANY}
                      />
                      <PermissionGate permission={PERMISSIONS.CONTRACTS.VIEW}>
                        <OpenDialogOnElementClick
                          element={Button}
                          elementProps={{
                            ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                            startIcon: <i className='ri-upload-2-line' />,
                            className: 'h-full min-w-[140px]'
                          }}
                          dialog={ExporTableModal}
                          dialogProps={{
                            data: null,
                            dataFn: () => contractsService.getPagedContracts({ PageSize: 1000 }),
                            columns: useMemo(() => {
                              return columns.filter(col => col.id !== 'actions')
                            }, [columns]),
                            title: locale == 'ar' ? 'تقرير العقود' : 'Contracts Report',
                            isRtl: locale == 'ar' ? true : false
                          }}
                        />
                      </PermissionGate>
                    </div>
                  </div>
                }
              />
              <SearchFilterBar params={queryParams} onChange={updateParams} fields={filterFields} />
              <Box
                sx={{
                  borderRadius: 0.2,
                  border: '1px solid',
                  borderColor: 'divider',

                  overflow: 'hidden'
                }}
              >
                <div className='overflow-x-auto' ref={tableRef}>
                  <table className={tableStyles.table}>
                    <thead>
                      {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map(header => (
                            <th key={header.id}>
                              {header.isPlaceholder ? null : (
                                <>
                                  <div
                                    className={classnames({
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
                                </>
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
                          <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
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
              </Box>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContractssTableList
