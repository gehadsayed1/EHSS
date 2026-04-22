// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import RiskListTable from './RiskListTable'
import type { RiskResponse } from '@/services/riskService'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'

type Props = {
  initialData?: RiskResponse
  departments?: Department[]
  users?: User[]
  sites?: Site[]
  activities?: Activity[]
}

const RiskList = ({ initialData, departments = [], users = [], sites = [], activities = [] }: Props = {}) => {
  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <RiskListTable
          initialData={initialData}
          departments={departments}
          users={users}
          sites={sites}
          activities={activities}
        />
      </Grid>
    </Grid>
  )
}

export default RiskList
