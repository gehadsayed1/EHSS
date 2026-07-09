'use client'

import { Box, Typography, Chip } from '@mui/material'
import { PRINT_COLORS } from '@/utils/print/PrintTheme'

interface PrintSignatureProps {
  role: string
  name?: string
  signatureSrc?: string | null
  biometricData?: string | null
  isSigned?: boolean
  date?: string
  isRtl?: boolean
}

function resolveSignatureSrc(biometricData?: string | null, signatureSrc?: string | null): string | null {
  if (biometricData?.startsWith('data:image')) return biometricData
  if (biometricData && !biometricData.startsWith('data:')) return `data:image/png;base64,${biometricData}`
  if (signatureSrc) return signatureSrc

  return null
}

export default function PrintSignature({
  role,
  name,
  signatureSrc,
  biometricData,
  isSigned,
  date,
  isRtl
}: PrintSignatureProps) {
  const imgSrc = resolveSignatureSrc(biometricData, signatureSrc)
  const signed = isSigned ?? !!imgSrc

  return (
    <Box
      className='prevent-split'
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        p: 1.5,
        border: '1px solid',
        borderColor: PRINT_COLORS.border,
        borderRadius: 0,
        bgcolor: PRINT_COLORS.bg,
        textAlign: isRtl ? 'right' : 'left'
      }}
    >
      <Typography variant='caption' className='print-label'>{role}</Typography>
      {name && <Typography variant='body2' className='print-value'>{name}</Typography>}
      {imgSrc ? (
        <Box sx={{ my: 0.5 }}>
          <img src={imgSrc} alt={`${role} signature`} className='print-signature' />
        </Box>
      ) : (
        <Typography variant='caption' className='print-muted' sx={{ fontStyle: 'italic', my: 0.5 }}>
          {isRtl ? '(غير موقع)' : '(Not signed)'}
        </Typography>
      )}
      <Chip
        label={signed ? (isRtl ? '✓ موقع' : '✓ Signed') : (isRtl ? '○ غير موقع' : '○ Not Signed')}
        color={signed ? 'success' : 'default'}
        size='small'
        variant='outlined'
        sx={{ height: 20, fontSize: '9px', alignSelf: 'flex-start' }}
      />
      {date && (
        <Typography variant='caption' className='print-muted' sx={{ fontSize: '9px' }}>
          {date}
        </Typography>
      )}
    </Box>
  )
}
