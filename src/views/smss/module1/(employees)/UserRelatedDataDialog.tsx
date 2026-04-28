'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import { Dialog, DialogTitle, DialogContent, IconButton, CircularProgress, Typography } from '@mui/material'

import { toast } from 'react-toastify'

import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  type: 'violations' | 'certifications' | 'trainings'
  userId: number
  title: string
}

const endpointMap = {
  violations: (id: number) => employeesService.getEmployeeViolations(id),
  certifications: (id: number) => employeesService.getEmployeeCertifications(id),
  trainings: (id: number) => employeesService.getEmployeeTrainings(id)
}

const UserRelatedDataDialog = ({ open, setOpen, type, userId, title }: Props) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const params = useParams()
  const { lang: locale } = params
  const dictionary = useDictionary()
  const shared = dictionary.shared

  const fetchData = async () => {
    try {
      setLoading(true)

      const res = await endpointMap[type](userId)

      console.log(res.items)
      setData(res.items || [])
    } catch (err) {
      console.error(err)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchData()
    }
  }, [open, type, userId])

  const renderItem = (item: any) => {
    switch (type) {
      case 'trainings':
        return (
          <>
            <Typography fontWeight={600}>{locale == 'ar' ? item.trainingNameAr : item.trainingName}</Typography>

            <Typography variant='body2'>Provider: {item.trainingProvider}</Typography>

            <Typography variant='body2'>Duration: {item.durationHours}h</Typography>

            <Typography variant='caption'>
              {item.trainingDate} → {item.expiryDate}
            </Typography>

            {item.notes && (
              <Typography variant='caption' color='text.secondary'>
                {item.notes}
              </Typography>
            )}
          </>
        )

      case 'violations':
        return (
          <>
            <Typography fontWeight={600}>{locale == 'ar' ? item.violationTypeAr : item.violationType}</Typography>

            <Typography variant='body2'>{locale == 'ar' ? item.descriptionAr : item.description}</Typography>

            <Typography variant='body2'>Action: {item.actionTaken}</Typography>

            <Typography variant='caption'>{item.violationDate}</Typography>
          </>
        )

      case 'certifications':
        return (
          <>
            <Typography fontWeight={600}>
              {locale == 'ar' ? item.certificationTypeAr : item.certificationType}
            </Typography>

            <Typography variant='body2'>Authority: {item.issuingAuthority}</Typography>

            <Typography variant='body2'>No: {item.certificateNumber}</Typography>

            <Typography variant='caption'>
              {item.issueDate} → {item.expiryDate}
            </Typography>

            <Typography variant='caption' color={item.isActive ? 'success.main' : 'error.main'}>
              {item.isActive ? 'Active' : 'Inactive'}
            </Typography>
          </>
        )

      default:
        return null
    }
  }

  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id)
      let res = null

      switch (type) {
        case 'certifications':
          res = await employeesService.deleteCertification(id)
          break
        case 'trainings':
          res = await employeesService.deleteTraining(id)
          break
        case 'violations':
          res = await employeesService.deleteViolation(id)
          break
      }

      if (res) {
        toast.success(shared.messages.success)
      }

      setData(prev => prev.filter(item => item.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='md'>
      <DialogTitle className='flex items-center justify-between'>
        {title}

        <IconButton onClick={() => setOpen(false)}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <div className='flex justify-center py-6'>
            <CircularProgress />
          </div>
        ) : data.length === 0 ? (
          <Typography align='center'>No Data</Typography>
        ) : (
          <div className='flex flex-col gap-3'>
            {data.map((item, index) => (
              <div key={item.id} className='border rounded-lg p-3 flex justify-between items-start gap-4'>
                {/* Left Content */}
                <div className='flex flex-col gap-1'>{renderItem(item)}</div>

                {/* Delete Button */}
                <IconButton
                  size='small'
                  color='error'
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                >
                  {deletingId === item.id ? <CircularProgress size={16} /> : <i className='ri-delete-bin-line' />}
                </IconButton>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default UserRelatedDataDialog
