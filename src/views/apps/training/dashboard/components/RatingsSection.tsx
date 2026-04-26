'use client'

import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'

import type { TrainingStatisticsUI } from '@/services/trainingService'

interface Props {
  statistics: TrainingStatisticsUI
  dictionary: any
}

interface RatingCardProps {
  title: string
  value: number
  icon: string
  color: string
  gradient: string
}

const RatingCard = ({ title, value, icon, color, gradient }: RatingCardProps) => {
  const p = Math.round((value / 5) * 100)
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
        <i className={icon} style={{ fontSize: 80, color }} />
      </Box>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar
            sx={{
              width: 46,
              height: 46,
              borderRadius: '12px',
              background: gradient,
              boxShadow: `0 6px 16px ${color}35`,
              flexShrink: 0
            }}
          >
            <i className={icon} style={{ fontSize: 22, color: '#fff' }} />
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='caption' color='text.secondary' fontWeight={500} noWrap>
              {title}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            mb: 1.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg,${color}0D,${color}05)`,
            border: '1px solid',
            borderColor: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>
            {value.toFixed(1)}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            / 5.0
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
          <Typography variant='caption' color='text.secondary'>
            {title}
          </Typography>
          <Typography variant='caption' fontWeight={700} color={color}>
            {p}%
          </Typography>
        </Box>
        <LinearProgress
          variant='determinate'
          value={p}
          sx={{
            height: 6,
            borderRadius: 3,
            bgcolor: 'action.hover',
            '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
          }}
        />
      </CardContent>
    </Card>
  )
}

const RatingsSection = ({ statistics, dictionary }: Props) => {
  const t = dictionary.training?.ratings ?? {}

  const cards: RatingCardProps[] = [
    {
      title: t.trainerRating ?? 'Trainer Rating',
      value: statistics.ratings.trainerRating,
      icon: 'ri-user-star-line',
      color: '#008FFB',
      gradient: 'linear-gradient(135deg,#008FFB,#4DB8FF)'
    },
    {
      title: t.contentRating ?? 'Content Rating',
      value: statistics.ratings.contentRating,
      icon: 'ri-book-mark-line',
      color: '#00E396',
      gradient: 'linear-gradient(135deg,#00E396,#34D399)'
    },
    {
      title: t.satisfaction ?? 'Overall Satisfaction',
      value: statistics.ratings.satisfaction,
      icon: 'ri-heart-3-line',
      color: '#FEB019',
      gradient: 'linear-gradient(135deg,#FEB019,#FFD166)'
    }
  ]

  return (
    <Grid container spacing={3}>
      {cards.map(c => (
        <Grid key={c.title} size={{ xs: 12, sm: 6, md: 4 }}>
          <RatingCard {...c} />
        </Grid>
      ))}
    </Grid>
  )
}

export default RatingsSection
