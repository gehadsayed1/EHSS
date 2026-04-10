import { Typography, Box, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Tooltip, Button } from '@mui/material'

import type { RiskDataType } from '@/services/riskService'

type Props = {
  risk: RiskDataType
}

const ControlsSection = ({ risk }: Props) => {
  const getControlStatusColor = (status: any) => {
    const statusStr = typeof status === 'string' ? status.toLowerCase() : ''
    switch (statusStr) {
      case 'active':
        return 'success'
      case 'in progress':
        return 'warning'
      case 'pending':
        return 'info'
      case 'inactive':
        return 'error'
      default:
        return 'default'
    }
  }

  const getControlStatusBgColor = (status: any) => {
    const statusStr = typeof status === 'string' ? status.toLowerCase() : ''
    switch (statusStr) {
      case 'active':
        return 'var(--mui-palette-success-lighter)'
      case 'in progress':
        return 'var(--mui-palette-warning-lighter)'
      case 'pending':
        return 'var(--mui-palette-info-lighter)'
      case 'inactive':
        return 'var(--mui-palette-error-lighter)'
      default:
        return 'var(--mui-palette-action-selected)'
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant='h6' fontWeight={600}>
          Control Measures
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size='small' sx={{ color: 'text.secondary' }}>
            <i className='ri-refresh-line' />
          </IconButton>
          <IconButton size='small' sx={{ color: 'text.secondary' }}>
            <i className='ri-download-line' />
          </IconButton>
        </Box>
      </Box>
      
      {risk.controlMeasures && risk.controlMeasures.length > 0 ? (
        <TableContainer 
          component={Paper} 
          elevation={0}
          sx={{ 
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            overflow: 'hidden'
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Control Measure
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Assigned To
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Implementation Date
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Effectiveness
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {risk.controlMeasures.map((control: any, index: number) => (
                <TableRow 
                  key={index}
                  sx={{ 
                    '&:hover': { bgcolor: 'action.hover' },
                    '&:last-child td': { border: 0 }
                  }}
                >
                  <TableCell sx={{ py: 2.5 }}>
                    <Box>
                      <Typography variant='body2' fontWeight={500} sx={{ mb: 0.5 }}>
                        {control.title || `Control Measure ${index + 1}`}
                      </Typography>
                      {control.description && (
                        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1.3 }}>
                          {control.description.length > 80 ? `${control.description.substring(0, 80)}...` : control.description}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={control.status || 'Active'}
                      size='small'
                      sx={{
                        bgcolor: getControlStatusBgColor(control.status),
                        color: 'text.primary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        height: 24
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700, lineHeight: 1 }}>
                          {control.assignedTo?.charAt(0)?.toUpperCase() ?? '?'}
                        </Typography>
                      </Box>
                      <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                        {control.assignedTo || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    {control.implementationDate && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className='ri-calendar-check-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }} />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(control.implementationDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    {control.effectiveness && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ display: 'flex', gap: 0.25 }}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <i
                              key={star}
                              className={star <= parseInt(control.effectiveness) ? 'ri-star-fill' : 'ri-star-line'}
                              style={{
                                fontSize: 14,
                                color: star <= parseInt(control.effectiveness) ? 'var(--mui-palette-warning-main)' : 'var(--mui-palette-action-disabled)'
                              }}
                            />
                          ))}
                        </Box>
                        <Typography variant='body2' sx={{ fontSize: '0.82rem', ml: 0.5 }}>
                          {control.effectiveness}/5
                        </Typography>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }} align="center">
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      <Tooltip title='View Details'>
                        <IconButton
                          size='small'
                          sx={{ 
                            color: 'text.secondary', 
                            '&:hover': { color: 'primary.main', bgcolor: 'primary.lighter' } 
                          }}
                        >
                          <i className='ri-eye-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title='Edit Control'>
                        <IconButton
                          size='small'
                          sx={{ 
                            color: 'text.secondary', 
                            '&:hover': { color: 'warning.main', bgcolor: 'warning.lighter' } 
                          }}
                        >
                          <i className='ri-edit-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 8,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            bgcolor: 'action.hover'
          }}
        >
          <Box sx={{ mb: 2 }}>
            <i className='ri-shield-check-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            No Control Measures Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No control measures have been implemented for this risk yet.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />}>
              Add Control Measure
            </Button>
            <Button variant='text' size='small' startIcon={<i className='ri-refresh-line' />}>
              Refresh
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default ControlsSection
