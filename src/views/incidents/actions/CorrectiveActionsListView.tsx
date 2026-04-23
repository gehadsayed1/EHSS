'use client'

import { useState, useEffect, useCallback } from 'react'

import {
  Typography,
  Box,
  Chip,
  CircularProgress,
  TablePagination,
  IconButton,
  Card,
  CardContent,
  Tooltip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'

import { useSession } from 'next-auth/react'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { getUserCorrectiveActions } from '@/services/incident/correctiveActions'
import type { CorrectiveAction } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'

const PRIORITIES = [
  { id: 0, nameEn: 'High', nameAr: 'عالية', color: '#f44336' },
  { id: 1, nameEn: 'Medium', nameAr: 'متوسطة', color: '#ff9800' },
  { id: 2, nameEn: 'Low', nameAr: 'منخفضة', color: '#4caf50' },
  { id: 3, nameEn: 'Critical', nameAr: 'حرجة', color: '#9c27b0' }
]

const CAPA_STATUSES = [
  { id: 0, nameEn: 'New', nameAr: 'جديد' },
  { id: 1, nameEn: 'Assigned', nameAr: 'مسند' },
  { id: 2, nameEn: 'In Progress', nameAr: 'قيد التنفيذ' },
  { id: 3, nameEn: 'Waiting Approval', nameAr: 'انتظار الموافقة' },
  { id: 4, nameEn: 'Approved', nameAr: 'تمت الموافقة' },
  { id: 5, nameEn: 'Rejected', nameAr: 'مرفوض' },
  { id: 6, nameEn: 'Closed', nameAr: 'مغلق' }
]

const getPriorityColor = (priority: string | number) =>
  PRIORITIES.find(p => p.id === Number(priority))?.color || 'default'

const getPriorityLocalName = (priorityId: string | number, locale: string) => {
  const p = PRIORITIES.find(p => p.id === Number(priorityId))

  return p ? (locale === 'ar' ? p.nameAr : p.nameEn) : String(priorityId)
}

const getStatusColor = (status: number) => {
  const map: Record<number, string> = {
    0: 'success', // New
    1: 'success', // Assigned / New
    2: 'info', // In Progress
    3: 'primary', // Completed / Waiting Approval
    4: 'success', // Approved / Done
    5: 'error', // Rejected / Closed
    6: 'default'
  }

  return (map[status] || 'default') as any
}

const headerStyle: React.CSSProperties = {
  padding: '16px',
  textAlign: 'start',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: 'var(--mui-palette-text-secondary)',
  textTransform: 'uppercase',
  borderBottom: '1px solid var(--mui-palette-divider)'
}

const cellStyle: React.CSSProperties = {
  padding: '16px',
  fontSize: '0.875rem',
  color: 'var(--mui-palette-text-primary)'
}

const CorrectiveActionsListView = ({ locale }: { locale: string }) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const { data: session } = useSession()
  const { hasPermission } = useAppPermission()

  const [items, setItems] = useState<CorrectiveAction[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchValue, setSearchValue] = useState('') // For the input value
  const [statusFilter, setStatusFilter] = useState<number | 'all'>('all')

  const fetchActions = useCallback(async () => {
    if (!session?.user?.id && !session?.user?.departmentId) return

    setLoading(true)

    try {
      const response = await getUserCorrectiveActions({
        userId: session.user.id || undefined,
        departmentId: (session.user as any).departmentId || undefined,
        page: page + 1,
        pageSize,
        sortOrder: 'asc',
        searchTerm: searchTerm || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter
      })

      setItems(response.items)
      setTotalCount(response.totalCount)
    } catch (error) {
      console.error('Failed to fetch user corrective actions:', error)
      toast.error(shared.Error || 'Failed to load corrective actions')
    } finally {
      setLoading(false)
    }
  }, [session?.user?.id, session?.user?.departmentId, page, pageSize, searchTerm, statusFilter, shared.Error])

  useEffect(() => {
    fetchActions()
  }, [fetchActions])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchValue)
      setPage(0)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchValue])

  if (loading && items.length === 0 && !searchTerm) {
    return (
      <Box sx={{ py: 15, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <CircularProgress size={30} />
        <Typography color='text.secondary' variant='h6'>
          {shared.Loading || 'Loading...'}
        </Typography>
      </Box>
    )
  }

  return (
    <Card>
      <CardContent>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 4,
            mb: 6
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '8px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main'
              }}
            >
              <i className='ri-checkbox-circle-line' style={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant='h6' fontWeight={700}>
                {shared.CorrectiveActions || 'Corrective Actions (CAPA)'}
              </Typography>
              <Typography variant='body2' color='text.disabled'>
                {shared.TotalCases || 'Total cases'}: {totalCount}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 200 } }}>
            <FormControl fullWidth size='small'>
              <InputLabel>{shared.Status || 'Status'}</InputLabel>
              <Select
                value={statusFilter}
                label={shared.Status || 'Status'}
                onChange={e => {
                  setStatusFilter(e.target.value as any)
                  setPage(0)
                }}
              >
                <MenuItem value='all'>{shared.All || 'All'}</MenuItem>
                {CAPA_STATUSES.map(status => (
                  <MenuItem key={status.id} value={status.id}>
                    {locale === 'ar' ? status.nameAr : status.nameEn}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ width: { xs: '100%', sm: 300 } }}>
            <TextField
              fullWidth
              size='small'
              placeholder={shared.Search || 'Search...'}
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ display: 'flex', alignItems: 'center', transform: 'translateY(-6px)' }} />
                  </InputAdornment>
                )
              }}
            />
          </Box>
        </Box>

        {/* Table */}
        {items.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}>
            <i className='ri-information-line' style={{ fontSize: 36, color: 'var(--mui-palette-text-disabled)' }} />
            <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
              {searchTerm
                ? (shared.NoResultsFound || 'No results found for your search.')
                : (shared.NoCorrectiveActions || 'No corrective actions assigned to you.')}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--mui-palette-action-hover)' }}>
                  <th style={headerStyle}>{shared.ActionNumber || 'Action Number'}</th>
                  <th style={headerStyle}>{shared.Title || 'Description'}</th>
                  <th style={headerStyle}>{shared.ActionType || 'Type'}</th>
                  <th style={headerStyle}>{shared.AssignedTo || 'Assigned To'}</th>
                  <th style={headerStyle}>{shared.DueDate || 'Due Date'}</th>
                  <th style={headerStyle}>
                    {shared.Priority === 'PRIORITY'
                      ? locale === 'ar'
                        ? 'الأولوية'
                        : 'Priority'
                      : shared.Priority || 'Priority'}
                  </th>
                  <th style={headerStyle}>{shared.Status || 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((action: CorrectiveAction) => (
                  <tr key={action.id} style={{ borderBottom: '1px solid var(--mui-palette-divider)' }}>
                    <td style={cellStyle}>
                      <Typography variant='body2' fontWeight={700} color='primary.main'>
                        {action.actionNumber}
                      </Typography>
                    </td>
                    <td style={cellStyle}>
                      <Typography variant='body2' sx={{ maxWidth: 280 }}>
                        {locale === 'ar' ? action.descriptionAr : action.description}
                      </Typography>
                    </td>
                    <td style={cellStyle}>
                      <Typography variant='body2' color='text.secondary'>
                        {action.actionTypeName}
                      </Typography>
                    </td>
                    <td style={cellStyle}>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography variant='body2' fontWeight={600}>
                          {action.assignmentType === 'User' ? action.assignedToUserName : action.assignedToDepartmentName}
                        </Typography>
                        <Typography variant='caption' color='text.disabled'>
                          {action.assignmentType}
                        </Typography>
                      </Box>
                    </td>
                    <td style={cellStyle}>
                      <Typography variant='body2'>
                        {new Date(action.dueDate).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                      </Typography>
                    </td>
                    <td style={cellStyle}>
                      <Chip
                        label={getPriorityLocalName(action.priority, locale as string)}
                        size='small'
                        variant='tonal'
                        sx={{
                          fontWeight: 600,
                          bgcolor: `${getPriorityColor(action.priority)}22`,
                          color: getPriorityColor(action.priority),
                          border: `1px solid ${getPriorityColor(action.priority)}44`
                        }}
                      />
                    </td>
                    <td style={cellStyle}>
                      <Chip
                        label={action.statusName}
                        size='small'
                        color={getStatusColor(action.status)}
                        sx={{ fontWeight: 600 }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePagination
              component='div'
              count={totalCount}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={pageSize}
              onRowsPerPageChange={e => {
                setPageSize(parseInt(e.target.value, 10))
                setPage(0)
              }}
              labelRowsPerPage={locale === 'ar' ? 'الصفوف في الصفحة:' : 'Rows per page:'}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default CorrectiveActionsListView
