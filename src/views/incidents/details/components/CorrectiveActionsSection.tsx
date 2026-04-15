'use client'

import { Typography, Box, Chip, CircularProgress } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useCorrectiveActions } from '@/hooks/useCorrectiveActions'
import type { CorrectiveAction } from '@/types/incidents'

type Props = {
  incidentId: string
  locale: string
}

const CorrectiveActionsSection = ({ incidentId, locale }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  const { items, loading } = useCorrectiveActions({ incidentId })

  if (loading) {
    return (
      <Box sx={{ py: 15, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <CircularProgress size={30} />
        <Typography color='text.secondary' variant='h6'>
          {shared.Loading || 'Loading...'}
        </Typography>
      </Box>
    )
  }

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
          <i className='ri-checkbox-circle-line' style={{ fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>
            {shared.CorrectiveActions || 'Corrective Actions'}
          </Typography>
          <Typography variant='body2' color='text.disabled'>
            {shared.TotalCases || 'Total cases'}: {items.length}
          </Typography>
        </Box>
      </Box>

      {items.length === 0 ? (
        <Box sx={{ py: 8, textAlign: 'center', border: '1px solid', borderColor: 'divider', borderRadius: '6px' }}>
          <i className='ri-information-line' style={{ fontSize: 36, color: 'var(--mui-palette-text-disabled)' }} />
          <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
            {shared.NoCorrectiveActions || 'No corrective actions recorded for this incident.'}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 800 }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--mui-palette-action-hover)' }}>
                <th style={headerStyle}>{shared.ActionNumber || 'Action Number'}</th>
                <th style={headerStyle}>{shared.Title || 'Description'}</th>
                <th style={headerStyle}>{shared.ActionType || 'Type'}</th>
                <th style={headerStyle}>{shared.AssignedTo || 'Assigned To'}</th>
                <th style={headerStyle}>{shared.DueDate || 'Due Date'}</th>
                <th style={headerStyle}>{shared.Priority || 'Priority'}</th>
                <th style={headerStyle}>{shared.Status || 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {items.map(action => (
                <tr key={action.id} style={{ borderBottom: '1px solid var(--mui-palette-divider)' }}>
                  <td style={cellStyle}>
                    <Typography variant='body2' fontWeight={700} color='primary.main'>
                      {action.actionNumber}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2' sx={{ maxWidth: 300 }}>
                      {locale === 'ar' ? action.descriptionAr : action.description}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2' color='text.secondary'>
                      {action.actionTypeName}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography variant='body2' fontWeight={600}>
                        {action.assignmentType === 'User' ? action.assignedToUserName : action.assignedToDepartmentName}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {action.assignmentType}
                      </Typography>
                    </Box>
                  </td>
                  <td style={cellStyle}>
                    <Typography variant='body2'>
                      {new Date(action.dueDate).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                    </Typography>
                  </td>
                  <td style={cellStyle}>
                    <Chip
                      label={`${action.priorityColor} ${action.priorityName}`}
                      size='small'
                      variant='tonal'
                      sx={{ fontWeight: 600 }}
                    />
                  </td>
                  <td style={cellStyle}>
                    <Chip
                      label={`${action.statusColor} ${action.statusName}`}
                      size='small'
                      sx={{ fontWeight: 600, bgcolor: 'action.hover' }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      )}
    </Box>
  )
}

const headerStyle: React.CSSProperties = {
  textAlign: 'start',
  padding: '12px 16px',
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  color: 'var(--mui-palette-text-secondary)'
}

const cellStyle: React.CSSProperties = {
  padding: '12px 16px',
  verticalAlign: 'middle'
}

export default CorrectiveActionsSection
