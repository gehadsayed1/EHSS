'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import type { ButtonProps } from '@mui/material'
import { Grid, Card, CardContent, Typography, Divider, Chip, LinearProgress, Pagination, Button } from '@mui/material'

import CustomAvatar from '@core/components/mui/Avatar'
import OptionMenu from '@core/components/option-menu'
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import type { ThemeColor } from '@/@core/types'
import { ShowAttachmentDialog } from '@/views/smss/module1/ShowAttachmentsDialog'

const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
  children,
  color,
  variant
})

const UserDocuments = ({ typefor, data, additionalData }: { typefor: string; data: any[]; additionalData?: any }) => {
  const dictionary = useDictionary()
  const labels = dictionary.userdocuments
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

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

  if ((!data || data.length === 0) && (!additionalData?.items || additionalData?.items.length === 0)) {
    return (
      <div className='p-10 text-center w-full'>
        <Typography color='textDisabled'>{labels.noData}</Typography>
      </div>
    )
  }

  const currentPage = Number(searchParams.get(`${typefor}_page`)) || 1

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    const params = new URLSearchParams(searchParams.toString())

    params.set(`${typefor}_page`, value.toString())

    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const getAttachmentFromItem = (item: any): string | any[] | null => {
    if (!item) return null
    if (item.attachments && item.attachments.length > 0) return item.attachments
    if (item.fileUrl) return item.fileUrl
    if (item.documentUrl) return item.documentUrl
    if (item.certificateUrl) return item.certificateUrl

    return null
  }

  return (
    <>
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

          const hasAttachment = getAttachmentFromItem(item)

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
                    {/* <OptionMenu
                    iconButtonProps={{ size: 'small', className: 'text-textDisabled' }}
                    options={[
                      labels.viewDetails,
                      labels.download,
                      { divider: true },
                      { text: labels.archive, menuItemProps: { className: 'text-error' } }
                    ]}
                  /> */}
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

                  {hasAttachment && (
                    <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        variant: 'outlined',
                        color: 'primary',
                        size: 'small',
                        fullWidth: true,

                        children: dictionary.AttachmentsDialog.viewAttachments || 'عرض المرفقات',
                        startIcon: <i className='ri-eye-line' />
                      }}
                      dialog={ShowAttachmentDialog}
                      dialogProps={{
                        attachments:
                          item.attachments && item.attachments.length > 0
                            ? item.attachments
                            : item.fileUrl || item.documentUrl || item.certificateUrl || null
                      }}
                    />
                  )}
                  {/* <div>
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
                </div> */}
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>
      {additionalData?.items && additionalData?.items.length > 0 && (
        <div className='relative md:col-span-2 flex py-1 items-center my-6'>
          <div className='flex-grow border-t border-gray-300'></div>
          <span className='flex-shrink mx-4 text-gray-400 text-sm font-medium uppercase tracking-wider'>
            {typefor === 'trainings'
              ? labels.training_sessions || 'بناء القدرات'
              : labels.training_certificates || 'شهادات التدريب'}
          </span>
          <div className='flex-grow border-t border-gray-300'></div>
        </div>
      )}
      <Grid container spacing={6}>
        {additionalData?.items &&
          additionalData?.items.length > 0 &&
          additionalData?.items.map((item: any, index: number) => {
            let addTitle = ''
            let addSubtitle = ''
            let addDate1 = ''
            let addDate2 = item.expiryDate
            let addDesc = ''
            let customStatusText = ''

            if (typefor === 'certifications') {
              addTitle = item.programName
              addSubtitle = item.issuedByName
              addDate1 = item.issueDate
              addDesc = item.notes
              customStatusText = item.certificateNumber
            } else if (typefor === 'trainings') {
              addTitle = item.programName
              addSubtitle = item.trainerName || item.externalTrainerName
              addDate1 = item.startDate
              addDate2 = item.endDate
              addDesc = item.notes || item.locationAr || item.location
              customStatusText = `${item.statusColor || ''} ${item.statusName || ''}`
            }

            if (typefor === 'violations') return null
            const hasAdditionalAttachment = getAttachmentFromItem(item)

            return (
              <Grid size={{ xs: 12, md: 6, lg: 4 }} key={`additional-${index}`}>
                <Card>
                  <CardContent className='flex flex-col gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                      <div className='flex items-center gap-4'>
                        <CustomAvatar skin='light' color={current.color} size={38}>
                          <i className={`${current.icon} text-[22px]`} />
                        </CustomAvatar>
                        <div>
                          <Typography variant='h5' className='hover:text-primary cursor-pointer line-clamp-1'>
                            {addTitle || '---'}
                          </Typography>
                          <Typography variant='body2'>
                            <span className='font-medium text-textSecondary'>{labels.provider}:</span>{' '}
                            {addSubtitle || '---'}
                          </Typography>
                        </div>
                      </div>
                    </div>

                    <div className='flex items-center justify-between flex-wrap gap-4'>
                      <div className='rounded bg-actionHover plb-2 pli-3'>
                        <div className='flex gap-1'>
                          <Typography className='font-medium' color='text.primary'>
                            {labels.issueDate}:
                          </Typography>
                          <Typography>{addDate1 ? new Date(addDate1).toLocaleDateString() : '---'}</Typography>
                        </div>
                      </div>
                      {addDate2 && (
                        <div className='flex flex-col'>
                          <div className='flex gap-1'>
                            <Typography className='font-medium' color='text.primary'>
                              {labels.expiryDate}:
                            </Typography>
                            <Typography color='text.primary'>{new Date(addDate2).toLocaleDateString()}</Typography>
                          </div>
                        </div>
                      )}
                    </div>

                    <Typography className='line-clamp-2 text-sm text-textSecondary'>{addDesc || '---'}</Typography>
                  </CardContent>

                  <Divider />

                  <CardContent className='flex flex-col gap-4'>
                    <div className='flex items-center justify-between'>
                      <div className='flex gap-1 items-center'>
                        <Typography className='font-medium' color='text.primary'>
                          {labels.status}:
                        </Typography>
                        <Typography variant='body2'>{customStatusText || labels.active}</Typography>
                      </div>
                      <Chip size='small' variant='tonal' color={current.color} label={current.label} />
                    </div>
                    {hasAdditionalAttachment && (
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          variant: 'outlined',
                          color: 'primary',
                          size: 'small',
                          fullWidth: true,

                          children: dictionary.AttachmentsDialog.viewAttachments || 'عرض المرفقات',
                          startIcon: <i className='ri-eye-line' />
                        }}
                        dialog={ShowAttachmentDialog}
                        dialogProps={{
                          attachments:
                            item.attachments && item.attachments.length > 0
                              ? item.attachments
                              : item.fileUrl || item.documentUrl || item.certificateUrl || null
                        }}
                      />
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
      </Grid>
      {additionalData?.items && additionalData?.items.length > 0 && typefor !== 'violations' && (
        <div className='flex justify-center items-center mt-8 w-full'>
          <Pagination
            count={additionalData?.totalPages ?? additionalData?.pageCount}
            page={currentPage}
            onChange={handlePageChange}
            color='primary'
            variant='outlined'
            shape='rounded'
          />
        </div>
      )}
    </>
  )
}

export default UserDocuments
