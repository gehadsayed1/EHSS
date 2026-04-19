import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip } from '@mui/material'

import type { InjuryDetails } from '@/types/incidents/injury'

interface ReportInjuriesProps {
  injuries: InjuryDetails[]
  locale?: string
}

const ReportInjuries = ({ injuries, locale = 'en' }: ReportInjuriesProps) => {
  const isRtl = locale === 'ar'

  const hasData = injuries && injuries.length > 0

  return (
    <Box sx={{ mb: 6 }}>
      <Typography variant='h6' sx={{ mb: 2, fontWeight: 700, color: '#000000', borderLeft: isRtl ? 0 : '4px solid', borderRight: isRtl ? '4px solid' : 0, borderColor: '#1976d2', pl: isRtl ? 0 : 2, pr: isRtl ? 2 : 0 }}>
        {isRtl ? 'الإصابات' : 'Injuries'}
      </Typography>

      <TableContainer component={Paper} variant='outlined' sx={{ borderRadius: 0, bgcolor: '#ffffff !important', border: '1px solid #dddddd' }}>
        <Table size='small' sx={{ '& .MuiTableCell-root': { borderColor: '#dddddd !important', color: '#000000 !important' }, bgcolor: '#ffffff !important' }}>
          <TableHead sx={{ bgcolor: '#f5f5f5 !important' }}>
            <TableRow sx={{ bgcolor: '#f5f5f5 !important' }}>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'اسم المصاب' : 'Name'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'نوع الإصابة' : 'Injury Type'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'منطقة الجسم' : 'Body Area'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'الإسعافات الأولية' : 'First Aid'}</TableCell>
              <TableCell sx={{ fontWeight: 800, color: '#000000 !important', whiteSpace: 'nowrap' }}>{isRtl ? 'الحالة الصحية' : 'Health Status'}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ bgcolor: '#ffffff !important' }}>
            {hasData ? (
              injuries.map((injury, index) => (
                <TableRow key={index} sx={{ bgcolor: '#ffffff !important' }}>
                  <TableCell sx={{ color: '#000000 !important' }}>{injury.personName || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{injury.injuryTypeName || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{injury.bodyArea || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{injury.firstAidTypeName || '-'}</TableCell>
                  <TableCell sx={{ color: '#000000 !important' }}>{injury.healthStatusName || '-'}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow sx={{ bgcolor: '#ffffff !important' }}>
                <TableCell colSpan={5} align='center' sx={{ py: 3, color: '#666666 !important' }}>
                  {isRtl ? 'لا توجد إصابات مسجلة' : 'No injuries recorded'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

export default ReportInjuries
