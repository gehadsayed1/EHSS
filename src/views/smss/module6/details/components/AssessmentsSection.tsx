import { Typography, Box, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Tooltip, Button } from '@mui/material'

type Props = {
  assessments: any[]
}

const AssessmentsSection = ({ assessments }: Props) => {
  const getRiskLevelColor = (level: any) => {
    const levelStr = typeof level === 'string' ? level.toLowerCase() : ''
    switch (levelStr) {
      case 'high':
        return 'error'
      case 'medium':
        return 'warning'
      case 'low':
        return 'success'
      default:
        return 'default'
    }
  }

  const getRiskLevelBgColor = (level: any) => {
    const levelStr = typeof level === 'string' ? level.toLowerCase() : ''
    switch (levelStr) {
      case 'high':
        return 'var(--mui-palette-error-lighter)'
      case 'medium':
        return 'var(--mui-palette-warning-lighter)'
      case 'low':
        return 'var(--mui-palette-success-lighter)'
      default:
        return 'var(--mui-palette-action-selected)'
    }
  }

  const getLikelihoodColor = (level: any) => {
    const num = parseInt(typeof level === 'string' ? level : '0')
    if (num >= 4) return 'error'
    if (num >= 3) return 'warning'
    if (num >= 2) return 'info'
    return 'success'
  }

  const getLikelihoodBgColor = (level: any) => {
    const num = parseInt(typeof level === 'string' ? level : '0')
    if (num >= 4) return 'var(--mui-palette-error-lighter)'
    if (num >= 3) return 'var(--mui-palette-warning-lighter)'
    if (num >= 2) return 'var(--mui-palette-info-lighter)'
    return 'var(--mui-palette-success-lighter)'
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant='h6' fontWeight={600}>
          Risk Assessments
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
      
      {assessments && assessments.length > 0 ? (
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
                  Assessment
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Likelihood
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Severity
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Risk Level
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Assessor
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Date
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assessments.map((assessment: any, index: number) => (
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
                        {assessment.title || `Assessment ${index + 1}`}
                      </Typography>
                      {assessment.description && (
                        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1.3 }}>
                          {assessment.description.length > 80 ? `${assessment.description.substring(0, 80)}...` : assessment.description}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={assessment.likelihoodLevel || 'N/A'}
                      size='small'
                      sx={{
                        bgcolor: getLikelihoodBgColor(assessment.likelihoodLevel),
                        color: 'text.primary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        height: 24
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={assessment.severityLevel || 'N/A'}
                      size='small'
                      sx={{
                        bgcolor: getLikelihoodBgColor(assessment.severityLevel),
                        color: 'text.primary',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        height: 24
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={assessment.riskLevel || 'N/A'}
                      size='small'
                      sx={{
                        bgcolor: getRiskLevelBgColor(assessment.riskLevel),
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
                          {assessment.assessor?.charAt(0)?.toUpperCase() ?? '?'}
                        </Typography>
                      </Box>
                      <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                        {assessment.assessor || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    {assessment.assessmentDate && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className='ri-calendar-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }} />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(assessment.assessmentDate).toLocaleDateString()}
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
                      <Tooltip title='Edit Assessment'>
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
            <i className='ri-clipboard-check-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            No Risk Assessments Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No risk assessments have been conducted for this risk yet.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />}>
              Conduct Assessment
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

export default AssessmentsSection
