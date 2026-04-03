'use client'

import Link from 'next/link'

import { useParams } from 'next/navigation'

import { Box, Button, Stack } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

export default function CompanyProfileCardNotify() {
  const dictionary = useDictionary()
  const params = useParams()

  const { lang: locale } = params

  return (
    <Box
      sx={{
        width: '100%',
        height: 240,
        borderRadius: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1976d2 0%, #ffffff 100%)',
        boxShadow: '0 6px 12px rgb(87 129 139 / 30%)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <Box
        component='img'
        src='/images/textures/company.png'
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.3,
          zIndex: 0
        }}
      />
      <Stack spacing={3} alignItems='center'>
        <Box
          sx={{
            p: 1
          }}
        >
          <i style={{ fontSize: '80px', color: 'white' }} className='ri-profile-line'></i>
        </Box>

        <Button
          component={Link}
          href={`/${locale}/master-data-compliance-management/company-info`}
          variant='contained'
          size='large'
          sx={{
            px: 8,
            borderRadius: 6,
            fontWeight: 600,
            gap: 2
          }}
        >
          <span>{dictionary['navigation'].dashboardComps.complete_company_profile}</span>
        </Button>
      </Stack>
    </Box>
  )
}
