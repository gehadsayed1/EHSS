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
import { getUserWithId } from '@/services/userService'
import { getCertificatesPaged } from '@/services/training/certificates'
import { getSessionsPaged } from '@/services/training/sessions'

const ProfileTab = dynamic(() => import('@views/pages/user-profile/profile/index'))
const TeamsTab = dynamic(() => import('@views/pages/user-profile/teams/index'))
const ProjectsTab = dynamic(() => import('@views/pages/user-profile/projects/index'))
const ConnectionsTab = dynamic(() => import('@views/pages/user-profile/connections/index'))

// Vars
const tabContentList = (data?: any): { [key: string]: ReactElement } => ({
  profile: <ProfileTab data={data?.user} />,
  certifications: (
    <UserDocuments typefor='certifications' data={data?.certifications?.items} additionalData={data?.newCertificates} />
  ),
  trainings: (
    <UserDocuments typefor='trainings' data={data?.trainings?.items} additionalData={data?.newSessionsTrainings} />
  ),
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

const ProfilePage = async ({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) => {
  // Vars
  //let data = await getProfileData()
  const session = await getServerSession(authOptions)

  if (!session?.accessToken || !session?.user?.id) {
    return <div>Unauthorized access. Please log in.</div>
  }

  const userId = session.user.id

  let data = {} as any
  const resolvedParams = await searchParams
  const certPage = Number(resolvedParams.certifications_page) || 1
  const trainingPage = Number(resolvedParams.trainings_page) || 1

  try {
    let getUser = await getUserWithId(userId)

    const employeeId = getUser?.employeeId || ''
    let certifications = { items: [] }
    let trainings = { items: [] }
    let violations = { items: [] }
    let newCertificatesRes = {}
    let newSessionsRes = {}

    if (employeeId) {
      ;[certifications, trainings, violations, newCertificatesRes as any, newSessionsRes as any] = await Promise.all([
        employeesService.getEmployeeCertifications(employeeId),
        employeesService.getEmployeeTrainings(employeeId),
        employeesService.getEmployeeViolations(employeeId),
        getCertificatesPaged({
          page: certPage,
          pageSize: 10,
          employeeId: employeeId
        }),
        getSessionsPaged({
          page: trainingPage,
          pageSize: 10,
          employeeId: '' //employeeId
        })
      ])
    }

    data = {
      user: session.user,
      certifications: certifications || [],
      newCertificates: newCertificatesRes || [],
      trainings: trainings || [],
      newSessionsTrainings: newSessionsRes || [],
      violations: violations || []
    }
    if (!data.user) return <div>Loading user data...</div>

    return <UserProfile data={data} tabContentList={tabContentList(data)} />
  } catch (error) {
    console.error('Error loading profile data:', error)

    return <div>Error loading profile data. Please try again later.</div>
  }
}

export default ProfilePage
