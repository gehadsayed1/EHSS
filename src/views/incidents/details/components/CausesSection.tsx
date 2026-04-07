import { Typography, Box, Chip } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'

type Props = {
  incident: IncidentDetails
}

const CausesSection = ({ incident }: Props) => {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '3px',
            bgcolor: 'warning.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'warning.main'
          }}
        >
          <i className='ri-shield-star-line' style={{ fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>Root Cause Analysis (RCA)</Typography>
          <Typography variant='body2' color='text.disabled'>Identification of primary factors</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>

        <Box sx={{ p: 4, borderRadius: '8px', bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}>
          <Typography variant='subtitle2' color='warning.main' sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            <i className='ri-list-check' />
            Initial Causes
          </Typography>
          {incident.initialCausesName && incident.initialCausesName.length > 0 ? (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              {incident.initialCausesName.map((cause, idx) => (
                <Chip key={idx} label={cause} variant='outlined' sx={{ bgcolor: 'background.paper', border: '1px solid var(--mui-palette-divider)', fontWeight: 500, borderRadius: '4px' }} />
              ))}
            </Box>
          ) : (
            <Typography variant='body2' color='text.disabled'>No initial causes recorded.</Typography>
          )}
        </Box>

        <Box sx={{ p: 4, borderRadius: '8px', bgcolor: 'primary.lighter', border: '1px solid', borderColor: 'var(--mui-palette-primary-main)' }}>
          <Typography variant='subtitle2' color='primary.main' sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            <i className='ri-focus-3-line' />
            Root Causes
          </Typography>
          {incident.causesName && incident.causesName.length > 0 ? (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
              {incident.causesName.map((cause, idx) => (
                <Chip key={idx} label={cause} color='primary' sx={{ fontWeight: 600, boxShadow: '0 2px 6px rgba(var(--mui-palette-primary-mainChannel) / 0.2)', borderRadius: '4px' }} />
              ))}
            </Box>
          ) : (
            <Typography variant='body2' color='text.disabled'>No root causes identified yet.</Typography>
          )}
        </Box>

      </Box>
    </Box>
  )
}

export default CausesSection
