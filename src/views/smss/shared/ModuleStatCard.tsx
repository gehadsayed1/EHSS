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

/**
 * Shared KPI card used across all module dashboards.
 * Consistent with the incident dashboard design — ghost icon in background.
 */
const ModuleStatCard = ({ label, value, icon, color, loading = false, subtitle }: ModuleStatCardProps) => (
  <Card
    elevation={0}
    sx={{ border: '1px solid', borderColor: 'divider', height: '100%', position: 'relative', overflow: 'hidden' }}
  >
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3, '&:last-child': { pb: 3 } }}>
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: '12px',
          bgcolor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <i className={icon} style={{ fontSize: 26, color }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {loading ? (
          <>
            <Skeleton width={60} height={32} />
            <Skeleton width={100} height={18} />
          </>
        ) : (
          <>
            <Typography variant='h4' fontWeight={700} lineHeight={1.2}>
              {value ?? 0}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }} noWrap>
              {label}
            </Typography>
            {subtitle && (
              <Typography variant='caption' color='text.disabled' sx={{ display: 'block' }}>
                {subtitle}
              </Typography>
            )}
          </>
        )}
      </Box>
    </CardContent>
    {/* Ghost icon decoration */}
    <Box
      sx={{
        position: 'absolute',
        bottom: -10,
        right: -10,
        opacity: 0.05,
        transform: 'rotate(-15deg)',
        pointerEvents: 'none'
      }}
    >
      <i className={icon} style={{ fontSize: 80, color }} />
    </Box>
  </Card>
)

export default ModuleStatCard
