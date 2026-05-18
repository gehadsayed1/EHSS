'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement, SyntheticEvent } from 'react'

// MUI Imports
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import Grid from '@mui/material/Grid'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'

// Type Imports
import { useSelector } from 'react-redux'

import { Box, Typography } from '@mui/material'

import type { Data } from '@/types/pages/profileTypes'

// Component Imports
import UserProfileHeader from './UserProfileHeader'
import CustomTabList from '@core/components/mui/TabList'
import { useDictionary } from '@/contexts/DictionaryContext'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'

const UserProfile = ({ tabContentList, data }: { tabContentList: { [key: string]: ReactElement }; data?: Data }) => {
  const dictionary = useDictionary()
  const user = useSelector(selectCurrentUser)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // States
  const currentTabFromUrl = searchParams.get('tab') || 'profile'
  const [activeTab, setActiveTab] = useState<string>(currentTabFromUrl)

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
    const params = new URLSearchParams(searchParams.toString())

    params.delete('certifications_page')
    params.delete('trainings_page')

    params.set('tab', value)

    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        {user ? (
          <UserProfileHeader data={data?.profileHeader} user={user} />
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
              {dictionary['shared'].Loading}
            </Typography>
          </Box>
        )}
      </Grid>
      {activeTab === undefined ? null : (
        <Grid size={{ xs: 12 }} className='flex flex-col gap-6'>
          <TabContext value={activeTab}>
            <CustomTabList onChange={handleChange} variant='scrollable' pill='true'>
              <Tab
                label={
                  <div className='flex items-center gap-1.5'>
                    <i className='ri-user-3-line text-lg' />
                    {dictionary.shared.profile}
                  </div>
                }
                value='profile'
              />
              {/* Certifications - أخضر */}
              <Tab
                label={
                  <div className='flex items-center gap-1.5 '>
                    <i className='ri-medal-line text-lg ' />
                    {dictionary.module_1.employees.certifications}
                  </div>
                }
                value='certifications'
              />

              {/* Trainings - أزرق */}
              <Tab
                label={
                  <div className='flex items-center gap-1.5 '>
                    <i className='ri-book-open-line text-lg ' />
                    {dictionary.module_1.employees.trainigs}
                  </div>
                }
                value='trainings'
              />

              {/* Violations - أحمر */}
              <Tab
                label={
                  <div className='flex items-center gap-1.5 '>
                    <i className='ri-error-warning-line text-lg ' />
                    {dictionary.module_1.employees.violations}
                  </div>
                }
                value='violations'
              />
            </CustomTabList>

            <TabPanel value={activeTab} className='p-0'>
              {tabContentList[activeTab]}
            </TabPanel>
          </TabContext>
        </Grid>
      )}
    </Grid>
  )
}

export default UserProfile
