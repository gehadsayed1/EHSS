'use client'

import { useRouter, useParams } from 'next/navigation'

import { Box, Typography } from '@mui/material'

import { RouteGuard } from '@/features/permissions/components/RouteGuard'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import JSAForm from '@/views/smss/module6/jsa/JSAForm'
import type { JSAResponse } from '@/services/jsaService'

const CreateJSAPage = () => {
  const router = useRouter()
  const { lang: locale } = useParams()

  const handleSuccess = (jsa: JSAResponse) => {
    router.push(`/${locale}/risk-management/job-risk-analysis/${jsa.id}`)
  }

  const handleCancel = () => {
    router.push(`/${locale}/risk-management/job-risk-analysis`)
  }

  return (
    <RouteGuard permission={PERMISSIONS.JSA.VIEW}>
      <Box>
        <Typography variant='h5' fontWeight={700} sx={{ mb: 3 }}>
          Create Job Safety Analysis
        </Typography>
        <JSAForm onSuccess={handleSuccess} onCancel={handleCancel} useWizard />
      </Box>
    </RouteGuard>
  )
}

export default CreateJSAPage
