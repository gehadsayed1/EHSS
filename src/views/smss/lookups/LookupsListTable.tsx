'use client'

/**
 * LookupsListTable — main container for the Lookups module.
 *
 * Renders a tabbed interface with three tabs:
 *   - Activities
 *   - Cities
 *   - Regions
 *
 * Each tab has its own ListTable sub-component that owns its own state.
 */

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Box, Tab, Tabs, Typography } from '@mui/material'
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import type {
  ActivityListResponse,
  RegionListResponse,
  CityListResponse,
  RegionDataType,
  ActivityListItemDTO,
  CityListItemDTO
} from '@/services/lookupService'
import ActivitiesListTable from './ActivitiesListTable'
import RegionsListTable from './RegionsListTable'
import CitiesListTable from './CitiesListTable'

type Props = {
  initialActivities?: ActivityListResponse
  initialRegions?: RegionListResponse
  initialCities?: CityListResponse
  allRegions?: RegionDataType[]
  allCities?: CityListItemDTO[]
  allActivities?: ActivityListItemDTO[]
  defaultTab?: string
}

const LookupsListTable = ({
  initialActivities,
  initialRegions,
  initialCities,
  allRegions = [],
  allCities = [],
  allActivities = [],
  defaultTab = 'activities'
}: Props) => {
  const t = useLookupsTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [activeTab, setActiveTab] = useState(() => {
    const tab = searchParams.get('tab')
    return tab && ['activities', 'regions', 'cities'].includes(tab) ? tab : defaultTab
  })

  const handleTabChange = (_: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
    // Update URL with new tab, clear other filters
    const params = new URLSearchParams()
    params.set('tab', newValue)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: 'primary.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            mt: 0.25
          }}
        >
          <i className='ri-database-2-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
        </Box>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.page?.title ?? 'Lookup Management'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.page?.subtitle ?? 'Manage activities, cities, and regions'}
          </Typography>
        </Box>
      </Box>

      {/* Tabs */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: '14px',
          border: '1px solid',
          borderColor: 'divider',
          px: 2
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              minHeight: 48
            },
            '& .Mui-selected': { color: 'primary.main !important' },
            '& .MuiTabs-indicator': { bgcolor: 'primary.main' }
          }}
        >
          <Tab
            value='activities'
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className='ri-run-line' style={{ fontSize: 16 }} />
                {t?.tabs?.activities ?? 'Activities'}
              </Box>
            }
          />
          <Tab
            value='regions'
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className='ri-map-2-line' style={{ fontSize: 16 }} />
                {t?.tabs?.regions ?? 'Regions'}
              </Box>
            }
          />
          <Tab
            value='cities'
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className='ri-building-4-line' style={{ fontSize: 16 }} />
                {t?.tabs?.cities ?? 'Cities'}
              </Box>
            }
          />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box>
        {activeTab === 'activities' && <ActivitiesListTable initialData={initialActivities} />}
        {activeTab === 'regions' && <RegionsListTable initialData={initialRegions} allCities={allCities} />}
        {activeTab === 'cities' && (
          <CitiesListTable initialData={initialCities} allRegions={allRegions} allActivities={allActivities} />
        )}
      </Box>
    </Box>
  )
}

export default LookupsListTable
