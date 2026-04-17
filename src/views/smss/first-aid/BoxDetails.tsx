'use client'

import { useState, useEffect } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse } from 'lucide-react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'

import type { FirstAidBox } from '@/services/firstAidService'
import { getBox } from '@/services/firstAidService'

type Props = { id: string }

const BoxDetails = ({ id }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']

  const [box, setBox] = useState<FirstAidBox | null>(null)
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    getBox(id)
      .then(setBox)
      .catch(() => setBox(null))
  }, [id])

  const activeAlerts = box?.alerts?.filter(a => a.status === 'Active') ?? []

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <div>
                  <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                    {box?.boxNumber ?? t.boxes.details_title}
                  </h1>
                  <Typography variant='body2' color='text.secondary'>
                    {box?.locationName}
                  </Typography>
                </div>
              </div>
              <div className='flex gap-2'>
                <Button
                  variant='outlined'
                  color='primary'
                  startIcon={<i className='ri-edit-box-line' />}
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/edit`)}
                >
                  {t.boxes.actions.edit}
                </Button>
                <Button
                  variant='contained'
                  color='primary'
                  startIcon={<i className='ri-medicine-bottle-line' />}
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/use`)}
                >
                  {t.usage.title}
                </Button>
              </div>
            </div>
          </div>

          <div className='p-6 pt-0'>
            {/* Summary Cards */}
            <Grid container spacing={4} className='mb-6'>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.status}
                    </Typography>
                    <Chip
                      label={box?.isActive ? t.boxes.active : t.boxes.inactive}
                      color={box?.isActive ? 'success' : 'default'}
                      size='small'
                      variant='tonal'
                    />
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.responsible}
                    </Typography>
                    <Typography className='font-medium'>{box?.responsibleUserName ?? '—'}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.last_inspection}
                    </Typography>
                    <Typography className='font-medium'>
                      {box?.lastInspectionDate ? new Date(box.lastInspectionDate).toLocaleDateString() : '—'}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Card sx={{ boxShadow: 0 }}>
                  <CardContent className='flex flex-col gap-1'>
                    <Typography variant='body2' color='text.secondary'>
                      {t.boxes.alerts_count}
                    </Typography>
                    {activeAlerts.length > 0 ? (
                      <Chip label={activeAlerts.length} color='error' size='small' />
                    ) : (
                      <Chip label='0' color='success' size='small' variant='tonal' />
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Tabs */}
            <Card sx={{ boxShadow: 0 }}>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
                  <Tab label={t.boxes.tabs.overview} />
                  <Tab label={t.boxes.tabs.items} />
                  <Tab label={t.boxes.tabs.usages} />
                  <Tab label={t.boxes.tabs.alerts} />
                </Tabs>
              </Box>

              {/* Overview Tab */}
              {activeTab === 0 && (
                <CardContent>
                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.box_number}
                      </Typography>
                      <Typography className='font-medium'>{box?.boxNumber}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.location}
                      </Typography>
                      <Typography className='font-medium'>{box?.locationName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.responsible}
                      </Typography>
                      <Typography className='font-medium'>{box?.responsibleUserName}</Typography>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant='body2' color='text.secondary' className='mb-1'>
                        {t.boxes.last_inspection}
                      </Typography>
                      <Typography className='font-medium'>
                        {box?.lastInspectionDate ? new Date(box.lastInspectionDate).toLocaleDateString() : '—'}
                      </Typography>
                    </Grid>
                  </Grid>
                  <Divider className='my-4' />
                  <div className='flex gap-3'>
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/items`)}
                    >
                      {t.items.title}
                    </Button>
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/usages`)}
                    >
                      {t.usage.history_title}
                    </Button>
                  </div>
                </CardContent>
              )}

              {/* Items Tab */}
              {activeTab === 1 && (
                <CardContent>
                  <div className='flex justify-end mb-4'>
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/items`)}
                    >
                      {t.items.title}
                    </Button>
                  </div>
                  <div className='flex flex-col gap-2'>
                    {(box?.items ?? []).length === 0 ? (
                      <Typography className='text-center py-6' color='text.secondary'>
                        {dictionary['shared'].No_data_available}
                      </Typography>
                    ) : (
                      box?.items.map(item => (
                        <div key={item.id} className='flex items-center justify-between p-3 border rounded-lg'>
                          <div>
                            <Typography className='font-medium'>{item.name}</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {item.nameAr}
                            </Typography>
                          </div>
                          <div className='flex items-center gap-4'>
                            <div className='text-end'>
                              <Typography variant='body2' color='text.secondary'>
                                {item.availableQuantity} / {item.requiredQuantity}
                              </Typography>
                              <Typography variant='caption' color='text.secondary'>
                                {new Date(item.expiryDate).toLocaleDateString()}
                              </Typography>
                            </div>
                            {item.isExpired ? (
                              <Chip label={t.items.status.expired} color='error' size='small' />
                            ) : item.isExpiringSoon ? (
                              <Chip label={t.items.status.expiring_soon} color='warning' size='small' />
                            ) : item.isLowStock ? (
                              <Chip label={t.items.status.low_stock} color='warning' size='small' />
                            ) : (
                              <Chip label={t.items.status.ok} color='success' size='small' variant='tonal' />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              )}

              {/* Usages Tab */}
              {activeTab === 2 && (
                <CardContent>
                  <div className='flex justify-between items-center mb-4'>
                    <Typography variant='h6'>{t.usage.history_title}</Typography>
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => router.push(`/${locale}/first-aid/boxes/${id}/use`)}
                    >
                      {t.usage.title}
                    </Button>
                  </div>
                  {(box?.usages ?? []).length === 0 ? (
                    <Typography className='text-center py-6' color='text.secondary'>
                      {dictionary['shared'].No_data_available}
                    </Typography>
                  ) : (
                    box?.usages?.map(usage => (
                      <div key={usage.id} className='p-3 border rounded-lg mb-2'>
                        <div className='flex justify-between items-start'>
                          <div>
                            <Typography className='font-medium'>
                              {usage.isEmployee ? usage.employeeName : usage.injuredPersonName}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {new Date(usage.usageDate).toLocaleString()}
                            </Typography>
                          </div>
                          <Chip
                            label={usage.isEmployee ? t.usage.employee : t.usage.external}
                            color={usage.isEmployee ? 'primary' : 'default'}
                            size='small'
                            variant='tonal'
                          />
                        </div>
                        {usage.notes && (
                          <Typography variant='body2' className='mt-1' color='text.secondary'>
                            {usage.notes}
                          </Typography>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              )}

              {/* Alerts Tab */}
              {activeTab === 3 && (
                <CardContent>
                  {activeAlerts.length === 0 ? (
                    <Typography className='text-center py-6' color='text.secondary'>
                      {dictionary['shared'].No_data_available}
                    </Typography>
                  ) : (
                    activeAlerts.map(alert => (
                      <div key={alert.id} className='p-3 border border-error rounded-lg mb-2'>
                        <div className='flex justify-between items-center'>
                          <div>
                            <Typography className='font-medium'>{alert.firstAidItemName}</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {alert.messageAr || alert.message}
                            </Typography>
                          </div>
                          <Chip
                            label={t.alerts.types[alert.alertType as keyof typeof t.alerts.types] ?? alert.alertTypeName}
                            color='error'
                            size='small'
                          />
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BoxDetails
