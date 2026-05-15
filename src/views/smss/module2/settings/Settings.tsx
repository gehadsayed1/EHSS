'use client'

import { cloneElement } from 'react'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import { CalendarRange, ListCheck, Settings2, ArrowLeft, ArrowRight } from 'lucide-react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Fade from '@mui/material/Fade'
import { useTheme, alpha } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'

const sectionMeta = {
  'inspection-types': {
    icon: <CalendarRange />,
    color: '#5A8DEE' as const
  },
  'inspection-checklists': {
    icon: <ListCheck />,
    color: '#00CFE8' as const
  }
}

export default function InspectionSettingsIndex() {
  const dictionary = useDictionary()
  const theme = useTheme()
  const params = useParams()
  const { lang } = params
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const isRtl = langValue === 'ar'
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  const settingsSections = [
    {
      key: 'inspection-types',
      icon: <CalendarRange />,
      title: dictionary['module_2'].settings['inspection-types']['inspection-types-title'],
      href: `/${langValue}/operations-safety/settings/inspection-types`
    },
    {
      key: 'inspection-checklists',
      icon: <ListCheck />,
      title: dictionary['module_2'].settings['inspection-checklists']['inspection-checklists-title'],
      href: `/${langValue}/operations-safety/settings/inspection-checklists`
    }
  ]

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Page header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 4
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Settings2 size={18} color={theme.palette.primary.main} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {dictionary['navigation'].module2_services.settings}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {dictionary['module_2'].settings['settings-description']}
          </Typography>
        </Box>
      </Box>

      {/* Cards grid */}
      <Grid container spacing={5}>
        {settingsSections.map((item, index) => {
          const meta = sectionMeta[item.key as keyof typeof sectionMeta]
          const accentColor = meta?.color ?? theme.palette.primary.main

          return (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.title}>
              <Fade in timeout={300 + index * 120}>
                <div>
                  <Link href={item.href} className='block h-full'>
                    <Card
                      className='group'
                      elevation={0}
                      sx={{
                        height: '100%',
                        borderRadius: '16px',
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: `0 8px 24px ${alpha(accentColor, 0.12)}`,
                          borderColor: alpha(accentColor, 0.3)
                        }
                      }}
                    >
                      {/* Hover gradient overlay */}
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          opacity: 0,
                          transition: 'opacity 0.3s ease',
                          background: `linear-gradient(180deg, ${alpha(accentColor, 0.04)} 0%, transparent 100%)`,
                          '.group:hover &': { opacity: 1 }
                        }}
                      />

                      <CardContent
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          py: 8,
                          gap: 3,
                          textAlign: 'center',
                          position: 'relative',
                          zIndex: 1
                        }}
                      >
                        <Box
                          sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: `linear-gradient(135deg, ${alpha(accentColor, 0.1)}, ${alpha(accentColor, 0.03)})`,
                            border: `1.5px solid ${alpha(accentColor, 0.12)}`,
                            transition: 'all 0.4s ease',
                            '.group:hover &': { transform: 'scale(1.1)' }
                          }}
                        >
                          {cloneElement(item.icon, {
                            size: 26,
                            strokeWidth: 1.5,
                            color: accentColor
                          })}
                        </Box>

                        <Typography
                          variant='h6'
                          sx={{
                            fontWeight: 700,
                            color: 'text.primary',
                            transition: 'color 0.3s ease',
                            '.group:hover &': { color: `${accentColor} !important` }
                          }}
                        >
                          {item.title}
                        </Typography>

                        {/* Arrow indicator */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            opacity: 0,
                            transform: 'translateX(-6px)',
                            transition: 'all 0.3s ease',
                            '.group:hover &': {
                              opacity: 1,
                              transform: 'translateX(0)'
                            }
                          }}
                        >
                          <Typography variant='caption' sx={{ fontWeight: 600, color: accentColor }}>
                            {isRtl ? 'الدخول' : 'Enter'}
                          </Typography>
                          <ArrowIcon size={14} color={accentColor} strokeWidth={2.5} />
                        </Box>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </Fade>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}
