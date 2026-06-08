'use client'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

export interface ModuleStatCardProps {
  label: string
  value: number | string
  icon: string
  color: string
  loading?: boolean
  subtitle?: string
}

const ModuleStatCard = ({ label, value, icon, color, loading = false, subtitle }: ModuleStatCardProps) => (
  <Card
    elevation={0}
    sx={{ border: '1px solid', borderColor: 'divider', height: '100%', position: 'relative', overflow: 'hidden' }}
  >
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, '&:last-child': { pb: 2 } }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          minWidth: 40,
          borderRadius: '10px',
          bgcolor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 20, color }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {loading ? (
          <>
            <Skeleton width={50} height={26} />
            <Skeleton width={80} height={14} />
          </>
        ) : (
          <>
            <Typography variant='h5' fontWeight={700} lineHeight={1.1} sx={{ fontSize: '1.1rem' }}>
              {value ?? 0}
            </Typography>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ mt: 0.25, display: 'block', lineHeight: 1.3, wordBreak: 'break-word' }}
            >
              {label}
            </Typography>
            {subtitle && (
              <Typography variant='caption' color='text.disabled' sx={{ display: 'block', lineHeight: 1.3 }}>
                {subtitle}
              </Typography>
            )}
          </>
        )}
      </Box>
    </CardContent>
    <Box
      sx={{
        position: 'absolute',
        bottom: -8,
        right: -8,
        opacity: 0.04,
        transform: 'rotate(-15deg)',
        pointerEvents: 'none'
      }}
    >
      <i className={icon} style={{ fontSize: 64, color }} />
    </Box>
  </Card>
)

export default ModuleStatCard
