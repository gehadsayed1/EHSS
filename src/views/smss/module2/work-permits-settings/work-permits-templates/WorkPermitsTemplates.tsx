'use client'

import { ClipboardList } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'

import WorkPermitsTemplatesListTable from './WorkPermitsTemplatesListTable'

type Props = {
  initialData?: {
    items: any[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
  }
}

export default function WorkPermitsTemplatesPage({ initialData }: Props) {
  const dictionary = useDictionary()

  return (
    <div className='flex bs-full justify-center'>
      <div className='flex bs-full items-start justify-center flex-1 relative'>
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)] rounded-lg'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <ClipboardList className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['module_2'].workPermits.settings['work-permits-templates']}
                </h1>
              </div>
            </div>
          </div>
          <WorkPermitsTemplatesListTable initialData={initialData} />
        </div>
      </div>
    </div>
  )
}
