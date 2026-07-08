'use client'

import { useMemo, useState, useRef, useEffect } from 'react'

// TanStack Table Imports
import { useParams, useRouter } from 'next/navigation'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import { rankItem, type RankingInfo } from '@tanstack/match-sorter-utils'

// MUI Components
import {
  Card,
  CardHeader,
  Typography,
  Button,
  IconButton,
  Rating,
  Chip,
  Avatar,
  TextField,
  type TextFieldProps,
  TablePagination,
  Box,
  Tooltip
} from '@mui/material'

// Icons & Utilities
import classNames from 'classnames'
import { Trash2, UserPlus, FileText, Download } from 'lucide-react'

import { useSelector } from 'react-redux'

import tableStyles from '@core/styles/table.module.css'

// Custom Project Components & Contexts
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'

import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import { useSettings } from '@/@core/hooks/useSettings'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'

import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import { userPermissionService, usersService } from '@/services/(companyDataModule)/usrePermissionsService'
import type { User } from '@/types/smss/companyDataModule/userPermissionsTypes'
import UpdateUserPermissionDialog from './UpdateUserPermissionDialog'
import { getRoles } from '@/services/rolesService'
import { UpdateUser } from './UpdateUser'
import AddUserDialog from './AddUserDialog'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'
import { useAppPermission } from '@/hooks/usePermissions'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { userExportColumns } from '@/utils/exportColumns'

// --- Table Configurations ---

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

