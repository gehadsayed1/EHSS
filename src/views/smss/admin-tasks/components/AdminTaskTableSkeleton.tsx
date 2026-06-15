'use client'

import Skeleton from '@mui/material/Skeleton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'

const AdminTaskTableSkeleton = () => {
  const columns = [
    { width: 40, sticky: 'left' as const },
    { width: 140, sticky: 'left' as const },
    { width: 200 },
    { width: 120 },
    { width: 120 },
    { width: 100 },
    { width: 150 },
    { width: 150 },
    { width: 130 },
    { width: 150 },
    { width: 48, sticky: 'right' as const }
  ]

  const stickyLeftOffset = (colIndex: number) => {
    let offset = 0

    for (let i = 0; i < colIndex; i++) {
      if (columns[i].sticky === 'left') offset += columns[i].width
    }

    return offset
  }

  const getStickySx = (colIndex: number, isHeader: boolean) => {
    const col = columns[colIndex]
    const sx: Record<string, any> = {}

    if (col.sticky === 'left') {
      sx.position = 'sticky'
      sx.left = stickyLeftOffset(colIndex)
      sx.zIndex = isHeader ? 3 : 1
      sx.bgcolor = isHeader ? 'customColors.tableHeaderBg' : 'background.paper'
      sx.borderRight = '1px solid'
      sx.borderColor = 'divider'
    }

    if (col.sticky === 'right') {
      sx.position = 'sticky'
      sx.right = 0
      sx.zIndex = isHeader ? 3 : 1
      sx.bgcolor = isHeader ? 'customColors.tableHeaderBg' : 'background.paper'
      sx.borderLeft = '1px solid'
      sx.borderColor = 'divider'
    }

    return sx
  }

  return (
    <Table>
      <TableHead>
        <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
          {columns.map((col, i) => (
            <TableCell
              key={i}
              sx={{
                fontWeight: 700,
                fontSize: '0.72rem',
                textTransform: 'uppercase',
                letterSpacing: 0.7,
                color: 'text.secondary',
                py: 1.5,
                px: 2,
                whiteSpace: 'nowrap',
                width: col.width,
                ...getStickySx(i, true)
              }}
            />
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {Array.from({ length: 5 }).map((_, rowIdx) => (
          <TableRow key={rowIdx} sx={{ '&:last-child td': { border: 0 } }}>
            {columns.map((col, cellIdx) => (
              <TableCell
                key={cellIdx}
                sx={{
                  px: 2,
                  py: 1.5,
                  ...getStickySx(cellIdx, false)
                }}
              >
                <Skeleton
                  variant='text'
                  animation='wave'
                  height={cellIdx === 0 ? 24 : 20}
                  width={cellIdx === 0 ? 28 : cellIdx === 2 ? '85%' : '70%'}
                  sx={{ borderRadius: '4px' }}
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default AdminTaskTableSkeleton
