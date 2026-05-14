'use client'

// React Imports
import { useState } from 'react'
import type { ReactElement, SyntheticEvent } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'

// Type Imports
import type { Data } from '@/types/pages/profileTypes'

// Component Imports
import UserProfileHeader from './UserProfileHeader'
import CustomTabList from '@core/components/mui/TabList'
import { useDictionary } from '@/contexts/DictionaryContext'

const UserProfile = ({ tabContentList, data }: { tabContentList: { [key: string]: ReactElement }; data?: Data }) => {
  const dictionary = useDictionary()

  // States
  const [activeTab, setActiveTab] = useState('profile')

  const handleChange = (event: SyntheticEvent, value: string) => {
    setActiveTab(value)
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <UserProfileHeader data={data?.profileHeader} />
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
