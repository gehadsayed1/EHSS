'use client'

import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Card, Skeleton } from '@mui/material'
import { flexRender, type Table as TanstackTable } from '@tanstack/react-table'

interface SharedTableProps<T> {
  table: TanstackTable<T>
  loading?: boolean
  columnsCount: number
  onRowClick?: (row: T) => void
  emptyMessage?: string
  loadingMessage?: string
}

const SharedTable = <T,>({
  table,
  loading,
  columnsCount,
  onRowClick,
  emptyMessage = 'No data available',
  loadingMessage = 'Loading...'
}: SharedTableProps<T>) => {
  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 1000 }}>
          <TableHead>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                {headerGroup.headers.map((header) => {
                  const isStickyLeft = (header.column.columnDef.meta as any)?.sticky === 'left'
                  const isStickyRight = (header.column.columnDef.meta as any)?.sticky === 'right'

                  return (
                    <TableCell
                      key={header.id}
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.72rem',
                        textTransform: 'uppercase',
                        letterSpacing: 0.7,
                        color: 'text.secondary',
                        py: 1.5,
                        px: 2,
                        whiteSpace: 'nowrap',
                        ...(isStickyLeft && {
                          position: 'sticky',
                          left: 0,
                          zIndex: 1,
                          bgcolor: 'customColors.tableHeaderBg',
                          borderRight: '1px solid',
                          borderColor: 'divider'
                        }),
                        ...(isStickyRight && {
                          position: 'sticky',
                          right: 0,
                          zIndex: 1,
                          bgcolor: 'customColors.tableHeaderBg',
                          borderLeft: '1px solid',
                          borderColor: 'divider'
                        })
                      }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.isPlaceholder ? null : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: header.column.getCanSort() ? 'pointer' : 'default', userSelect: 'none' }}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getCanSort() && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', opacity: 0.5, lineHeight: 0 }}>
                              {{
                                asc: <i className='ri-arrow-up-s-line' style={{ fontSize: 14, opacity: 1 }} />,
                                desc: <i className='ri-arrow-down-s-line' style={{ fontSize: 14, opacity: 1 }} />
                              }[header.column.getIsSorted() as 'asc' | 'desc'] ?? (
                                <i className='ri-expand-up-down-line' style={{ fontSize: 13 }} />
                              )}
                            </Box>
                          )}
                        </Box>
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {loading ? (
              [...Array(10)].map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {[...Array(columnsCount)].map((_, colIndex) => (
                    <TableCell key={`col-${colIndex}`}>
                      <Skeleton variant='text' animation='wave' height={24} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnsCount} align='center' sx={{ py: 4 }}>
                  <Typography color='text.secondary'>{emptyMessage}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  hover
                  sx={{
                    cursor: onRowClick ? 'pointer' : 'default',
                    '&:last-child td': { border: 0 }
                  }}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => {
                    const isStickyLeft = (cell.column.columnDef.meta as any)?.sticky === 'left'
                    const isStickyRight = (cell.column.columnDef.meta as any)?.sticky === 'right'

                    return (
                      <TableCell
                        key={cell.id}
                        sx={{
                          py: 2,
                          px: 2,
                          ...(isStickyLeft && {
                            position: 'sticky',
                            left: 0,
                            zIndex: 1,
                            bgcolor: 'background.paper',
                            borderRight: '1px solid',
                            borderColor: 'divider'
                          }),
                          ...(isStickyRight && {
                            position: 'sticky',
                            right: 0,
                            zIndex: 1,
                            bgcolor: 'background.paper',
                            borderLeft: '1px solid',
                            borderColor: 'divider'
                          })
                        }}
                        onClick={e => {
                          if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) e.stopPropagation()
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}

export default SharedTable
