import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

const DashboardLoading = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
    <CircularProgress size={48} />
  </Box>
)

export default DashboardLoading
