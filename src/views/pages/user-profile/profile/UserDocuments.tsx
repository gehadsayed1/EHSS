'use client'
import { Grid, Card, CardContent, Typography, Divider, Chip, LinearProgress } from '@mui/material'

import CustomAvatar from '@core/components/mui/Avatar'
import OptionMenu from '@core/components/option-menu'
import { useDictionary } from '@/contexts/DictionaryContext'

const UserDocuments = ({ typefor, data }: { typefor: string; data: any[] }) => {
  const dictionary = useDictionary()
  const labels = dictionary.userdocuments

  const config = {
    certifications: {
      icon: 'ri-medal-line',
      color: 'success' as const,
      label: labels.certifications
    },
    trainings: {
      icon: 'ri-book-open-line',
      color: 'info' as const,
      label: labels.trainings
    },
    violations: {
      icon: 'ri-error-warning-line',
      color: 'error' as const,
      label: labels.violations
    }
  }

  const current = config[typefor as keyof typeof config]

  if (!data || data.length === 0) {
    return (
      <div className='p-10 text-center w-full'>
        <Typography color='textDisabled'>{labels.noData}</Typography>
      </div>
    )
  }

  return (
    <Grid container spacing={6}>
      {data?.map((item: any, index: number) => {
        let title = ''
        let subtitle = ''
        let date1 = '' // Issue or Violation Date
        let date2 = '' // Expiry Date
        let desc = ''

        if (typefor === 'violations') {
          title = item.violationType
          subtitle = labels.violationDate
          date1 = item.violationDate
          desc = item.description
        } else if (typefor === 'certifications') {
          title = item.certificationType
          subtitle = item.issuingAuthority
          date1 = item.issueDate
          date2 = item.expiryDate
          desc = item.notes
        } else if (typefor === 'trainings') {
          title = item.trainingName
          subtitle = item.trainingProvider
          date1 = item.trainingDate
          date2 = item.expiryDate
          desc = item.notes
        }

        return (
          <Grid size={{ xs: 12, md: 6, lg: 4 }} key={index}>
            <Card>
              <CardContent className='flex flex-col gap-4'>
                <div className='flex items-center justify-between gap-4'>
                  <div className='flex items-center gap-4'>
                    <CustomAvatar skin='light' color={current.color} size={38}>
                      <i className={`${current.icon} text-[22px]`} />
                    </CustomAvatar>
                    <div>
                      <Typography variant='h5' className='hover:text-primary cursor-pointer'>
                        {title}
                      </Typography>
                      <Typography variant='body2'>
                        <span className='font-medium text-textSecondary'>
                          {typefor === 'violations' ? labels.status : labels.provider}:
                        </span>{' '}
                        {subtitle || '---'}
                      </Typography>
                    </div>
                  </div>
                  <OptionMenu
                    iconButtonProps={{ size: 'small', className: 'text-textDisabled' }}
                    options={[
                      labels.viewDetails,
                      labels.download,
                      { divider: true },
                      { text: labels.archive, menuItemProps: { className: 'text-error' } }
                    ]}
                  />
                </div>

                <div className='flex items-center justify-between flex-wrap gap-4'>
                  <div className='rounded bg-actionHover plb-2 pli-3'>
                    <div className='flex gap-1'>
                      <Typography className='font-medium' color='text.primary'>
                        {typefor === 'violations' ? labels.violationDate : labels.issueDate}:
                      </Typography>
                      <Typography>{new Date(date1).toLocaleDateString()}</Typography>
                    </div>
                  </div>
                  {date2 && (
                    <div className='flex flex-col'>
                      <div className='flex gap-1'>
                        <Typography className='font-medium' color='text.primary'>
                          {labels.expiryDate}:
                        </Typography>
                        <Typography color={typefor === 'violations' ? 'error.main' : 'text.primary'}>
                          {new Date(date2).toLocaleDateString()}
                        </Typography>
                      </div>
                    </div>
                  )}
                </div>

                <Typography className='line-clamp-2 text-sm'>{desc || '---'}</Typography>
              </CardContent>

              <Divider />

              <CardContent className='flex flex-col gap-4'>
                <div className='flex items-center justify-between'>
                  <div className='flex gap-1'>
                    <Typography className='font-medium' color='text.primary'>
                      {labels.status}:
                    </Typography>
                    <Typography variant='body2'>
                      {item.isActive !== undefined ? (item.isActive ? labels.active : '---') : labels.active}
                    </Typography>
                  </div>
                  <Chip size='small' variant='tonal' color={current.color} label={current.label} />
                </div>

                <div>
                  <div className='flex items-center justify-between mbe-2'>
                    <Typography variant='caption' className='text-textSecondary'>
                      {labels.progress}
                    </Typography>
                    <Typography variant='caption' className='text-textSecondary'>
                      {`${item.durationHours ? '100' : item.progress || 100}%`}
                    </Typography>
                  </div>
                  <LinearProgress
                    color={current.color}
                    variant='determinate'
                    value={item.durationHours ? 100 : item.progress || 100}
                    className='bs-2'
                  />
                </div>
              </CardContent>
            </Card>
          </Grid>
        )
      })}
    </Grid>
  )
}

export default UserDocuments
