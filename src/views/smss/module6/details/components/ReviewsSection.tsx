import { Typography, Box, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Tooltip, Button } from '@mui/material'

type Props = {
  reviews: any[]
}

const ReviewsSection = ({ reviews }: Props) => {
  const getStatusColor = (status: any) => {
    const statusStr = typeof status === 'string' ? status.toLowerCase() : ''
    switch (statusStr) {
      case 'completed':
        return 'success'
      case 'in progress':
        return 'warning'
      case 'pending':
        return 'info'
      case 'overdue':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusBgColor = (status: any) => {
    const statusStr = typeof status === 'string' ? status.toLowerCase() : ''
    switch (statusStr) {
      case 'completed':
        return 'var(--mui-palette-success-lighter)'
      case 'in progress':
        return 'var(--mui-palette-warning-lighter)'
      case 'pending':
        return 'var(--mui-palette-info-lighter)'
      case 'overdue':
        return 'var(--mui-palette-error-lighter)'
      default:
        return 'var(--mui-palette-action-selected)'
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant='h6' fontWeight={600}>
          Risk Reviews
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
      
      {reviews && reviews.length > 0 ? (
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
                  Review Title
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Reviewer
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Review Date
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }}>
                  Next Review
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', py: 2 }} align="center">
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reviews.map((review: any, index: number) => (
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
                        {review.title || `Review ${index + 1}`}
                      </Typography>
                      {review.findings && (
                        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 1.3 }}>
                          {review.findings.length > 80 ? `${review.findings.substring(0, 80)}...` : review.findings}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    <Chip
                      label={review.status || 'Completed'}
                      size='small'
                      sx={{
                        bgcolor: getStatusBgColor(review.status),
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
                          {review.reviewer?.charAt(0)?.toUpperCase() ?? '?'}
                        </Typography>
                      </Box>
                      <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                        {review.reviewer || 'N/A'}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    {review.reviewDate && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className='ri-calendar-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }} />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(review.reviewDate).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}
                  </TableCell>
                  <TableCell sx={{ py: 2.5 }}>
                    {review.nextReviewDate && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className='ri-calendar-check-line' style={{ color: 'var(--mui-palette-text-disabled)', fontSize: '14px' }} />
                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                          {new Date(review.nextReviewDate).toLocaleDateString()}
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
                      <Tooltip title='Edit Review'>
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
            <i className='ri-search-eye-line' style={{ fontSize: 48, color: 'var(--mui-palette-text-disabled)' }} />
          </Box>
          <Typography variant='h6' color='text.secondary' sx={{ mb: 1 }}>
            No Risk Reviews Found
          </Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mb: 3 }}>
            No risk reviews have been conducted for this risk yet.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button variant='outlined' size='small' startIcon={<i className='ri-add-line' />}>
              Add Review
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

export default ReviewsSection
