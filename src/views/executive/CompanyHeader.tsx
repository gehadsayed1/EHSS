'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'

import { useDictionary } from '@/contexts/DictionaryContext'
import type { CompanyInfo } from '@/server/queries/companyQueries'

interface CompanyHeaderProps {
  company: CompanyInfo | null
  lang: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''

const CompanyHeader = ({ company, lang }: CompanyHeaderProps) => {
  const d = useDictionary()
  const ed = d['executiveDashboard']
  const isRtl = lang === 'ar'
  const isAr = lang === 'ar'
  const name = isRtl ? company?.nameAr || company?.name : company?.name || company?.nameAr
  const address = isRtl ? company?.addressAr || company?.address : company?.address || company?.addressAr
  const activity = isRtl
    ? company?.activityNameAr || company?.activityName
    : company?.activityName || company?.activityNameAr
  const city = isRtl ? company?.cityNameAr || company?.cityName : company?.cityName || company?.cityNameAr

  return (
    <Box
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: '14px',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, var(--mui-palette-primary-main) 0%, var(--mui-palette-primary-dark) 100%)'
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -40,
          right: -40,
          width: 220,
          height: 220,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.06)',
          pointerEvents: 'none'
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -50,
          right: 120,
          width: 160,
          height: 160,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.04)',
          pointerEvents: 'none'
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: 20,
          right: 240,
          width: 90,
          height: 90,
          borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.05)',
          pointerEvents: 'none'
        }}
      />
      <Box sx={{ position: 'absolute', top: 0, left: 0, opacity: 0.06, pointerEvents: 'none' }}>
        <i className='ri-bar-chart-box-line' style={{ fontSize: 200, color: '#fff' }} />
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Avatar
            sx={{
              width: 68,
              height: 68,
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              fontSize: 32,
              color: '#fff'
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
            <Typography
              variant='overline'
              sx={{ color: 'rgba(255,255,255,0.65)', letterSpacing: 3, fontSize: isAr ? '0.85rem' : '0.78rem', fontWeight: isAr ? 700 : 400 }}
            >
              {ed?.companyHeader?.systemName ??
                (isRtl ? 'نظام إدارة السلامة والأمن' : 'Safety & Security Management System')}
            </Typography>
            <Typography variant='h3' fontWeight={isAr ? 900 : 800} sx={{ color: '#fff', lineHeight: 1.2, fontSize: isAr ? '2rem' : undefined }}>
              {name || 'Executive Dashboard'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'rgba(255,255,255,0.75)', mt: 0.5, fontWeight: isAr ? 600 : 400, fontSize: isAr ? '0.95rem' : undefined }}>
              {activity || (ed?.sections?.knowledgeReports?.subtitle ?? '')}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', maxWidth: 400 }}>
            {(company?.totalEmployees ?? company?.employeeCount) ? (
              <Chip
                icon={<i className='ri-group-line' style={{ fontSize: 14 }} />}
                label={`${company?.totalEmployees ?? company?.employeeCount} ${ed?.companyHeader?.employees ?? (isRtl ? 'موظف' : 'Employees')}`}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
            {company?.commercialRegister ? (
              <Chip
                icon={<i className='ri-file-list-3-line' style={{ fontSize: 14 }} />}
                label={`CR: ${company.commercialRegister}`}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
            {company?.taxNumber ? (
              <Chip
                icon={<i className='ri-percent-line' style={{ fontSize: 14 }} />}
                label={`VAT: ${company.taxNumber}`}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
            {city ? (
              <Chip
                icon={<i className='ri-map-pin-line' style={{ fontSize: 14 }} />}
                label={city}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
            {address && !city ? (
              <Chip
                icon={<i className='ri-map-pin-line' style={{ fontSize: 14 }} />}
                label={address}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)',
                  maxWidth: 200
                }}
              />
            ) : null}
            {(company?.phoneNumber ?? company?.phone) ? (
              <Chip
                icon={<i className='ri-phone-line' style={{ fontSize: 14 }} />}
                label={company?.phoneNumber ?? company?.phone}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
            {company?.website ? (
              <Chip
                icon={<i className='ri-global-line' style={{ fontSize: 14 }} />}
                label={company.website.replace(/^https?:\/\//, '')}
                size='small'
                sx={{
                  bgcolor: 'rgba(255,255,255,0.12)',
                  color: '#fff',
                  fontWeight: 600,
                  height: 26,
                  backdropFilter: 'blur(4px)'
                }}
              />
            ) : null}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default CompanyHeader
