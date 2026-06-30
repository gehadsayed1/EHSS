'use client'

import { useParams, useRouter } from 'next/navigation'

import { Box, Button } from '@mui/material'

import { CalendarRange } from 'lucide-react'

import classNames from 'classnames'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'

import InspectionTypesListTable from './InspectionTypesListTable'

export default function InspectionTypesSettings() {
  const router = useRouter()
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const params = useParams()
  const lang = (Array.isArray(params?.lang) ? params.lang[0] : params?.lang) || 'en'

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)] rounded-lg'>
            <div className='flex justify-between items-center'>
              <div className='flex justify-start items-center gap-[8px]'>
                <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <CalendarRange className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <div>
                  <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
                    {dictionary['module_2'].settings['inspection-types']['inspection-types-title']}
                  </h1>
                </div>
              </div>
              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button
                  variant='outlined'
                  color='secondary'
                  startIcon={<span className='ri-file-list-3-line' style={{ fontSize: 16 }} />}
                  onClick={() => router.push(`/${lang}/inspection-templates`)}
                  sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
                >
                  {dictionary?.['navigation']?.module2_services?.['inspection-templates'] || 'Templates'}
                </Button>
                <Button
                  variant='outlined'
                  color='secondary'
                  startIcon={<span className='ri-survey-line' style={{ fontSize: 16 }} />}
                  onClick={() => router.push(`/${lang}/inspection-checklists`)}
                  sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
                >
                  {dictionary?.['module_2']?.settings?.['inspection-checklists']?.['inspection-checklists-title'] || 'Checklists'}
                </Button>
              </Box>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <InspectionTypesListTable />
          </div>
        </div>
      </div>
    </div>
  )
}
