'use client'

import { useState, useEffect } from 'react'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'

import { fetchMyRatingsClient } from '@/services/taskService'
import type { MyMonthlyRatingDTO } from '@/services/taskService'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  initialRating: MyMonthlyRatingDTO | null
}

const currentYear = new Date().getFullYear()
const currentMonth = new Date().getMonth() + 1
const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

const MONTH_NAMES_EN = ['January','February','March','April','May','June','July','August','September','October','November','December']
const MONTH_NAMES_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']

const RatingStars = ({ stars, rating }: { stars: string; rating: number }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <Typography variant='h3' fontWeight={800} sx={{ lineHeight: 1 }}>
      {rating}
    </Typography>
    <Typography variant='body2' sx={{ letterSpacing: 2 }}>
      {stars}
    </Typography>
  </Box>
)

const MyRatings = ({ initialRating }: Props) => {
  const t = useTaskTranslations()
  const rt = t?.ratings

  const [year, setYear] = useState<number>(currentYear)
  const [month, setMonth] = useState<number>(currentMonth)
  const [rating, setRating] = useState<MyMonthlyRatingDTO | null>(initialRating)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setRating(initialRating)
  }, [initialRating])

  const handleFilterChange = async (newYear: number, newMonth: number) => {
    setYear(newYear)
    setMonth(newMonth)
    setLoading(true)
    try {
      const data = await fetchMyRatingsClient(newYear, newMonth)
      setRating(data)
    } catch {
      setRating(null)
    } finally {
      setLoading(false)
    }
  }

  const monthName = MONTH_NAMES_EN[month - 1] ?? ''

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: 'warning.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className='ri-star-line' style={{ fontSize: 17, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>{rt?.pageTitle ?? 'My Ratings'}</Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {rt?.pageSubtitle ?? 'View your performance ratings across approved tasks'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField select size='small' value={year}
            onChange={e => handleFilterChange(Number(e.target.value), month)}
            sx={{ minWidth: 100, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}>
            {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
          </TextField>
          <TextField select size='small' value={month}
            onChange={e => handleFilterChange(year, Number(e.target.value))}
            sx={{ minWidth: 130, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}>
            {MONTH_NAMES_EN.map((name, i) => (
              <MenuItem key={i + 1} value={i + 1}>{name}</MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map(i => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                <CardContent><Skeleton height={200} /></CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : !rating ? (
        <Box sx={{ textAlign: 'center', py: 12 }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'warning.lighter', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <i className='ri-star-line' style={{ fontSize: 32, color: 'var(--mui-palette-warning-main)', opacity: 0.6 }} />
          </Box>
          <Typography variant='h6' fontWeight={600} color='text.secondary'>{rt?.emptyTitle ?? 'No Ratings Found'}</Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
            {'No performance rating available for this period'}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px',
              transition: 'box-shadow 0.2s', '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.06)' } }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
                    {monthName} {rating.year}
                  </Typography>
                  <Chip size='small' label={rating.stars}
                    sx={{ fontWeight: 600, borderRadius: '6px', bgcolor: 'warning.lighter' }} />
                </Box>
                <RatingStars stars={rating.stars} rating={rating.rating} />
                <Box sx={{ mt: 2, display: 'flex', gap: 3 }}>
                  <Box>
                    <Typography variant='caption' color='text.disabled'>{'Completed'}</Typography>
                    <Typography variant='h6' fontWeight={700}>{rating.completedTasksCount}</Typography>
                  </Box>
                  <Box>
                    <Typography variant='caption' color='text.disabled'>{'Overdue'}</Typography>
                    <Typography variant='h6' fontWeight={700} color='error.main'>{rating.overdueTasksCount}</Typography>
                  </Box>
                  <Box>
                    <Typography variant='caption' color='text.disabled'>{'Total'}</Typography>
                    <Typography variant='h6' fontWeight={700}>{rating.totalTasksCount}</Typography>
                  </Box>
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant='caption' color='text.secondary'>{'Performance'}</Typography>
                    <Typography variant='caption' fontWeight={700}>
                      {rating.completedTasksCount}/{rating.totalTasksCount}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant='determinate'
                    value={rating.totalTasksCount > 0 ? (rating.completedTasksCount / rating.totalTasksCount) * 100 : 0}
                    sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: 'warning.main' } }}
                  />
                </Box>
                <Typography variant='caption' color='text.disabled' sx={{ display: 'block', mt: 2 }}>
                  {'Calculated'}: {new Date(rating.calculatedAt).toLocaleDateString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  )
}

export default MyRatings
