'use client'

import { Box, Typography, CircularProgress } from '@mui/material'
import { flexRender, type Table } from '@tanstack/react-table'

interface SharedTableProps<T> {
  table: Table<T>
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
    <Box
      sx={{
        borderRadius: 0.5,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      <Box sx={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    style={{
                      padding: '14px 16px',
                      textAlign: 'start',
                      fontSize: '1rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: 'var(--mui-palette-text-secondary)',
                      borderBottom: '2px solid var(--mui-palette-divider)',
                      background: 'var(--mui-palette-customColors-tableHeaderBg, var(--mui-palette-action-hover))',
                      whiteSpace: 'nowrap',
                      cursor: header.column.getCanSort() ? 'pointer' : 'default',
                      userSelect: 'none'
                    }}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {header.isPlaceholder ? null : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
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
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columnsCount} style={{ padding: '48px 16px', textAlign: 'center' }}>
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
                      {loadingMessage}
                    </Typography>
                  </Box>
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columnsCount} style={{ padding: '56px 16px', textAlign: 'center' }}>
                  <Typography variant='body1' color='text.secondary' fontWeight={500}>
                    {emptyMessage}
                  </Typography>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: '1px solid var(--mui-palette-divider)',
                    transition: 'background 0.15s',
                    cursor: onRowClick ? 'pointer' : 'default'
                  }}
                  onMouseEnter={e => {
                    if (onRowClick) e.currentTarget.style.background = 'var(--mui-palette-action-hover)'
                  }}
                  onMouseLeave={e => {
                    if (onRowClick) e.currentTarget.style.background = 'transparent'
                  }}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map(cell => (
                    <td
                      key={cell.id}
                      style={{ padding: '13px 16px', verticalAlign: 'middle' }}
                      onClick={e => {
                        if ((e.target as HTMLElement).closest('button')) e.stopPropagation()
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
      </Box>
    </Box>
  )
}

export default SharedTable
