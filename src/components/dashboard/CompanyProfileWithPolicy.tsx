'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'

import { Avatar, Box, Button, Card, CardContent, Divider, Stack, Typography } from '@mui/material'

import ExportCompanyInfoModal from '@/components/ssmsComponents/ExportCompanyInfoModal'
import type { Company } from '@/types/smss/companyDataModule/companyInfoTypes'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

interface Props {
  company: Company | null
  latestPolicy: SafetyPolicy | null
  locale: string
  dictionary: any
}

const CompanyProfileWithPolicy = ({ company, latestPolicy, locale, dictionary }: Props) => {
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const hasCompany = !!company
  const hasValidLogo = !!company?.logoUrl && logoLoaded

  const companyName =
    locale === 'ar' ? company?.nameAr || company?.name || '-' : company?.name || company?.nameAr || '-'

  const policyHref = latestPolicy?.id
    ? `/${locale}/master-data-compliance-management/safety-policy/${latestPolicy.id}`
    : `/${locale}/master-data-compliance-management/safety-policy`

  const printLabel = dictionary?.shared?.Print || 'Print'
  const companyProfileTitle = dictionary?.module_1?.companyInfo?.title || 'Company Profile'
  const safetyPolicyTitle = dictionary?.module_1?.safetyPolicy?.title || 'Safety Policy'

  const logoUrl = company?.logoUrl ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${company.logoUrl}` : null

  useEffect(() => {
    if (!logoUrl) {
      setLogoLoaded(false)

      return
    }

    const img = new Image()

    img.onload = () => setLogoLoaded(true)
    img.onerror = () => setLogoLoaded(false)
    img.src = logoUrl
  }, [logoUrl])

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        minHeight: 140,
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 32px rgb(16 24 40 / 8%)' },
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: 'primary.main'
        }
      }}
    >
      {logoUrl && (
        <img
          src={logoUrl}
          alt=''
          aria-hidden='true'
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
        />
      )}
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 }, pt: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' alignItems='start' spacing={3}>
          <Stack direction='row' alignItems='center' spacing={3} flex={1}>
            <Avatar
              src={hasValidLogo && logoUrl ? logoUrl : undefined}
              alt={companyName}
              sx={{
                width: 96,
                height: 96,
                bgcolor: 'transparent',
                border: ' primary.main',
                fontSize: 32,
                borderRadius: '50%',

                '& img': {
                  objectFit: 'contain'
                }
              }}
            >
              {companyName?.charAt(0)}
            </Avatar>

            <Box>
              <Typography variant='h5' fontWeight={700} lineHeight={1.1}>
                {companyName}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mt: 0.75 }}>
                {company?.email || '-'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {company?.phoneNumber || '-'}
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={1} className='no-print'>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '8px' }}>
              <Button
                onClick={() => setPrintOpen(true)}
                variant='outlined'
                startIcon={<i className='ri-printer-line' />}
              >
                {printLabel}
              </Button>
              <Button
                component={Link}
                href={`/${locale}/master-data-compliance-management/company-info`}
                variant='contained'
              >
                {dictionary?.module_1?.companyInfo?.companyInformation || 'Company Info'}
              </Button>
            </Box>
            <Divider sx={{ my: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
              <Button
                component={Link}
                href={policyHref}
                variant='contained'
                color='secondary'
                size='medium'
                disabled={!latestPolicy?.id}
                sx={{ fontWeight: 600, borderRadius: '50px', width: '100%' }}
              >
                {safetyPolicyTitle}
              </Button>
            </Box>
          </Stack>
        </Stack>

        {(!hasCompany || !company?.name) && (
          <Box mt={3}>
            <Typography variant='body2' color='text.secondary'>
              {dictionary?.module_1?.companyInfo?.noCompanyData || 'No company profile data found yet.'}
            </Typography>
            <Box className='no-print'>
              <Button
                component={Link}
                href={`/${locale}/master-data-compliance-management/company-info`}
                variant='outlined'
                size='small'
                sx={{ mt: 2 }}
              >
                {dictionary?.module_1?.companyInfo?.companyInformation || 'Company Information'}
              </Button>
            </Box>
          </Box>
        )}
      </CardContent>

      <ExportCompanyInfoModal
        open={printOpen}
        setOpen={setPrintOpen}
        data={company}
        isRtl={locale === 'ar'}
        logoSrc={logoUrl ?? undefined}
        title={companyProfileTitle}
      />
    </Card>
  )
}

export default CompanyProfileWithPolicy
