'use client'

import { useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import { Box, CircularProgress, Typography } from '@mui/material'

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'


const MyTrainingRecordRedirectPage = () => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') {
      return
    }

    const loggedUserId = session?.user?.id
    const employeeId = session?.user?.employeeId

    if (!loggedUserId) {
      router.replace(`/${locale}/training/dashboard`)

      return
    }

    // Use employeeId if available, fallback to userId
    const targetId = employeeId || loggedUserId
    const targetPath = `/${locale}/training/employees/${targetId}/record`

    router.replace(targetPath)
  }, [status, session, router, locale])

  if (status === 'unauthenticated') {
    return (
      <RouteGuard permission={PERMISSIONS.TRAINING_ATTENDANCE.VIEW}>
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Typography color='text.secondary'>Sign in required</Typography>
        </Box>
      </RouteGuard>
    )
  }

  return (
    <RouteGuard permission={PERMISSIONS.TRAINING_ATTENDANCE.VIEW}>
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    </RouteGuard>
  )
}

export default MyTrainingRecordRedirectPage
