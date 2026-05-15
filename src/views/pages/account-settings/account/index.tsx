// MUI Imports
import { redirect } from 'next/navigation'

import Grid from '@mui/material/Grid'

// Component Imports
import { getServerSession } from 'next-auth'

import AccountDetails from './AccountDetails'
import AccountDelete from './AccountDelete'
import UserAccountDetails from './UserAccountDetails'
import { authOptions } from '@/libs/auth'
import { getDepartments } from '@/services/departmentService'
import { getSites } from '@/services/sitesService'
import { getRoles } from '@/services/rolesService'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getUserWithId } from '@/services/userService'

const Account = async () => {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id

  if (!session || !session.user) {
    redirect('/login')
  }

  const [depsRes, sitesRes, rolesRes, employeeIdsRes, userRes] = await Promise.all([
    getDepartments(),
    getSites(),
    getRoles(),
    employeesService.getPagedEmployees({ PageSize: 1000 }),
    getUserWithId(userId)
  ])

  const sanitizedUser = userRes
    ? Object.keys(userRes).reduce((acc: any, key) => {
        acc[key] = userRes[key] === null ? '' : userRes[key]

        return acc
      }, {})
    : null

  const options = {
    departments: depsRes || [],
    sites: sitesRes || [],
    roles: rolesRes || [],
    employeesIds: employeeIdsRes?.items || []
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <UserAccountDetails options={options} userData={sanitizedUser} />
        {/*         <AccountDetails />
         */}{' '}
      </Grid>
      <Grid size={{ xs: 12 }}>
        <AccountDelete />
      </Grid>
    </Grid>
  )
}

export default Account
