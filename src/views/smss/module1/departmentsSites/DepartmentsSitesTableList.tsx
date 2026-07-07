'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import classnames from 'classnames'

import { Award, Building2, Trash2 } from 'lucide-react'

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
import { Box, Button, IconButton, Tab, TablePagination } from '@mui/material'

import { TabContext, TabList, TabPanel } from '@mui/lab'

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

import { contractsService } from '@/services/(companyDataModule)/contractService'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import type { Contract, ContractDataType, ContractParams } from '@/types/smss/companyDataModule/contractsTypes'
import DepartmentRegisterDialog from './DepartmentRegisterDialog'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import type {
  Department,
  DepartmentSearchParams,
  Site,
  SiteSearchParams
} from '@/types/smss/companyDataModule/departmentsSitesTypes'
import { departmentsService, sitesService } from '@/services/(companyDataModule)/departmentsSitesService'
import SiteRegisterDialog from './SiteRegisterDialog'
import EntityUsersDialog from './EntityUsersDialog'
import DepartmentViewDialog from './DepartmentViewDialog'
import SiteViewDialog from './SiteViewDialog'
import ExporTableModal from '@/components/ssmsComponents/ExportTableModal'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'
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

const columnHelper = createColumnHelper<Department>()
const columnHelperSites = createColumnHelper<Site>()

