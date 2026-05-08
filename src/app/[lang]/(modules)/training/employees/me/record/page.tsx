'use client'

import { useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import { Box, CircularProgress, Typography } from '@mui/material'

/** يوجّه المستخدم إلى `/training/employees/{employeeId}/record` حسب `session.user.employeeId`. */
const MyTrainingRecordRedirectPage = () => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    console.log('MyTrainingRecord Page - Status:', status)
    console.log('MyTrainingRecord Page - Session:', session)

    if (status === 'loading') {
      return
    }

    const loggedUserId = session?.user?.id
    const employeeId = session?.user?.employeeId

    console.log('MyTrainingRecord Page - IDs:', { loggedUserId, employeeId })

    if (!loggedUserId) {
      router.replace(`/${locale}/training/dashboard`)

      return
    }

    // Use employeeId if available, fallback to userId
    const targetId = employeeId || loggedUserId
    const targetPath = `/${locale}/training/employees/${targetId}/record`

    console.log('MyTrainingRecord Page - Redirecting to:', targetPath)
    router.replace(targetPath)
  }, [status, session, router, locale])

  if (status === 'unauthenticated') {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography color='text.secondary'>Sign in required</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  )
}

export default MyTrainingRecordRedirectPage
