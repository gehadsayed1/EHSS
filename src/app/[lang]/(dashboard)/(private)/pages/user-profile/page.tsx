// React Imports
import type { ReactElement } from 'react'

// Next Imports
import dynamic from 'next/dynamic'

// Type Imports
import { getServerSession } from 'next-auth'

import type { Data } from '@/types/pages/profileTypes'

// Component Imports
import UserProfile from '@views/pages/user-profile'

// Data Imports
import { getProfileData } from '@/app/server/actions'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { authOptions } from '@/libs/auth'
import UserDocuments from '@/views/pages/user-profile/profile/UserDocuments'

const ProfileTab = dynamic(() => import('@views/pages/user-profile/profile/index'))
const TeamsTab = dynamic(() => import('@views/pages/user-profile/teams/index'))
const ProjectsTab = dynamic(() => import('@views/pages/user-profile/projects/index'))
const ConnectionsTab = dynamic(() => import('@views/pages/user-profile/connections/index'))

// Vars
const tabContentList = (data?: any): { [key: string]: ReactElement } => ({
  profile: <ProfileTab data={data?.user} />,
  certifications: <UserDocuments typefor='certifications' data={data?.certifications?.items} />,
  trainings: <UserDocuments typefor='trainings' data={data?.trainings?.items} />,
  violations: <UserDocuments typefor='violations' data={data?.violations?.items} />

  //teams: <TeamsTab data={data?.users.teams} />,

  //connections: <ConnectionsTab data={data?.users.connections} />
})

/**
 * ! If you need data using an API call, uncomment the below API code, update the `process.env.API_URL` variable in the
 * ! `.env` file found at root of your project and also update the API endpoints like `/pages/profile` in below example.
 * ! Also, remove the above server action import and the action itself from the `src/app/server/actions.ts` file to clean up unused code
 * ! because we've used the server action for getting our static data.
 */

/* const getProfileData = async () => {
  // Vars
  const res = await fetch(`${process.env.API_URL}/pages/profile`)

  if (!res.ok) {
    throw new Error('Failed to fetch profileData')
  }

  return res.json()
} */

const ProfilePage = async () => {
  // Vars
  //let data = await getProfileData()
  const session = await getServerSession(authOptions)

  if (!session?.accessToken || !session?.user?.id) {
    return <div>Unauthorized access. Please log in.</div>
  }

  const userId = session.user.id
  let data = {} as any

  try {
    const [certifications, trainings, violations] = await Promise.all([
      employeesService.getEmployeeCertifications(userId),
      employeesService.getEmployeeTrainings(userId),
      employeesService.getEmployeeViolations(userId)
    ])

    data = {
      user: session.user,
      certifications: certifications || [],
      trainings: trainings || [],
      violations: violations || []
    }
    console.log(data)
    if (!data.user) return <div>Loading user data...</div>

    return <UserProfile data={data} tabContentList={tabContentList(data)} />
  } catch (error) {
    console.error('Error loading profile data:', error)

    return <div>Error loading profile data. Please try again later.</div>
  }
}

export default ProfilePage
