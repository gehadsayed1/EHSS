'use client'

import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import type { SPIRecord } from '@/types/spi'
import SPIStatusBadge from './SPIStatusBadge'

interface SPIHistoryTableProps {
  records: SPIRecord[]
  dictionary: Record<string, any>
  onDelete?: (id: number) => void
}

const SPIHistoryTable = ({ records, dictionary, onDelete }: SPIHistoryTableProps) => {
  if (records.length === 0) {
    return (
      <Box className='flex items-center justify-center h-32 text-textSecondary'>
        <Typography variant='body2'>
          {dictionary?.spi?.noHistory || 'No records found'}
        </Typography>
      </Box>
    )
  }

  return (
    <TableContainer component={Paper} variant='outlined'>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>{dictionary?.spi?.date || 'Date'}</TableCell>
            <TableCell align='right'>{dictionary?.spi?.value || 'Value'}</TableCell>
            <TableCell align='center'>{dictionary?.spi?.status || 'Status'}</TableCell>
            {onDelete && <TableCell align='center'>{dictionary?.shared?.actions || 'Actions'}</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map(record => (
            <TableRow key={record.id} hover>
              <TableCell>{record.date ? new Date(record.date).toLocaleDateString() : '-'}</TableCell>
              <TableCell align='right' className='font-medium'>
                {record.value.toFixed(2)}
              </TableCell>
              <TableCell align='center'>
                <SPIStatusBadge level={record.level} dictionary={dictionary} />
              </TableCell>
              {onDelete && (
                <TableCell align='center'>
                  <IconButton
                    size='small'
                    onClick={() => onDelete(record.id)}
                    className='text-textSecondary hover:text-error'
                  >
                    <i className='ri-delete-bin-line text-lg' />
                  </IconButton>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default SPIHistoryTable
