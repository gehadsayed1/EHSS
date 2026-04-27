'use client'

import { cloneElement } from 'react' // لإضافة خصائص للأيقونة ديناميكياً

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { CalendarRange, ListCheck, Settings2 } from 'lucide-react'
import classNames from 'classnames'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'

export default function InspectionSettingsIndex() {
  const { settings } = useSettings()
  const dictionary = useDictionary()
  const params = useParams()
  const { lang } = params
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const settingsSections = [
    {
      icon: <CalendarRange />,
      title: dictionary['module_2'].settings['inspection-types']['inspection-types-title'],
      href: `/${langValue}/operations-safety/settings/inspection-types`
    },
    {
      icon: <ListCheck />,
      title: dictionary['module_2'].settings['inspection-checklists']['inspection-checklists-title'],
      href: `/${langValue}/operations-safety/settings/inspection-checklists`
    }
  ]

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          {/* Header */}
          <div className='text-center px-6 py-3 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)] rounded-lg'>
            <div className='flex justify-start items-center gap-[12px]'>
              {/* ✅ التعديل هنا: تم تغيير items-start إلى items-center لجعل الأيقونة في الوسط */}
              <div className='flex items-center justify-center aspect-square w-12 p-2 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <Settings2 className='w-6 h-6 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div className='flex flex-col items-start'>
                {' '}
                <h1 className='text-2xl font-bold text-[var(--mui-palette-text-primary)]'>
                  {dictionary['navigation'].module2_services.settings}
                </h1>
                <Typography className='text-slate-500 font-medium mt-1' sx={{ fontSize: '0.8rem' }}>
                  {dictionary['module_2'].settings['settings-description']}
                </Typography>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className='p-6 pt-0 w-full my-4'>
            <Grid container spacing={5}>
              {settingsSections.map(item => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.title}>
                  <Link href={item.href} className='block h-full'>
                    {/* إضافة كلاس group لتفعيل الأنيميشن على العناصر الداخلية عند الهوفر */}
                    <Card className='group h-full transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-2 cursor-pointer border-2 border-transparent hover:border-[var(--mui-palette-primary-main)]'>
                      <CardContent className='flex flex-col items-center justify-center py-10 gap-4 text-center'>
                        {/* حاوي الأيقونة: نفس ستايل الهيدر مع أنيميشن */}
                        <div className='flex items-center justify-center aspect-square w-16 p-4 bg-[var(--mui-palette-primary-main)] rounded-full transition-all duration-500 group-hover:scale-110 shadow-md'>
                          {cloneElement(item.icon, {
                            size: 32,
                            className: 'text-[var(--mui-palette-primary-contrastText)]'
                          })}
                        </div>

                        <Typography
                          variant='h6'
                          className='font-bold text-[var(--mui-palette-text-primary)] group-hover:text-primary transition-colors'
                        >
                          {item.title}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Link>
                </Grid>
              ))}
            </Grid>
          </div>
        </div>
      </div>
    </div>
  )
}
