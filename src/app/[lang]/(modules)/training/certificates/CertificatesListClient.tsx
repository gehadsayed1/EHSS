'use client'

import dynamic from 'next/dynamic'

import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

/** Client-only subtree: avoids hydration mismatches when extensions inject attrs before hydrate. */
const CertificatesList = dynamic(() => import('@/views/modules/training/certificates/CertificatesList'), {
  ssr: false,
  loading: () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
      <CircularProgress />
    </Box>
  )
})

const CertificatesListClient = () => {
  return <CertificatesList />
}

export default CertificatesListClient
