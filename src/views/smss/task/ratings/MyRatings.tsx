'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Chip from '@mui/material/Chip'

import { PERFORMANCE_RATING_CONFIG } from '@/server/queries/taskQueries'
import type { MyRatingDTO } from '@/server/queries/taskQueries'
import { useTaskTranslations } from '@/hooks/useTaskTranslations'

interface Props {
  initialRatings: MyRatingDTO[]
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

const MyRatings = ({ initialRatings }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const t = useTaskTranslations()
  const rt = t?.ratings

  const months = [
    { value: 0, label: rt?.allMonths ?? 'All Months' },
    ...(rt?.months ?? ['January','February','March','April','May','June','July','August','September','October','November','December']).map((name, i) => ({ value: i + 1, label: name }))
  ]

  const [year, setYear] = useState<number>(currentYear)
  const [month, setMonth] = useState<number>(0)
  const [ratings, setRatings] = useState<MyRatingDTO[]>(initialRatings)
  const [loading, setLoading] = useState(false)

  const handleFilterChange = async (newYear: number, newMonth: number) => {
    setYear(newYear)
    setMonth(newMonth)
    setLoading(true)

    try {
      const { fetchMyRatings } = await import('@/server/queries/taskQueries')
      const data = await fetchMyRatings({
        year: newMonth > 0 ? newYear : undefined,
        month: newMonth > 0 ? newMonth : undefined
      })
      setRatings(data)
    } catch {
      setRatings([])
    } finally {
      setLoading(false)
    }
  }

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
            {months.map(m => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
          </TextField>
        </Box>
      </Box>

      {loading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map(i => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                <CardContent><Skeleton height={120} /></CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : ratings.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 12 }}>
          <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'warning.lighter', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <i className='ri-star-line' style={{ fontSize: 32, color: 'var(--mui-palette-warning-main)', opacity: 0.6 }} />
          </Box>
          <Typography variant='h6' fontWeight={600} color='text.secondary'>{rt?.emptyTitle ?? 'No Ratings Found'}</Typography>
          <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
            {rt?.emptyHint ?? 'No completed tasks with ratings match your filters'}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {ratings.map(r => {
            const cfg = PERFORMANCE_RATING_CONFIG[r.rating as keyof typeof PERFORMANCE_RATING_CONFIG]

            return (
              <Grid key={r.taskId} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px',
                  transition: 'box-shadow 0.2s', '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.06)' } }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Typography variant='caption' fontWeight={700} sx={{ fontFamily: 'monospace', color: 'info.dark' }}>
                        {r.taskNumber}
                      </Typography>
                      <Chip size='small' label={cfg?.stars || r.ratingStars}
                        sx={{ fontWeight: 600, borderRadius: '6px', bgcolor: 'warning.lighter' }} />
                    </Box>
                    <Typography variant='body2' fontWeight={600} sx={{ mb: 0.5 }}>
                      {r.title}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1.5 }}>
                      {rt?.approvedBy ?? 'Approved by'} {r.approvedByName}
                    </Typography>
                    <Typography variant='caption' color='text.disabled'>
                      {new Date(r.approvedAt).toLocaleDateString()}
                    </Typography>
                    {r.ratingNotes && (
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                        &ldquo;{r.ratingNotes}&rdquo;
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}
    </Box>
  )
}

export default MyRatings
