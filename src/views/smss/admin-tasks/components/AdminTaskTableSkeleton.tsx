'use client'

import Skeleton from '@mui/material/Skeleton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'

const AdminTaskTableSkeleton = () => {
  const columns = [
    { width: 40 },
    { width: 140 },
    { width: 200 },
    { width: 120 },
    { width: 120 },
    { width: 100 },
    { width: 150 },
    { width: 150 },
    { width: 130 },
    { width: 150 }
  ]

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
                ...(i === 0 && {
                  position: 'sticky',
                  left: 0,
                  zIndex: 2,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderRight: '1px solid',
                  borderColor: 'divider'
                })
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
                  ...(cellIdx === 0 && {
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    borderRight: '1px solid',
                    borderColor: 'divider'
                  })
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