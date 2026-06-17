'use client'

import { Box, Typography, Chip, CircularProgress } from '@mui/material'

import type { RiskDataType } from '@/services/riskService'
import type { RiskDict } from '@/hooks/useRiskTranslations'

type Props = {
  f: RiskDict['jsa']['form']
  risk?: RiskDataType | null
  loading: boolean
  error: boolean
}

const JSAFormRiskPreview = ({ f, risk, loading, error }: Props) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
        <CircularProgress size={14} />
        <Typography variant='caption' color='text.secondary'>
          {f.loadingRisk}
        </Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ py: 1, px: 1.5, bgcolor: 'warning.lighter', borderRadius: 1 }}>
        <Typography variant='caption' color='warning.dark'>
          <i className='ri-error-warning-line' style={{ marginRight: 4 }} />
          {f.riskUnavailable}
        </Typography>
      </Box>
    )
  }

  if (!risk) return null

  return (
    <Box sx={{ bgcolor: 'info.lighter', borderRadius: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant='caption' fontWeight={700} color='info.dark'>
          <i className='ri-links-line' style={{ marginRight: 4 }} />
          {f.linkedRisk}
        </Typography>
        <Chip
          label={risk.riskNumber}
          size='small'
          color='info'
          variant='outlined'
          sx={{ fontSize: '0.68rem', height: 18 }}
        />
        {risk.statusName && (
          <Chip label={risk.statusName} size='small' variant='outlined' sx={{ fontSize: '0.68rem', height: 18 }} />
        )}
      </Box>
      <Typography variant='body2' fontWeight={600}>
        {risk.title}
      </Typography>
      {risk.titleAr && (
        <Typography variant='caption' color='text.secondary' dir='rtl'>
          {risk.titleAr}
        </Typography>
      )}
      {risk.description && (
        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.25 }}>
          {risk.description}
        </Typography>
      )}
      {risk.currentControls && (
        <Box>
          <Typography variant='caption' fontWeight={600} color='text.secondary'>
            {f.currentControls}:{' '}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {risk.currentControls}
          </Typography>
        </Box>
      )}
      {risk.requiredControls && (
        <Box>
          <Typography variant='caption' fontWeight={600} color='text.secondary'>
            {f.requiredControls}:{' '}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {risk.requiredControls}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default JSAFormRiskPreview
