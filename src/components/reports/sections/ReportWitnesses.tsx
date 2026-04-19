import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material'

import type { Witness } from '@/types/incidents/witness'

interface ReportWitnessesProps {
  witnesses: Witness[]
  locale?: string
}

const ReportWitnesses = ({ witnesses, locale = 'en' }: ReportWitnessesProps) => {
  const isRtl = locale === 'ar'

  const hasData = witnesses && witnesses.length > 0

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'الشهود' : 'Witnesses'}
      </Typography>

      <TableContainer component={Paper} variant='outlined' sx={{ borderRadius: 0, bgcolor: '#ffffff' }}>
        <Table size='small' sx={{ '& .MuiTableCell-root': { borderColor: '#dddddd', color: '#000000' }, bgcolor: '#ffffff' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell sx={{ fontWeight: 800, color: '#000000', whiteSpace: 'nowrap' }}>{isRtl ? 'الاسم' : 'Name'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000', whiteSpace: 'nowrap' }}>{isRtl ? 'المسمى الوظيفي' : 'Job Title'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000', whiteSpace: 'nowrap' }}>{isRtl ? 'جهة الاتصال' : 'Contact'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000', whiteSpace: 'nowrap' }}>{isRtl ? 'الإفادة' : 'Statement'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ bgcolor: '#ffffff' }}>
            {hasData ? (
              witnesses.map((witness, index) => (
                <TableRow key={index} sx={{ bgcolor: '#ffffff' }}>
                  <TableCell sx={{ color: '#000000 !important' }}>{witness.name || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{witness.jobTitle || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{witness.contactNumber || '-'}</TableCell>
                  <TableCell sx={{ maxWidth: 300, color: '#000000 !important' }}>{witness.statement}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow sx={{ bgcolor: '#ffffff' }}>
                <TableCell colSpan={4} align='center' sx={{ py: 3, color: '#666666 !important' }}>
                  {isRtl ? 'لا توجد بيانات شهود مسجلة' : 'No witness data recorded'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

export default ReportWitnesses
