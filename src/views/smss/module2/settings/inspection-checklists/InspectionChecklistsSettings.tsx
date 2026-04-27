'use client'

import { CalendarRange, InspectionPanel, ListCheck } from 'lucide-react'

import classNames from 'classnames'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useSettings } from '@/@core/hooks/useSettings'

import InspectionChecklistsListTable from './InspectionChecklistsListTable'

export default function InspectionChecklistsSettings() {
  const dictionary = useDictionary()
  const { settings } = useSettings()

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
            <div className='flex justify-start items-center gap-[8px]'>
              {/* ✅ التعديل هنا: تم تغيير items-start إلى items-center لجعل الأيقونة في الوسط */}
              <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <ListCheck className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_2'].settings['inspection-checklists']['inspection-checklists-title']}
                </h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
            <InspectionChecklistsListTable />
          </div>
        </div>
      </div>
    </div>
  )
}
