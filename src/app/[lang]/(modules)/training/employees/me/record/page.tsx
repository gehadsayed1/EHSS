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
    if (status === 'loading') {
      return
    }

    const loggedUserId = session?.user?.id

    if (!loggedUserId) {
      router.replace(`/${locale}/training/dashboard`)

      return
    }

    router.replace(`/${locale}/training/employees/${loggedUserId}/record`)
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
