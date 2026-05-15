'use client'

import { Box, Typography, alpha, useTheme } from '@mui/material'
import type { LucideIcon } from 'lucide-react'

interface AuditFormSectionProps {
  icon: LucideIcon
  color: 'primary' | 'info' | 'success' | 'warning' | 'error' | 'secondary'
  title: string
  subtitle: string
  children: React.ReactNode
}

const AuditFormSection = ({
  icon: Icon,
  color,
  title,
  subtitle,
  children
}: AuditFormSectionProps) => {
  const theme = useTheme()

  return (
    <Box sx={{ mb: 6 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 3,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            bgcolor: alpha((theme.palette as any)[color]?.main || theme.palette.primary.main, 0.1),
            color: `${color}.main`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Icon size={20} />
        </Box>
        <Box>
          <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {title}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {subtitle}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ px: 0.5 }}>
        {children}
      </Box>
    </Box>
  )
}

export default AuditFormSection
