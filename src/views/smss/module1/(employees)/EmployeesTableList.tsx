'use client'

import { useMemo, useState, useRef, useEffect } from 'react'

// TanStack Table Imports
import { useParams } from 'next/navigation'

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

import tableStyles from '@core/styles/table.module.css'

// Custom Project Components & Contexts
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import EmployeeRegisterDialog from './EmployeeRegisterDialog'
import EmployeeMedicalHistoryDialog from './EmployeeMedicalHistoryDialog'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import { useSettings } from '@/@core/hooks/useSettings'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'
import EmployeeExtraDialog from './EmployeeExtraDialog'
import EmployeeViewDialog from './EmployeeViewDialog'
import EmployeeUserSettingsDialog from './EmployeeUserSettingsDialog'
import UserRelatedDataDialog from './UserRelatedDataDialog'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import { buttonProps } from '../(contracts)/ContractsTableList'
import ExporTableModal from '@/components/ssmsComponents/ExportTableModal'
import ExportButton from '@/components/shared/ExportButton'
import { employeeExportColumns } from '@/utils/exportColumns'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'

// --- Types Definition ---

export type Department =
  | 'production'
  | 'warehouse'
  | 'maintenance'
  | 'transport'
  | 'hr'
  | 'engineering'
  | 'hse'
  | 'training'
  | 'cleaning'
  | 'security'
  | 'labs'
  | 'finance'
  | 'marketing'
  | 'sales'
  | 'other'
export type JobTitle =
  | 'General Manager'
  | 'Manager'
  | 'Supervisor'
  | 'Inspector'
  | 'Engineer'
  | 'Employee'
  | 'Worker'
  | 'HSE_Specialist'
  | 'Other'
export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'O+' | 'O-' | 'AB+' | 'AB-'

export interface EmployeeDataType {
  id: number
  employeeName: string
  employeeId: string
  department: Department
  jobTitle: JobTitle
  hiringDate: string
  nationalId: string
  gender: 'male' | 'female'
  bloodType: BloodType
  healthStatus: 'healthy' | 'ill' | 'chronic'
  drugTest: 'positive' | 'negative'
  performanceRating: number
  avatar?: string
  accidentsCount: number
  records: {
    violationsCount: number

    trainingRecordsCount: number
  }
}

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

