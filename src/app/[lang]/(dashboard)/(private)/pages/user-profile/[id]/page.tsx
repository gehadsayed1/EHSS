import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'
import { getUserWithId } from '@/services/userService'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getCertificatesPaged } from '@/services/training/certificates'
import { getSessionsPaged } from '@/services/training/sessions'
import UserProfile from '@/views/pages/user-profile'
import { tabContentList } from '../page'

interface ProfilePageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const ProfilePage = async ({ params, searchParams }: ProfilePageProps) => {
  const session = await getServerSession(authOptions)

  if (!session?.accessToken || !session?.user?.id) {
    return <div className='p-5 text-center text-error'>Unauthorized access. Please log in.</div>
  }

  const resolvedParams = await params
  const resolvedSearchParams = await searchParams

  const targetUserId = resolvedParams.id

  const certPage = Number(resolvedSearchParams.certifications_page) || 1
  const trainingPage = Number(resolvedSearchParams.trainings_page) || 1

  let data = {} as any

  try {
    let getUser = await getUserWithId(targetUserId)

    if (!getUser) {
      return <div className='p-5 text-center'>User not found.</div>
    }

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
          employeeId: employeeId
        })
      ])
    }

    data = {
      user: getUser,
      certifications: certifications || [],
      newCertificates: newCertificatesRes || [],
      trainings: trainings || [],
      newSessionsTrainings: newSessionsRes || [],
      violations: violations || []
    }

    if (!data.user) return <div className='p-5 text-center'>Loading user data...</div>

    return <UserProfile data={data} tabContentList={tabContentList(data)} />
  } catch (error) {
    console.error('Error loading profile data:', error)

    return <div className='p-5 text-center text-error'>Error loading profile data. Please try again later.</div>
  }
}

export default ProfilePage