const DepartmentsSitesTableList = () => {
  const dictionary = useDictionary()
  const shared = dictionary.shared
  const t = dictionary.module_1.departments_sites
  const { settings } = useSettings()

  const params = useParams()
  const { lang: locale } = params

  const tableRef = useRef<HTMLDivElement>(null)
  const tableRefSites = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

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

  const {
    data: departments,
    loading: isDeptsLoading,
    meta: deptsMeta,
    params: deptsParams,
    updateParams: updateDeptsParams,
    refetch: refetchDepts
  } = useGlobalSearch<Department, DepartmentSearchParams>(departmentsService.getPagedDepartments, {
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const {
    data: sites,
    loading: isSitesLoading,
    meta: sitesMeta,
    params: sitesParams,
    updateParams: updateSitesParams,
    refetch: refetchSites
  } = useGlobalSearch<Site, SiteSearchParams>(sitesService.getPagedSites, {
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const columns = useMemo<ColumnDef<Department, any>[]>(
    () => [
      columnHelper.accessor('name', {
        header: t.departments.fields.name,
        cell: ({ row }) => (
          <Typography className='font-medium text-primary'>
            {locale === 'ar' ? row.original.nameAr : row.original.name}
          </Typography>
        )
      }),
      columnHelper.accessor('managerName', {
        header: t.departments.fields.manager,
        cell: ({ row }) => <Typography>{row.original.managerName || '---'}</Typography>
      }),
      columnHelper.accessor('usersCount', {
        header: t.departments.fields.usersCount,
        cell: ({ row }) => <Typography>{row.original.usersCount}</Typography>
      }),
      columnHelper.accessor('isActive', {
        header: t.status.status,
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 text-xs rounded-full ${row.original.isActive ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}
          >
            {row.original.isActive ? t.status.Active : t.status.inactive}
          </span>
        )
      }),
      columnHelper.accessor('id', {
        id: 'actions',
        header: dictionary['shared'].Actions,
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* View */}
            <PermissionGate permission={PERMISSIONS.DEPARTMENTS.VIEW}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-info',
                  title: t.departments.actions.view,
                  children: <i className='ri-file-info-line text-[22px]' />
                }}
                dialog={DepartmentViewDialog}
                dialogProps={{
                  departmentData: row.original
                }}
              />
            </PermissionGate>
            {/* Edit */}
            <PermissionGate permission={PERMISSIONS.DEPARTMENTS.EDIT}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-primary',
                  title: t.edit,
                  children: <i className='ri-edit-box-line text-[22px]' />
                }}
                dialogProps={{ mode: 'edit', departmentData: row.original, refetch: refetchDepts }}
                dialog={DepartmentRegisterDialog}
              />
            </PermissionGate>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-info',
                title: t.view_users,
                children: <i className='ri-group-line text-[22px]' />
              }}
              dialog={EntityUsersDialog}
              dialogProps={{
                entityId: row.original.id,
                entityType: 'department',
                entityName: locale === 'ar' ? row.original.nameAr : row.original.name
              }}
            />
            {/* Delete */}
            <PermissionGate permission={PERMISSIONS.DEPARTMENTS.DELETE}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-error',
                  title: t.delete,
                  children: <Trash2 />
                }}
                dialog={GlobalConfirmationDialog}
                dialogProps={{
                  title: t.departments.actions.deleteTitle,
                  description: t.departments.actions.deleteDescription,
                  actionService: () => departmentsService.deleteDepartment(row.original.id!),
                  icon: Trash2,
                  btnColor: 'error',
                  type: 'delete',
                  refetch: refetchDepts
                }}
              />
            </PermissionGate>
          </div>
        )
      })
    ],
    [locale, dictionary, refetchDepts]
  )

  const columnsSites = useMemo<ColumnDef<Site, any>[]>(
    () => [
      columnHelperSites.accessor('name', {
        header: t.sites.fields.name,
        cell: ({ row }) => (
          <Typography className='font-medium text-primary'>
            {locale === 'ar' ? row.original.nameAr : row.original.name}
          </Typography>
        )
      }),
      columnHelperSites.accessor('location', {
        header: t.sites.fields.location,
        cell: ({ row }) => <Typography>{row.original.location}</Typography>
      }),
      columnHelperSites.accessor('address', {
        header: t.sites.fields.address,
        cell: ({ row }) => <Typography>{locale === 'ar' ? row.original.addressAr : row.original.address}</Typography>
      }),
      columnHelperSites.accessor('usersCount', {
        header: t.departments.fields.usersCount,
        cell: ({ row }) => <Typography>{row.original.usersCount}</Typography>
      }),
      columnHelperSites.accessor('isActive', {
        header: t.status.status,
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 text-xs rounded-full ${row.original.isActive ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}
          >
            {row.original.isActive ? t.status.Active : t.status.inactive}
          </span>
        )
      }),
      columnHelperSites.accessor('id', {
        id: 'actions',
        header: dictionary['shared'].Actions,
        cell: ({ row }) => (
          <div className='flex items-center'>
            {/* View */}
            <PermissionGate permission={PERMISSIONS.SITES.VIEW}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-info',
                  title: t.sites.actions.view,
                  children: <i className='ri-file-info-line text-[22px]' />
                }}
                dialog={SiteViewDialog}
                dialogProps={{
                  siteData: row.original
                }}
              />
            </PermissionGate>
            {/* Edit */}
            <PermissionGate permission={PERMISSIONS.SITES.EDIT}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-primary',
                  title: t.edit,
                  children: <i className='ri-edit-box-line text-[22px]' />
                }}
                dialogProps={{ mode: 'edit', siteData: row.original, refetch: refetchSites }}
                dialog={SiteRegisterDialog}
              />
            </PermissionGate>
            <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                className: 'text-info',
                title: t.view_users,
                children: <i className='ri-group-line text-[22px]' />
              }}
              dialog={EntityUsersDialog}
              dialogProps={{
                entityId: row.original.id,
                entityType: 'site',
                entityName: locale === 'ar' ? row.original.nameAr : row.original.name
              }}
            />
            {/* Delete */}
            <PermissionGate permission={PERMISSIONS.SITES.DELETE}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-error',
                  title: dictionary['shared'].Delete,
                  children: <Trash2 />
                }}
                dialog={GlobalConfirmationDialog}
                dialogProps={{
                  title: t.sites.actions.deleteTitle,
                  description: t.sites.actions.deleteDescription,
                  actionService: () => sitesService.deleteSite(row.original.id!),
                  icon: Trash2,
                  btnColor: 'error',
                  refetch: refetchSites
                }}
              />
            </PermissionGate>
          </div>
        )
      })
    ],
    [locale, dictionary, refetchSites]
  )

  const sorting = useMemo(() => {
    return deptsParams.SortBy ? [{ id: deptsParams.SortBy, desc: deptsParams.SortOrder === 'desc' }] : []
  }, [deptsParams.SortBy, deptsParams.SortOrder])

  const sortingSites = useMemo(() => {
    return sitesParams.SortBy ? [{ id: sitesParams.SortBy, desc: sitesParams.SortOrder === 'desc' }] : []
  }, [sitesParams.SortBy, sitesParams.SortOrder])

  const table = useReactTable({
    data: departments,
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

        if (newSortBy === deptsParams.SortBy && newSortOrder === deptsParams.SortOrder) {
          return
        }

        updateDeptsParams({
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

  const tableSites = useReactTable({
    data: sites,
    columns: columnsSites,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      sorting: sortingSites
    },

    onSortingChange: updater => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (newSorting.length > 0) {
        const newSortBy = newSorting[0].id
        const newSortOrder = newSorting[0].desc ? 'desc' : 'asc'

        if (newSortBy === sitesParams.SortBy && newSortOrder === sitesParams.SortOrder) {
          return
        }

        updateSitesParams({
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

  const [Options, setOptions] = useState<{
    departments: any
    sites: any
  }>({
    departments: [],
    sites: []
  })

  useEffect(() => {
    const fetchAllOptions = async () => {
      try {
        const [depsRes, sitesRes] = await Promise.all([getDepartments(), getSites()])

        setOptions({
          departments: depsRes || [],
          sites: sitesRes || []
        })
      } catch (error) {
        console.error('Error fetching form options:', error)
      }
    }

    fetchAllOptions()
  }, [])

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: t.departments.Search_Departments,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'parentDepartmentId',
      label: t.departments.departments,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        ...Options.departments.map((item: any) => ({
          label: locale === 'ar' ? item.nameAr : item.name,
          value: item.id
        }))
      ],
      size: { xs: 12, md: 4 }
    },
    {
      name: 'isActive',
      label: t.status.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'true', label: t.status.Active },
        { value: 'false', label: t.status.inactive }
      ],
      size: { xs: 12, md: 4 }
    }
  ]

  const filterFieldsSites: FilterField[] = [
    {
      name: 'SearchTerm',
      label: t.sites.Search_Departments,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'parentDepartmentId',
      label: t.sites.sites,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        ...Options.sites.map((item: any) => ({
          label: locale === 'ar' ? item.nameAr : item.name,
          value: item.id
        }))
      ],
      size: { xs: 12, md: 4 }
    },
    {
      name: 'isActive',
      label: t.status.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'true', label: t.status.Active },
        { value: 'false', label: t.status.inactive }
      ],
      size: { xs: 12, md: 4 }
    }
  ]

  const [tabValue, setTabValue] = useState<TabType>('departments')

  const handleTabChange = async (event: any, newValue: TabType) => {
    setTabValue(newValue)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  type TabType = 'departments' | 'sites'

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
                <Building2 className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.title}</h1>
              </div>
            </div>
          </div>
          <TabContext value={tabValue}>
            <Box className='border-be px-6'>
              <TabList
                onChange={handleTabChange}
                variant='scrollable'
                scrollButtons={false}
                sx={{
                  minHeight: 40,
                  p: '8px 4px',
                  '& .MuiTabs-flexContainer': {
                    justifyContent: 'center',
                    display: 'flex',
                    gap: '8px'
                  },
                  '& .MuiTabs-scroller': {
                    flex: 'unset',
                    margin: '0 auto'
                  },
                  '& .MuiTabs-indicator': {
                    display: 'none'
                  },
                  '& .MuiTabs-list': {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.06)',
                    borderRadius: '50px',
                    padding: '8px'
                  },
                  '& .MuiTab-root': {
                    px: 4,
                    py: 1,
                    minHeight: 40,
                    textTransform: 'none',
                    borderRadius: '50px',
                    zIndex: 1,
                    transition: 'all 0.2s ease-in-out',
                    color: 'text.secondary',
                    '&.Mui-selected': {
                      color: '#fff',
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel))',
                      boxShadow: '0 4px 12px rgb(var(--mui-palette-primary-mainChannel) / 0.3)'
                    },
                    '&:hover': {
                      color: '#fff',
                      backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel))',
                      borderBlockEnd: 'unset'
                    }
                  }
                }}
                aria-label='employee user tabs'
              >
                <Tab value='departments' label={t.departments.departments} />
                <Tab value='sites' label={t.sites.sites} />
              </TabList>
            </Box>
            <TabPanel value={'departments'} className='p-6'>
              <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
                <Card sx={{ boxShadow: 0, width: '100%' }}>
                  <CardHeader
                    title={t.departments.departments_List}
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
                          <PermissionGate permission={PERMISSIONS.DEPARTMENTS.CREATE}>
                            <OpenDialogOnElementClick
                              element={Button}
                              elementProps={{
                                ...buttonProps(t.departments.register_department, 'primary', 'contained'),
                                className: 'h-full min-w-[140px]'
                              }}
                              dialog={DepartmentRegisterDialog}
                              dialogProps={{ refetch: refetchDepts }}
                            />
                          </PermissionGate>
                           <PermissionGate permission={PERMISSIONS.DEPARTMENTS.VIEW}>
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
                                 dataFn: () => departmentsService.getPagedDepartments({ PageSize: 1000 }),
                                 columns: useMemo(() => {
                                   return columns.filter(col => col.id !== 'actions')
                                 }, [columns]),
                                 title: locale == 'ar' ? 'تقرير الإدارات' : 'Departments Report',
                                 isRtl: locale == 'ar' ? true : false
                               }}
                             />
                           </PermissionGate>
                        </div>
                      </div>
                    }
                  />
                  <SearchFilterBar params={deptsParams} onChange={updateDeptsParams} fields={filterFields} />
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
                          {isDeptsLoading ? (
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
                          ) : departments.length === 0 ? (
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
                      count={deptsMeta.totalCount}
                      page={deptsMeta.page - 1}
                      rowsPerPage={deptsMeta.pageSize}
                      onPageChange={(_, page) => updateDeptsParams({ Page: page + 1 })}
                      onRowsPerPageChange={e => updateDeptsParams({ PageSize: Number(e.target.value), Page: 1 })}
                      labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
                      labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                    />
                  </Box>
                </Card>
              </div>
            </TabPanel>
            <TabPanel value={'sites'} className='p-6'>
              <div className='grid grid-cols-1 gap-5 p-6 pt-0 mt-[40px] m-auto flex-1 w-full '>
                <Card sx={{ boxShadow: 0, width: '100%' }}>
                  <CardHeader
                    title={t.sites.sites_List}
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
                          <PermissionGate permission={PERMISSIONS.SITES.CREATE}>
                            <OpenDialogOnElementClick
                              element={Button}
                              elementProps={{
                                ...buttonProps(t.sites.register_site, 'primary', 'contained'),
                                className: 'h-full min-w-[140px]'
                              }}
                              dialog={SiteRegisterDialog}
                              dialogProps={{ refetch: refetchSites }}
                            />
                          </PermissionGate>
                           <PermissionGate permission={PERMISSIONS.SITES.VIEW}>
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
                                 dataFn: () => sitesService.getPagedSites({ PageSize: 1000 }),
                                 columns: useMemo(() => {
                                   return columnsSites.filter(col => col.id !== 'actions')
                                 }, [columnsSites]),
                                 title: locale == 'ar' ? 'تقرير المواقع' : 'Sites Report',
                                 isRtl: locale == 'ar' ? true : false
                               }}
                             />
                           </PermissionGate>
                        </div>
                      </div>
                    }
                  />
                  <SearchFilterBar params={sitesParams} onChange={updateSitesParams} fields={filterFieldsSites} />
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
                          {tableSites.getHeaderGroups().map(headerGroup => (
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
                          {isSitesLoading ? (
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
                          ) : sites.length === 0 ? (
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
                            tableSites.getRowModel().rows.map(row => (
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
                      count={sitesMeta.totalCount}
                      page={sitesMeta.page - 1}
                      rowsPerPage={sitesMeta.pageSize}
                      onPageChange={(_, page) => updateSitesParams({ Page: page + 1 })}
                      onRowsPerPageChange={e => updateSitesParams({ PageSize: Number(e.target.value), Page: 1 })}
                      labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
                      labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                    />
                  </Box>
                </Card>
              </div>
            </TabPanel>
          </TabContext>
        </div>
      </div>
    </div>
  )
}

export default DepartmentsSitesTableList