// --- Helper Components ---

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

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
  }, [value, onChange, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// --- Main Component ---
const columnHelper = createColumnHelper<User>()

const UsersTableList = () => {
  const dictionary = useDictionary()
  const t = dictionary.module_1.employees
  const tUserPerm = dictionary.module_1.usersPermissions
  const tableRef = useRef<HTMLDivElement>(null)
  const { settings } = useSettings()
  const params = useParams()
  const { lang: locale } = params
  const router = useRouter()

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useGlobalSearch<User, any>(usersService.getPagedUsers, {
    Page: 1,
    PageSize: 10,
    SortBy: 'createdAt',
    SortOrder: 'asc'
  })

  const [allPermissions, setAllPermissions] = useState<string[]>([])
  const { hasPermission, permissions: userPermissionsArray } = useAppPermission()

  const currentUser = useSelector(selectCurrentUser)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  let isAdmin = currentUser?.roles?.includes('Admin')

  const [Options, setOptions] = useState<{
    departments: any
    sites: any
    roles: any
    employeesIds: any
  }>({
    departments: [],
    sites: [],
    roles: [],
    employeesIds: []
  })

  useEffect(() => {
    const fetchAllPerms = async () => {
      try {
        const data = await userPermissionService.getAllPermissions({})

        setAllPermissions(data)
      } catch (error) {
        console.error('Error fetching all permissions', error)
      }
    }

    fetchAllPerms()
  }, [])

  const [globalFilter, setGlobalFilter] = useState('')

  const columns = useMemo<ColumnDef<User, any>[]>(
    () => [
      /* ================= USER ================= */

      columnHelper.accessor('fullName', {
        header: t.table.fullName,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            {/* <Avatar src={row.original.fullName} alt={row.original.fullName} sx={{ width: 35, height: 35 }}>
              {(locale == 'ar' ? row.original.fullNameAr?.charAt(0) : row.original.fullName?.charAt(0)) || 'U'}
            </Avatar> */}

            <div className='flex flex-col'>
              <Typography className='font-medium text-primary leading-none' variant='body2'>
                {locale == 'ar' ? row.original.fullNameAr : row.original.fullName}
              </Typography>
            </div>
          </div>
        )
      }),

      /* ================= DEPARTMENT ================= */

      columnHelper.accessor('departmentId', {
        header: t.table.department,
        cell: ({ row }) => (
          <Typography variant='body2'>
            {locale == 'ar' ? row.original?.departmentNameAr : row.original?.departmentName}
          </Typography>
        )
      }),

      /* ================= SITE ================= */

      columnHelper.accessor('siteId', {
        header: tUserPerm.site,
        cell: ({ row }) => (
          <Typography variant='body2'>{locale == 'ar' ? row.original?.siteNameAr : row.original?.siteName}</Typography>
        )
      }),

      /* ================= JOB ================= */

      columnHelper.accessor('jobTitle', {
        header: t.table.jobTitle,
        cell: ({ row }) => (
          <div className='flex flex-col'>
            <Typography variant='body2'>{row.original.jobTitle}</Typography>

            <Typography variant='caption' className='text-gray-400'>
              {row.original.jobTitleAr}
            </Typography>
          </div>
        )
      }),

      /* ================= PERFORMANCE ================= */

      columnHelper.accessor('isActive', {
        header: tUserPerm.status,
        cell: ({ row }) => (
          <div className='flex flex-col items-start'>
            <Chip
              label={row.original.isActive ? t.table.active : t.table.Inactive}
              color={row.original.isActive ? 'success' : 'secondary'}
              size='small'
            />
          </div>
        )
      }),

      /* ================= ACTIONS ================= */

      {
        id: 'actions',
        header: t.table.actions,
        cell: ({ row }) => (
          <div className='flex items-center gap-1'>
            {/* EDIT PERMISSIONS */}
            <PermissionGate permission={PERMISSIONS.USERS.MANAGE_PERMISSIONS}>
              <Tooltip title={isAdmin ? tUserPerm.editPermissions : ''}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-primary',

                      disabled: !isAdmin,
                      children: <i className='ri-shield-user-line' />
                    }}
                    dialogProps={{
                      mode: 'edit',
                      userData: row.original,
                      allPermissions: allPermissions,
                      refetch: refetch
                    }}
                    dialog={UpdateUserPermissionDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>

            {/* EDIT ROLES */}
            <PermissionGate permission={PERMISSIONS.USERS.EDIT}>
              <Tooltip title={isAdmin ? dictionary.userSettings.updateUserTitle : ''}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-primary',

                      disabled: !isAdmin,
                      children: <i className='ri-user-settings-line' />
                    }}
                    dialog={UpdateUser}
                    dialogProps={{
                      userData: row.original,
                      options: Options,
                      refetch: refetch
                    }}
                  />
                </span>
              </Tooltip>
            </PermissionGate>

            {/* ACTIVATE / DEACTIVATE */}
            <Tooltip title={row.original.isActive ? tUserPerm.deactivate : tUserPerm.activate}>
              <span>
                <OpenDialogOnElementClick
                  element={IconButton}
                  elementProps={{
                    size: 'small',
                    className: row.original.isActive ? 'text-error' : 'text-success',
                    children: <i className={row.original.isActive ? 'ri-user-unfollow-line' : 'ri-user-follow-line'} />,
                    disabled: !isAdmin
                  }}
                  dialog={GlobalConfirmationDialog}
                  dialogProps={{
                    type: row.original.isActive ? 'delete' : '',
                    title: row.original.isActive ? tUserPerm.deactivate : tUserPerm.activate,
                    description: row.original.isActive ? tUserPerm.deactivateDesc : tUserPerm.activateDesc,
                    refetch: refetch,
                    actionService: () =>
                      row.original.isActive
                        ? usersService.deactivateUser(row.original?.id)
                        : usersService.activateUser(row.original?.id)
                  }}
                />
              </span>
            </Tooltip>

            {/* DELETE USER */}
            {/* <Tooltip title={tUserPerm.deleteUser || 'حذف المستخدم'}>
              <span>
                <OpenDialogOnElementClick
                  element={IconButton}
                  elementProps={{
                    size: 'small',
                    className: 'text-error',
                    children: <i className='ri-delete-bin-7-line' />
                  }}
                  dialog={GlobalConfirmationDialog}
                  dialogProps={{
                    type: 'delete',
                    title: tUserPerm.deleteUser || 'حذف المستخدم',
                    description: tUserPerm.deleteUserDesc || 'هل أنت متأكد من حذف هذا المستخدم نهائيًا؟',
                    refetch: refetch,
                    actionService: () => usersService.deleteUser(row.original?.id)
                  }}
                />
              </span>
            </Tooltip> */}
          </div>
        )
      }
    ],
    [t, allPermissions, locale, Options, isAdmin]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      globalFilter,
      pagination: {
        pageIndex: meta.page - 1,
        pageSize: meta.pageSize
      }
    },

    getRowId: row => row.id ?? '',

    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()

    //getPaginationRowModel: getPaginationRowModel()
  })

  useEffect(() => {
    const fetchAllOptions = async () => {
      try {
        const [depsRes, sitesRes, rolesRes, employeeIdsRes] = await Promise.all([
          getDepartments(),
          getSites(),
          getRoles(),
          employeesService.getPagedEmployees({ PageSize: 1000 })
        ])

        console.log(rolesRes)
        setOptions({
          departments: depsRes || [],
          sites: sitesRes || [],
          roles: rolesRes || [],
          employeesIds: employeeIdsRes?.items || []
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
      label: tUserPerm.searchUsers,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'departmentId',
      label: t.fields.department,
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
      name: 'siteId',
      label: t.fields.SiteID,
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
      name: 'role',
      label: tUserPerm.roles,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        ...Options.roles.map((item: any) => ({
          label: locale === 'ar' ? item.name : item.name,
          value: item.name //item.id
        }))
      ],
      size: { xs: 12, md: 4 }
    },
    {
      name: 'isActive',
      label: tUserPerm.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'active', label: t.table.active },
        { value: 'inactive', label: t.table.Inactive }
      ],
      size: { xs: 12, md: 4 }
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
        <div className='flex flex-col flex-1 gap-6'>
          {/* Header Section */}
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <i className='ri-user-settings-fill w-8 h-8 text-[var(--mui-palette-primary-contrastText)] text-2xl' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_1'].usersPermissions.titlePage}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full'>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].usersPermissions.list_title}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    <div className='flex items-center max-sm:flex-col gap-4 is-auto'>
                      <ExportButton
                        fetcher={async () => {
                          const result = await usersService.getPagedUsers({ PageSize: 10000 })
                          return result.items || []
                        }}
                        columns={userExportColumns}
                        filename='users'
                        sheetName='Users'
                        rtl={locale === 'ar'}
                        permission={PERMISSIONS.EXPORT.ANY}
                      />
                      {isMounted && isAdmin && (
                        <PermissionGate permission={PERMISSIONS.USERS.CREATE}>
                          <OpenDialogOnElementClick
                            element={Button}
                            elementProps={{
                              children: dictionary.shared.addUser || 'Add User',
                              color: 'primary',
                              variant: 'contained',
                              startIcon: <i className='ri-user-add-line' />,
                              className: 'h-full min-w-[140px]'
                            }}
                            dialog={AddUserDialog}
                            dialogProps={{ options: Options, refetch: refetch }}
                          />
                        </PermissionGate>
                      )}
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
                            onClick={() => {
                              router.push(`/pages/user-profile/${row.original.id}`)
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                          >
                            {row.getVisibleCells().map(cell => (
                              <td
                                key={cell.id}
                                onClick={e => {
                                  if (cell.column.id === 'actions') {
                                    e.stopPropagation()
                                  }
                                }}
                              >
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

export default UsersTableList
