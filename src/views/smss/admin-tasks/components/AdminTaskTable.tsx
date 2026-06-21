'use client'

import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'

import AdminTaskTableRow from '@/views/smss/admin-tasks/components/AdminTaskTableRow'
import AdminTaskTableSkeleton from '@/views/smss/admin-tasks/components/AdminTaskTableSkeleton'
import AdminTaskTableEmpty from '@/views/smss/admin-tasks/components/AdminTaskTableEmpty'
import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'
import { useDictionary } from '@/contexts/DictionaryContext'

interface Props {
  items: UnifiedTaskItemDTO[]
  totalCount: number
  page: number
  pageSize: number
  loading: boolean
  onPageChange: (page: number) => void
  onRowsPerPageChange: (pageSize: number) => void
}

const rowsPerPageOptions = [5, 10, 20, 50]

const AdminTaskTable = ({ items, totalCount, page, pageSize, loading, onPageChange, onRowsPerPageChange }: Props) => {
  const { lang } = useParams() as { lang: string }
  const isAr = lang === 'ar'
  const dict = useDictionary()
  const sharedDict = (dict as any)?.shared ?? {}

  const columns = [
    { key: 'icon', label: '', width: 40, sticky: 'left' as const },
    { key: 'source', label: isAr ? 'المصدر' : 'Source', width: 140, sticky: 'left' as const },
    { key: 'title', label: isAr ? 'العنوان' : 'Title', width: 200 },
    { key: 'reference', label: isAr ? 'المرجع' : 'Reference', width: 120 },
    { key: 'status', label: isAr ? 'الحالة' : 'Status', width: 120 },
    { key: 'priority', label: isAr ? 'الأولوية' : 'Priority', width: 90 },
    { key: 'role', label: isAr ? 'الدور' : 'Role', width: 100 },
    { key: 'assignedUser', label: isAr ? 'المسند إليه' : 'Assigned User', width: 150 },
    { key: 'assignedDept', label: isAr ? 'القسم المسند إليه' : 'Assigned Dept', width: 150 },
    { key: 'createdAt', label: isAr ? 'تاريخ الإنشاء' : 'Created At', width: 130 },
    { key: 'dueDate', label: isAr ? 'تاريخ الاستحقاق' : 'Due Date', width: 130 },
    { key: 'location', label: isAr ? 'الموقع' : 'Location', width: 150 },
    { key: 'actions', label: '', width: 48, sticky: 'right' as const }
  ]

  const stickyLeftOffset = (colIndex: number) => {
    let offset = 0

    for (let i = 0; i < colIndex; i++) {
      if (columns[i].sticky === 'left') offset += columns[i].width
    }

    return offset
  }

  if (loading && items.length === 0) {
    return (
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
        <AdminTaskTableSkeleton />
      </Card>
    )
  }

  if (!loading && items.length === 0) {
    return (
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
        <AdminTaskTableEmpty />
      </Card>
    )
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'divider',
            borderRadius: 3,
            transition: 'background-color 0.2s'
          },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 1000 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {columns.map((col, index) => {
                const stickyStyles: Record<string, any> = {}

                if (col.sticky === 'left') {
                  stickyStyles.position = 'sticky'
                  stickyStyles.left = stickyLeftOffset(index)
                  stickyStyles.zIndex = 3
                  stickyStyles.bgcolor = 'customColors.tableHeaderBg'
                }

                if (col.sticky === 'right') {
                  stickyStyles.position = 'sticky'
                  stickyStyles.right = 0
                  stickyStyles.zIndex = 3
                  stickyStyles.bgcolor = 'customColors.tableHeaderBg'
                }

                if (col.sticky) {
                  stickyStyles.borderRight = '1px solid'
                  stickyStyles.borderColor = 'divider'
                }

                return (
                  <TableCell
                    key={col.key}
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: 0.7,
                      color: 'text.secondary',
                      py: 1.5,
                      px: 2,
                      whiteSpace: 'nowrap',
                      width: col.width || 'auto',
                      ...stickyStyles
                    }}
                  >
                    {col.label}
                  </TableCell>
                )
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading && items.length > 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} sx={{ py: 2, textAlign: 'center' }}>
                  <CircularProgress size={18} />
                </TableCell>
              </TableRow>
            )}
            {items.map(row => (
              <AdminTaskTableRow key={row.taskId} row={row} isAr={isAr} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Divider />
      <TablePagination
        component='div'
        count={totalCount}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={e => onRowsPerPageChange(Number(e.target.value))}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage={sharedDict?.Rows_Per_Page ?? 'Rows per page:'}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${sharedDict?.of ?? 'of'} ${count}`
        }
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default AdminTaskTable