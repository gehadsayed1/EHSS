import { Typography, Table, TableBody, TableCell, TableHead, TableRow, Chip, Box } from '@mui/material'

import type { InvestigationDetails } from '@/types/incidents'

type Props = {
  investigations: InvestigationDetails[]
  dictionary: any
}

const InvestigationsSection = ({ investigations }: Props) => {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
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
          <i className='ri-search-eye-line' style={{ fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>Investigations History</Typography>
          <Typography variant='body2' color='text.disabled'>{investigations.length} registered investigations</Typography>
        </Box>
      </Box>

      {investigations.length > 0 ? (
        <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
          <Table size='medium'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Task #</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Title</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>Investigation Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {investigations.map((inv, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Typography variant='body2' sx={{ fontWeight: 700, fontFamily: 'monospace', color: 'primary.main' }}>
                      {inv.taskNumber}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{inv.title}</TableCell>
                  <TableCell>
                    <Chip 
                      label={`${inv.statusColor} ${inv.statusName}`} 
                      sx={{ 
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        bgcolor: 'var(--mui-palette-action-selected)',
                        borderRadius: '4px',
                        border: 'none'
                      }} 
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : (
        <Box sx={{ py: 10, textAlign: 'center', bgcolor: 'action.hover', borderRadius: '8px' }}>
          <i className='ri-survey-line' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            No investigations recorded for this incident.
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default InvestigationsSection
