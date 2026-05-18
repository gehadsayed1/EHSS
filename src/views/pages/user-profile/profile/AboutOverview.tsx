'use client'

// MUI Imports

import { useParams } from 'next/navigation'

import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import { useSelector } from 'react-redux'

import { Box } from '@mui/material'

import type { ProfileTeamsType, ProfileCommonType, ProfileTabType } from '@/types/pages/profileTypes'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'
import { useDictionary } from '@/contexts/DictionaryContext'

const renderListdef = (list: ProfileCommonType[]) => {
  return (
    list.length > 0 &&
    list.map((item, index) => {
      return (
        <div key={index} className='flex items-center gap-2'>
          <i className={classnames(item.icon, 'text-textSecondary')} />
          <div className='flex items-center flex-wrap gap-2'>
            <Typography className='font-medium'>
              {`${item.property.charAt(0).toUpperCase() + item.property.slice(1)}:`}
            </Typography>
            <Typography>{item.value.charAt(0).toUpperCase() + item.value.slice(1)}</Typography>
          </div>
        </div>
      )
    })
  )
}

const renderTeams = (teams: ProfileTeamsType[]) => {
  return (
    teams.length > 0 &&
    teams.map((item, index) => {
      return (
        <div key={index} className='flex items-center flex-wrap gap-2'>
          <Typography className='font-medium'>
            {item.property.charAt(0).toUpperCase() + item.property.slice(1)}
          </Typography>
          <Typography>{item.value.charAt(0).toUpperCase() + item.value.slice(1)}</Typography>
        </div>
      )
    })
  )
}

const renderList = (list: ProfileCommonType[], locale: string) => {
  return (
    list.length > 0 &&
    list.map((item, index) => {
      // تنسيق النص: كابيتال للإنجليزي، وعادي للعربي
      const formatText = (text: string) => {
        if (!text) return '--'

        return locale === 'en' ? text.charAt(0).toUpperCase() + text.slice(1) : text
      }

      return (
        <div key={index} className='flex items-center gap-2 mb-3'>
          {/* الأيقونة */}
          <i className={classnames(item.icon, 'text-textSecondary', 'text-[20px]')} />

          <div className='flex items-center flex-wrap gap-1'>
            <Typography className='font-bold'>{`${item.property}:`}</Typography>
            <Typography>{formatText(item.value)}</Typography>
          </div>
        </div>
      )
    })
  )
}

const AboutOverview = ({ data }: { data?: ProfileTabType }) => {
  const user = useSelector(selectCurrentUser)
  const dictionary = useDictionary()
  const params = useParams()
  const { lang: locale } = params

  const fallbackUser = {
    fullName: '-- Guest User',
    fullNameAr: 'مستخدم زائر--',
    jobTitle: '--Software Developer',
    jobTitleAr: 'مطور برمجيات--',
    siteName: '--Main Branch',
    siteNameAr: 'الفرع الرئيسي--',
    departmentName: '--IT Department',
    departmentNameAr: 'قسم تكنولوجيا المعلومات--',
    gender: '--Male',
    roles: ['Admin--', 'SafetyManager--']
  }

  const userData = user || fallbackUser

  const aboutList: ProfileCommonType[] = [
    {
      property: locale === 'ar' ? 'الوظيفة' : 'Job Title',
      value: locale === 'ar' ? userData.jobTitleAr : userData.jobTitle,
      icon: 'ri-briefcase-line'
    },
    {
      property: locale === 'ar' ? 'الموقع' : 'Site',
      value: locale === 'ar' ? userData.siteNameAr : userData.siteName,
      icon: 'ri-map-pin-line'
    },
    {
      property: locale === 'ar' ? 'القسم' : 'Department',
      value: locale === 'ar' ? userData.departmentNameAr : userData.departmentName,
      icon: 'ri-building-line'
    },
    {
      property: locale === 'ar' ? 'الأدوار' : 'Roles',
      value: Array.isArray(userData.roles) ? userData.roles.join(', ') : userData.roles,
      icon: 'ri-shield-user-line'
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardContent className='flex flex-col gap-6'>
            <div className='flex flex-col gap-4'>
              <Typography variant='caption' className='uppercase'>
                {locale == 'ar' ? 'معلومات المستخدم' : 'About'}
              </Typography>
              {/* {data?.about && renderList(data?.about)} */}
              {user ? (
                renderList(aboutList, locale as string)
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    justifyContent: 'center',
                    minHeight: '200px'
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      border: '3px solid',
                      borderColor: 'primary.main',
                      borderTopColor: 'transparent',
                      animation: 'spin 0.8s linear infinite',
                      '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                    }}
                  />
                  <Typography variant='body2' color='text.secondary'>
                    {dictionary['shared'].Loading} {/* تأكد أن dictionary معرفة ومتاحة في هذا الملف */}
                  </Typography>
                </Box>
              )}
            </div>
            {/* <div className='flex flex-col gap-4'>
              <Typography variant='caption' className='uppercase'>
                Contacts
              </Typography>
              {data?.contacts && renderList(data?.contacts)}
            </div>
            <div className='flex flex-col gap-4'>
              <Typography variant='caption' className='uppercase'>
                Teams
              </Typography>
              {data?.teams && renderTeams(data?.teams)}
            </div> */}
          </CardContent>
        </Card>
      </Grid>
      {/* <Grid size={{ xs: 12 }}>
        <Card>
          <CardContent>
            <div className='flex flex-col gap-4'>
              <Typography variant='caption' className='uppercase'>
                Overview
              </Typography>
              {data?.overview && renderList(data?.overview)}
            </div>
          </CardContent>
        </Card>
      </Grid> */}
    </Grid>
  )
}

export default AboutOverview
