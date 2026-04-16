'use client'

import { useEffect } from 'react'
import {
  TableRow,
  TableCell,
  TextField,
  Select,
  MenuItem,
  FormControl,
  IconButton,
  Chip,
  Tooltip,
  Box
} from '@mui/material'
import {
  calcRiskScore,
  calcRiskLevel,
  getRiskLevelLabel,
  getRiskLevelMuiColor,
  LIKELIHOOD_OPTIONS,
  SEVERITY_OPTIONS
} from '@/utils/riskCalculation'
import type { JSAStepData } from '@/services/jsaService'

type Props = {
  index: number
  step: JSAStepData
  onChange: (index: number, updated: JSAStepData) => void
  onRemove: (index: number) => void
  disabled?: boolean
}

const JSAStepRow = ({ index, step, onChange, onRemove, disabled }: Props) => {
  // Auto-compute riskLevel whenever likelihood/severity changes
  const score = calcRiskScore(step.likelihoodLevel, step.severityLevel)
  const level = calcRiskLevel(score)

  const update = (field: keyof JSAStepData, value: string | number) => {
    onChange(index, { ...step, [field]: value })
  }

  return (
    <TableRow sx={{ '&:last-child td': { border: 0 }, verticalAlign: 'top' }}>
      <TableCell sx={{ py: 1.5, width: 40 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: '#fff',
            fontSize: '0.75rem',
            fontWeight: 700
          }}
        >
          {index + 1}
        </Box>
      </TableCell>
      <TableCell sx={{ py: 1.5, minWidth: 180 }}>
        <TextField
          size='small'
          fullWidth
          multiline
          minRows={2}
          placeholder='Step description...'
          value={step.description}
          onChange={e => update('description', e.target.value)}
          disabled={disabled}
        />
      </TableCell>
      <TableCell sx={{ py: 1.5, minWidth: 160 }}>
        <TextField
          size='small'
          fullWidth
          multiline
          minRows={2}
          placeholder='Hazards...'
          value={step.hazards}
          onChange={e => update('hazards', e.target.value)}
          disabled={disabled}
        />
      </TableCell>
      <TableCell sx={{ py: 1.5, minWidth: 160 }}>
        <TextField
          size='small'
          fullWidth
          multiline
          minRows={2}
          placeholder='Controls...'
          value={step.controls}
          onChange={e => update('controls', e.target.value)}
          disabled={disabled}
        />
      </TableCell>
      <TableCell sx={{ py: 1.5, minWidth: 130 }}>
        <FormControl size='small' fullWidth disabled={disabled}>
          <Select value={step.likelihoodLevel} onChange={e => update('likelihoodLevel', Number(e.target.value))}>
            {LIKELIHOOD_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.englishName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </TableCell>
      <TableCell sx={{ py: 1.5, minWidth: 130 }}>
        <FormControl size='small' fullWidth disabled={disabled}>
          <Select value={step.severityLevel} onChange={e => update('severityLevel', Number(e.target.value))}>
            {SEVERITY_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.englishName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </TableCell>
      <TableCell sx={{ py: 1.5 }}>
        <Chip
          label={`${getRiskLevelLabel(level)} (${score})`}
          size='small'
          color={getRiskLevelMuiColor(level)}
          sx={{ fontWeight: 600, fontSize: '0.75rem' }}
        />
      </TableCell>
      {!disabled && (
        <TableCell sx={{ py: 1.5 }} align='center'>
          <Tooltip title='Remove step'>
            <IconButton size='small' color='error' onClick={() => onRemove(index)}>
              <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </TableCell>
      )}
    </TableRow>
  )
}

export default JSAStepRow
