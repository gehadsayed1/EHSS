import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'

import type { CardStatsVerticalProps } from '@/types/pages/widgetTypes'

// color map — keeps existing avatarColor prop working
const COLOR_MAP: Record<string, { hex: string; gradient: string }> = {
  primary: { hex: '#8C57FF', gradient: 'linear-gradient(135deg,#8C57FF,#A379FF)' },
  secondary: { hex: '#8A8D93', gradient: 'linear-gradient(135deg,#8A8D93,#A1A4A9)' },
  success: { hex: '#00E396', gradient: 'linear-gradient(135deg,#00E396,#34D399)' },
  error: { hex: '#FF4560', gradient: 'linear-gradient(135deg,#FF4560,#FF7B8A)' },
  warning: { hex: '#FEB019', gradient: 'linear-gradient(135deg,#FEB019,#FFD166)' },
  info: { hex: '#008FFB', gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)' }
}

const CardStatVertical = (props: CardStatsVerticalProps) => {
  const { title, stats, avatarIcon, avatarColor, trendNumber, trend, subtitle } = props

  const { hex, gradient } = COLOR_MAP[avatarColor ?? 'primary'] ?? COLOR_MAP.primary
  const isPositive = trend !== 'negative'
  const trendColor = isPositive ? '#00E396' : '#FF4560'

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${hex}20` }
      }}
    >
      {/* gradient top bar */}
      <Box sx={{ height: 4, background: gradient }} />

      {/* watermark */}
      <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
        <i className={avatarIcon} style={{ fontSize: 80, color: hex }} />
      </Box>

      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        {/* icon avatar */}
        <Avatar
          sx={{
            width: 46,
            height: 46,
            borderRadius: '12px',
            background: gradient,
            boxShadow: `0 6px 16px ${hex}35`,
            mb: 2
          }}
        >
          <i className={avatarIcon} style={{ fontSize: 22, color: '#fff' }} />
        </Avatar>

        {/* title */}
        <Typography variant='caption' color='text.secondary' fontWeight={500} sx={{ display: 'block', mb: 0.5 }}>
          {title}
        </Typography>

        {/* main value + trend */}
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            mb: subtitle ? 1 : 0,
            background: `linear-gradient(135deg,${hex}0D,${hex}05)`,
            border: '1px solid',
            borderColor: `${hex}20`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Typography variant='h4' fontWeight={900} color={hex} lineHeight={1}>
            {stats}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <i
              className={isPositive ? 'ri-arrow-up-line' : 'ri-arrow-down-line'}
              style={{ fontSize: 14, color: trendColor }}
            />
            <Typography variant='caption' fontWeight={700} color={trendColor}>
              {trendNumber}
            </Typography>
          </Box>
        </Box>

        {subtitle ? (
          <Typography variant='caption' color='text.secondary'>
            {subtitle}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  )
}

export default CardStatVertical
