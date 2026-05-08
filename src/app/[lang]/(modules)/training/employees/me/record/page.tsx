'use client'

import { useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import { Box, CircularProgress, Typography } from '@mui/material'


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
