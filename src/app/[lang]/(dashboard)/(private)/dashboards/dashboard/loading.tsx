import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Skeleton from '@mui/material/Skeleton'

const DashboardLoading = () => (
  <Box sx={{ p: { xs: 2, md: 3 } }}>
    <Grid container spacing={6}>
      {[1, 2, 3, 4, 5, 6, 7].map(i => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ height: 4, bgcolor: 'primary.main', opacity: 0.3 }} />
            <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Skeleton variant='rounded' width={50} height={50} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant='text' width='60%' />
                  <Skeleton variant='text' width='40%' />
                </Box>
              </Box>
              <Skeleton variant='rounded' width='100%' height={80} sx={{ mb: 2 }} />
              <Skeleton variant='text' width='80%' />
              <Skeleton variant='text' width='50%' />
              <Skeleton variant='rounded' width='100%' height={8} sx={{ mt: 2 }} />
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  </Box>
)

export default DashboardLoading
