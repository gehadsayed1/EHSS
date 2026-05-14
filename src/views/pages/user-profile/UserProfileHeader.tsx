// MUI Imports
import { useParams } from 'next/navigation'

import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

// Third-party Imports
import classnames from 'classnames'

// Type Imports
import { useSession } from 'next-auth/react'

import { useSelector } from 'react-redux'

import { Chip } from '@mui/material'

import type { ProfileHeaderType } from '@/types/pages/profileTypes'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'

const UserProfileHeader = ({ data }: { data?: ProfileHeaderType }) => {
  const { data: session } = useSession()

  const { lang: locale } = useParams()

  const user = useSelector(selectCurrentUser)?.user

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

  const displayUser = user || fallbackUser
  const userRoles = displayUser.roles && displayUser.roles.length > 0 ? displayUser.roles : fallbackUser.roles

  return (
    <Card>
      <CardMedia image={data?.coverImg || '/images/pages/profile-banner.png'} className='bs-[250px]' />
      <CardContent className='flex gap-6 justify-center flex-col items-center md:items-end md:flex-row !pt-0 md:justify-start'>
        <div className='flex rounded-bs-md mbs-[-45px] border-[5px] border-backgroundPaper bg-backgroundPaper'>
          <img
            height={120}
            width={120}
            src={data?.profileImg || '/images/avatars/1.png'}
            className='rounded'
            alt='Profile Background'
          />
        </div>
        <div className='flex is-full justify-center  flex-col items-center sm:flex-row sm:justify-between sm:items-end gap-5'>
          <div className='flex flex-col items-center sm:items-start gap-2'>
            <Typography variant='h4'>
              {locale === 'ar'
                ? displayUser.fullNameAr || fallbackUser.fullNameAr
                : displayUser.fullName || fallbackUser.fullName}
            </Typography>

            <div className='flex flex-wrap gap-3 justify-center items-center sm:justify-normal'>
              <div className='flex items-center gap-2'>
                <i className='ri-briefcase-line text-textSecondary' />
                <Typography className='font-medium'>
                  {locale === 'ar'
                    ? displayUser.jobTitleAr || fallbackUser.jobTitleAr
                    : displayUser.jobTitle || fallbackUser.jobTitle}
                </Typography>
              </div>

              <div className='flex items-center gap-2'>
                <i className='ri-map-pin-2-line text-textSecondary' />
                <Typography className='font-medium'>
                  {locale === 'ar'
                    ? displayUser.siteNameAr || fallbackUser.siteNameAr
                    : displayUser.siteName || fallbackUser.siteName}
                </Typography>
              </div>

              <div className='flex items-center gap-2'>
                <i className='ri-building-line text-textSecondary' />
                <Typography className='font-medium'>
                  {locale === 'ar'
                    ? displayUser.departmentNameAr || fallbackUser.departmentNameAr
                    : displayUser.departmentName || fallbackUser.departmentName}
                </Typography>
              </div>

              <div className='flex items-center gap-2'>
                <i
                  className={
                    (displayUser.gender === 'Female' ? 'ri-women-line' : 'ri-men-line') + ' text-textSecondary'
                  }
                />
                <Typography className='font-medium'>
                  {locale === 'ar' ? (displayUser.gender === 'Female' ? 'أنثى' : 'ذكر') : displayUser.gender || 'Male'}
                </Typography>
              </div>
              <div className='flex flex-wrap gap-2 justify-center sm:justify-start'>
                {userRoles.map((role: string, index: number) => (
                  <Chip
                    key={index}
                    label={role}
                    size='small'
                    variant='tonal'
                    color='primary'
                    icon={<i className='ri-shield-user-line' />}
                    sx={{
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                      '& .MuiChip-icon': {
                        fontSize: '1rem'
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          {/* <Button variant='contained' className='flex gap-2'>
            <i className='ri-user-follow-line text-base'></i>
            <span>Connected</span>
          </Button> */}
        </div>
      </CardContent>
    </Card>
  )
}

export default UserProfileHeader
