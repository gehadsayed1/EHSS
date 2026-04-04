'use client'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Rating from '@mui/material/Rating'

// Type Imports
import type { TrainingStatisticsUI } from '@/services/trainingService'

interface RatingsSectionProps {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const RatingsSection = ({ statistics, dictionary }: RatingsSectionProps) => {
  const ratings = [
    {
      title: dictionary.training?.ratings?.trainerRating || 'Trainer Rating',
      value: statistics.ratings.trainerRating,
      icon: 'ri-user-star-line',
      color: '#3B82F6'
    },
    {
      title: dictionary.training?.ratings?.contentRating || 'Content Rating',
      value: statistics.ratings.contentRating,
      icon: 'ri-book-mark-line',
      color: '#10B981'
    },
    {
      title: dictionary.training?.ratings?.satisfaction || 'Overall Satisfaction',
      value: statistics.ratings.satisfaction,
      icon: 'ri-heart-3-line',
      color: '#F59E0B'
    }
  ]

  return (
    <Card>
      <CardHeader
        title={dictionary.training?.ratings?.title || 'Training Ratings'}
        subheader={dictionary.training?.ratings?.subtitle || 'Average ratings from participant feedback'}
      />
      <CardContent>
        <Grid container spacing={6}>
          {ratings.map((rating, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  p: 3,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:hover': {
                    boxShadow: 2,
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s ease-in-out'
                  }
                }}
              >
                <i
                  className={`${rating.icon}`}
                  style={{ fontSize: '2rem', color: rating.color, marginBottom: '8px' }}
                />
                <Typography variant='h6' sx={{ mb: 1, fontWeight: 600 }}>
                  {rating.title}
                </Typography>
                <Rating
                  value={rating.value}
                  precision={0.1}
                  readOnly
                  size='large'
                  sx={{ mb: 1 }}
                />
                <Typography variant='body2' color='text.secondary'>
                  {rating.value.toFixed(1)} / 5.0
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}

export default RatingsSection
