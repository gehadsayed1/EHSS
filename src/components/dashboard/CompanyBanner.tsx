'use client'

import { useState } from 'react'

import Link from 'next/link'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'

import { useDictionary } from '@/contexts/DictionaryContext'
import CompanyInfoModal from '@/components/ssmsComponents/CompanyInfoModal'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

interface Props {
  company: CompanyInfo | null
  lang: string
  latestPolicy?: SafetyPolicy | null
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''

const CompanyBanner = ({ company, lang, latestPolicy }: Props) => {
  const [openCompanyModal, setOpenCompanyModal] = useState(false)
  const d = useDictionary()
  const isRtl = lang === 'ar'
  const isAr = lang === 'ar'
  const name = isRtl ? company?.nameAr || company?.name : company?.name || company?.nameAr
  const address = isRtl ? company?.addressAr || company?.address : company?.address || company?.addressAr

  const activity = isRtl
    ? company?.activityNameAr || company?.activityName
    : company?.activityName || company?.activityNameAr

  const city = isRtl ? company?.cityNameAr || company?.cityName : company?.cityName || company?.cityNameAr

  const policyHref = latestPolicy?.id
    ? `/${lang}/master-data-compliance-management/safety-policy/${latestPolicy.id}`
    : `/${lang}/master-data-compliance-management/safety-policy`

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 32px rgb(16 24 40 / 8%)' },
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
      <CardContent sx={{ p: { xs: 3, md: 4 }, '&:last-child': { pb: { xs: 3, md: 4 } }, pt: 4.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Avatar
            onClick={() => setOpenCompanyModal(true)}
            sx={{
              cursor: 'pointer',
              width: 68,
              height: 68,
              borderRadius: '14px',
              bgcolor: 'action.hover',
              fontSize: 32,
              color: 'primary.main',
              border: '1px solid',
              borderColor: 'divider',
              '& img': { objectFit: 'cover', width: '100%', height: '100%' }
            }}
          >
            {company?.logoUrl ? (
              <Box
                component='img'
                src={`${API_BASE}${company.logoUrl}`}
                alt=''
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : company?.logo ? (
              <Box
                component='img'
                src={company.logo}
                alt=''
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <i className='ri-building-2-line' />
            )}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant='h3' fontWeight={isAr ? 900 : 800} sx={{ color: 'text.primary', lineHeight: 1.2, fontSize: isAr ? '2rem' : undefined }}>
              {name || (isRtl ? 'لوحة المعلومات' : 'Dashboard')}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5, fontWeight: isAr ? 600 : 400, fontSize: isAr ? '0.95rem' : undefined }}>
              {activity || ''}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', maxWidth: 400 }}>
            {(company?.totalEmployees ?? company?.employeeCount) ? (
              <Chip
                icon={<i className='ri-group-line' style={{ fontSize: 14 }} />}
                label={`${company?.totalEmployees ?? company?.employeeCount} ${isRtl ? 'موظف' : 'Employees'}`}
                size='small'
                variant='outlined'
              />
            ) : null}
            {company?.commercialRegister ? (
              <Chip
                icon={<i className='ri-file-list-3-line' style={{ fontSize: 14 }} />}
                label={`CR: ${company.commercialRegister}`}
                size='small'
                variant='outlined'
              />
            ) : null}
            {company?.taxNumber ? (
              <Chip
                icon={<i className='ri-percent-line' style={{ fontSize: 14 }} />}
                label={`VAT: ${company.taxNumber}`}
                size='small'
                variant='outlined'
              />
            ) : null}
            {company?.industrialLicense ? (
              <Chip
                icon={<i className='ri-file-text-line' style={{ fontSize: 14 }} />}
                label={company.industrialLicense}
                size='small'
                variant='outlined'
              />
            ) : null}
            {city ? (
              <Chip
                icon={<i className='ri-map-pin-line' style={{ fontSize: 14 }} />}
                label={city}
                size='small'
                variant='outlined'
              />
            ) : null}
            {address && !city ? (
              <Chip
                icon={<i className='ri-map-pin-line' style={{ fontSize: 14 }} />}
                label={address}
                size='small'
                variant='outlined'
                sx={{ maxWidth: 200 }}
              />
            ) : null}
            {(company?.phoneNumber ?? company?.phone) ? (
              <Chip
                icon={<i className='ri-phone-line' style={{ fontSize: 14 }} />}
                label={company?.phoneNumber ?? company?.phone}
                size='small'
                variant='outlined'
              />
            ) : null}
            {company?.website ? (
              <Chip
                icon={<i className='ri-global-line' style={{ fontSize: 14 }} />}
                label={company.website.replace(/^https?:\/\//, '')}
                size='small'
                variant='outlined'
              />
            ) : null}
          </Box>
        </Box>

        <Box className='no-print' sx={{ display: 'flex', gap: 2, mt: 2.5, flexWrap: 'wrap' }}>
          <Button
            variant='contained'
            size='small'
            onClick={() => setOpenCompanyModal(true)}
            startIcon={<i className='ri-building-4-line' />}
            sx={{ borderRadius: '10px', fontWeight: 600, px: 3 }}
          >
            {(d as any)?.module_1?.companyInfo?.companyInformation ?? 'Company Info'}
            </Button>
            <Button
              variant='outlined'
              size='small'
              component={Link}
              href={policyHref}
              startIcon={<i className='ri-shield-check-line' />}
              disabled={!latestPolicy?.id}
              sx={{ borderRadius: '10px', fontWeight: 600, px: 3 }}
            >
              {(d as any)?.module_1?.safetyPolicy?.title ?? 'Safety Policy'}
            </Button>
        </Box>
      </CardContent>

      <CompanyInfoModal open={openCompanyModal} setOpen={setOpenCompanyModal} data={company} lang={lang} />
    </Card>
  )
}

export default CompanyBanner
