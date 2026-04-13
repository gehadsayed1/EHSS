// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import RiskListTable from './RiskListTable'

const RiskList = () => {
  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <RiskListTable />
      </Grid>
    </Grid>
  )
}

export default RiskList
