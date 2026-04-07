import { Typography, Table, TableBody, TableCell, TableHead, TableRow, Box, Chip } from '@mui/material'

import type { InjuryDetails } from '@/types/incidents'

type Props = {
  injuries: InjuryDetails[]
}

const InjuriesSection = ({ injuries }: Props) => {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '0.5px',
            bgcolor: 'error.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'error.main'
          }}
        >
          <i className='ri-heart-pulse-line' style={{ fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>Recorded Injuries</Typography>
          <Typography variant='body2' color='text.disabled'>{injuries.length} total cases</Typography>
        </Box>
      </Box>

      {injuries.length > 0 ? (
        <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
          <Table size='medium'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>Person Name</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>Job Title</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>Injury Type</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>Body Area</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>First Aid</TableCell>
                <TableCell sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>Health Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {injuries.map((inj, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Typography variant='body2' fontWeight={600} color='text.primary'>{inj.personName}</Typography>
                  </TableCell>
                  <TableCell>{inj.jobTitle}</TableCell>
                  <TableCell>
                    <Chip label={inj.injuryTypeName} size='small' variant='outlined' sx={{ borderRadius: '4px' }} />
                  </TableCell>
                  <TableCell>{inj.bodyArea}</TableCell>
                  <TableCell>{inj.firstAidTypeName}</TableCell>
                  <TableCell>
                    <Chip 
                      label={inj.healthStatusName} 
                      size='small' 
                      sx={{ 
                        fontWeight: 600, 
                        borderRadius: '4px',
                        bgcolor: inj.healthStatusName?.includes('Serious') ? 'var(--mui-palette-error-lighterOpacity)' : 'var(--mui-palette-success-lighterOpacity)',
                        color: inj.healthStatusName?.includes('Serious') ? 'error.main' : 'success.main',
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
          <i className='ri-user-add-line' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            No injuries recorded for this incident.
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default InjuriesSection