const EmployeeTableList = () => {
  const dictionary = useDictionary()
  const t = dictionary.module_1.employees
  const tableRef = useRef<HTMLDivElement>(null)
  const { settings } = useSettings()
  const params = useParams()
  const { lang: locale } = params

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useGlobalSearch<Employee, any>(employeesService.getPagedEmployees, {
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const [globalFilter, setGlobalFilter] = useState('')

  const columnHelper = createColumnHelper<Employee>()

  const columns = useMemo<ColumnDef<Employee, any>[]>(
    () => [
      /* ================= EMPLOYEE ================= */

      columnHelper.accessor('employeeNumber', {
        header: t.table.employeeNumber,
        cell: ({ row }) => <Typography variant='body2'>{row.original?.employeeNumber ?? '--'}</Typography>
      }),

      columnHelper.accessor('fullName', {
        header: t.table.fullName,
        cell: ({ row }) => (
          <div className='flex items-center gap-3'>
            <Avatar src={row.original.profilePictureUrl} alt={row.original.fullName} sx={{ width: 35, height: 35 }} />

            <div className='flex flex-col'>
              <Typography className='font-medium text-primary leading-none' variant='body2'>
                {row.original.fullName}
              </Typography>

              <Typography variant='caption' className='text-gray-500 mt-1'>
                {row.original.employeeId}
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

      /* ================= PERFORMANCE ================= */

      columnHelper.accessor('employmentStatus', {
        header: t.table.performance,
        cell: ({ row }) => (
          <div className='flex flex-col items-start'>
            <Chip
              label={row.original.employmentStatus ? t.table.active : t.table.Inactive}
              color={row.original.employmentStatus ? 'success' : 'secondary'}
              size='small'
            />
          </div>
        )
      }),

      /* ================= RECORDS (MOCKED) ================= */

      columnHelper.accessor('certificationsCount', {
        header: t.table.records,
        cell: ({ row }) => (
          <div className='flex flex-wrap gap-1'>
            <OpenDialogOnElementClick
              element={Chip}
              elementProps={{
                clickable: true,
                size: 'small',
                variant: 'outlined',
                color: 'info',
                label: `${row.original.certificationsCount || 0} ${t.certifications}`
              }}
              dialog={UserRelatedDataDialog}
              dialogProps={{
                type: 'certifications',
                userId: row.original.id,
                title: t.certifications,
                userInfo: row.original
              }}
            />

            <OpenDialogOnElementClick
              element={Chip}
              elementProps={{
                clickable: true,
                size: 'small',
                variant: 'outlined',
                color: 'success',
                label: `${row.original.trainingsCount || 0} ${t.trainigs}`
              }}
              dialog={UserRelatedDataDialog}
              dialogProps={{
                type: 'trainings',
                userId: row.original.id,
                title: t.trainigs,
                userInfo: row.original
              }}
            />
            <OpenDialogOnElementClick
              element={Chip}
              elementProps={{
                clickable: true,
                size: 'small',
                variant: 'outlined',
                color: 'error',
                label: `${row.original.violationsCount || 0} ${t.violations}`
              }}
              dialog={UserRelatedDataDialog}
              dialogProps={{
                type: 'violations',
                userId: row.original.id,
                title: t.violations,
                userInfo: row.original
              }}
            />
          </div>
        )
      }),

      /* ================= ACTIONS ================= */

      columnHelper.accessor('employeeId', {
        id: 'actions',
        header: t.table.actions,
        cell: ({ row }) => (
          <div className='flex items-center gap-1'>
            {/* VIEW */}
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.VIEW}>
              <Tooltip title={t.actions.view}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-info',
                      children: <i className='ri-file-info-line' />
                    }}
                    dialogProps={{ employeeData: row.original }}
                    dialog={EmployeeViewDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            {/* EDIT */}
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Tooltip title={t.actions.edit}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-primary',
                      children: <i className='ri-edit-box-line' />
                    }}
                    dialogProps={{ mode: 'edit', employeeData: row.original, refetch: refetch }}
                    dialog={EmployeeRegisterDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            {/* USER */}
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Tooltip title={t.userSettings.userSettings}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-primary',
                      children: <i className='ri-user-add-line' />
                    }}
                    dialogProps={{ mode: 'edit', employeeData: row.original, refetch: refetch }}
                    dialog={EmployeeUserSettingsDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Tooltip title={t.performance.certification}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-info',
                      children: <i className='ri-award-line' />
                    }}
                    dialogProps={{
                      type: 'certification',
                      employeeData: row.original,
                      refetch
                    }}
                    dialog={EmployeeExtraDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Tooltip title={t.performance.training}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-success',
                      children: <i className='ri-graduation-cap-line' />
                    }}
                    dialogProps={{
                      type: 'training',
                      employeeData: row.original,
                      refetch
                    }}
                    dialog={EmployeeExtraDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Tooltip title={t.performance.violation}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      size: 'small',
                      className: 'text-error',
                      children: <i className='ri-error-warning-line' />
                    }}
                    dialogProps={{
                      type: 'violation',
                      employeeData: row.original,
                      refetch
                    }}
                    dialog={EmployeeExtraDialog}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            {/* MEDICAL */}
            {/* <OpenDialogOnElementClick
              element={IconButton}
              elementProps={{
                size: 'small',
                className: 'text-info',
                children: <i className='ri-health-book-line' />
              }}
              dialogProps={{ data: row.original }}
              dialog={EmployeeMedicalHistoryDialog}
            /> */}

            {/* DELETE */}
            <PermissionGate permission={PERMISSIONS.EMPLOYEES.DELETE}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  size: 'small',
                  className: 'text-error',
                  children: <i className='ri-delete-bin-line' />
                }}
                dialog={GlobalConfirmationDialog}
                dialogProps={{
                  title: t.delete.title,
                  description: t.delete.description,
                  refetch: refetch,
                  type: 'delete',
                  actionService: () => employeesService.deleteEmployee(row.original?.id) //console.log('Delete:', row.original.employeeId)
                }}
              />
            </PermissionGate>
          </div>
        )
      })
    ],
    [t]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { globalFilter },

    getRowId: row => row.id ?? '',

    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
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

        console.log(sitesRes)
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
      label: t.searchparams.searchUsers,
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
      name: 'isSafetyEmployee',
      label: t.safetyEmployee,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'true', label: t.safetyEmployee },
        { value: 'false', label: t.nonSafetyEmployee }
      ],
      size: { xs: 12, md: 4 }
    },
    {
      name: 'employmentStatus',
      label: t.table.employeeStatus,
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
                  {dictionary['module_1'].employees.title}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full'>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={dictionary['module_1'].employees.list_title}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2'>
                    <div className='flex items-center max-sm:flex-col gap-4 is-auto'>
                      {/* زر إضافة موظف جديد */}
                      <PermissionGate permission={PERMISSIONS.EMPLOYEES.CREATE}>
                        <OpenDialogOnElementClick
                          element={Button}
                          elementProps={{
                            children: dictionary['module_1'].employees.actions.register,
                            color: 'primary',
                            variant: 'contained',
                            startIcon: <i className='ri-user-add-line' />,
                            className: 'h-full min-w-[140px]'
                          }}
                          dialog={EmployeeRegisterDialog}
                          dialogProps={{ refetch: refetch }}
                        />
                      </PermissionGate>

                      <ExportButton
                        fetcher={async () => {
                          const result = await employeesService.getPagedEmployees({ PageSize: 10000 })
                          return result.items || []
                        }}
                        columns={employeeExportColumns}
                        filename='employees'
                        sheetName='Employees'
                        rtl={locale === 'ar'}
                        permission={PERMISSIONS.EXPORT.ANY}
                      />
                      {/* زر التصدير / الطباعة */}
                      <PermissionGate permission={PERMISSIONS.EMPLOYEES.VIEW}>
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
                            dataFn: () => employeesService.getPagedEmployees({ PageSize: 1000 }),
                            columns: useMemo(() => {
                              return columns.filter(col => col.id !== 'actions')
                            }, [columns]),
                            title: locale == 'ar' ? 'تقرير الموظفين' : 'Employees Report',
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
                              transition: 'background 0.15s'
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

export default EmployeeTableList
