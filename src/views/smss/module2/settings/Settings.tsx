'use client'

import Link from 'next/link'

import { Settings2 } from 'lucide-react'

import classNames from 'classnames'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useSettings } from '@/@core/hooks/useSettings'

const settingsSections = [
  { title: 'Inspection Types Settings', href: '/operations-safety/settings/inspection-types' },
  { title: 'Inspection Checklists Settings', href: '/operations-safety/settings/inspection-checklists' }
]

export default function InspectionSettingsIndex() {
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
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-3'>
              <div className='flex items-center justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Settings2 className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>Inspection Settings</h1>
            </div>
          </div>

          <div className='p-6 pt-0 w-full'>
            <Grid container spacing={5}>
              {settingsSections.map(item => {
                return (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.title}>
                    <Link href={item.href} className='block'>
                      <Card className='transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-pointer'>
                        <CardContent className='flex items-center justify-center py-8'>
                          <Typography variant='h6' className='text-center'>
                            {item.title}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Link>
                  </Grid>
                )
              })}
            </Grid>
          </div>
        </div>
      </div>
    </div>
  )
}
