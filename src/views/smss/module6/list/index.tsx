// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import RiskListTable from './RiskListTable'
import type { RiskResponse } from '@/services/riskService'

type Props = {
  initialData?: RiskResponse
}

const RiskList = ({ initialData }: Props = {}) => {
  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <RiskListTable initialData={initialData} />
      </Grid>
    </Grid>
  )
}

export default RiskList
