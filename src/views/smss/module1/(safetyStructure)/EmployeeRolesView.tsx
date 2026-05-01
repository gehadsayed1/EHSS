import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import { IconButton } from '@mui/material'

import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import { useDictionary } from '@/contexts/DictionaryContext'

interface EmployeeRolesViewProps {
  open: boolean
  setOpen: (open: boolean) => void

  employeeId: string | number
  title: string
  dictionary: any
}

const EmployeeRolesView = ({ open, setOpen, employeeId, title }: EmployeeRolesViewProps) => {
  const [roles, setRoles] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const dictionary = useDictionary()
  const handleClose = () => setOpen(false)
  const params = useParams()
  const { lang: locale } = params
  const labels = dictionary['module_1'].safetyRoles.Employees_List_Details

  useEffect(() => {
    if (open && employeeId) {
      fetchRoles()
    }
  }, [open, employeeId])

  const fetchRoles = async () => {
    setLoading(true)

    try {
      const res = await employeeSafetyService.getEmployeeRoles(employeeId)

      setRoles(res.data || [])
    } catch (error) {
      console.error('Error fetching roles:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth='md' scroll='body' closeAfterTransition={false}>
      <DialogTitle className='flex justify-between items-center'>
        {title}
        <IconButton onClick={handleClose} size='small'>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent>
        {loading ? (
          <div className='flex justify-center p-5'>
            <CircularProgress size={24} />
          </div>
        ) : roles.length > 0 ? (
          <List>
            {roles.map((role, index) => (
              <ListItem
                key={index}
                sx={{
                  background: 'var(--mui-palette-primary-lighterOpacity)',
                  borderRadius: '16px',
                  padding: '12px 16px'
                }}
                divider={index !== roles.length - 1}
              >
                <ListItemText
                  primary={locale == 'ar' ? role.safetyRoleNameAr : role.safetyRoleName}
                  secondary={role.roleName || role.name}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography className='text-center p-5 text-textSecondary'>{labels.noRoles}</Typography>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant='outlined' color='secondary'>
          {labels.close || 'Close'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default EmployeeRolesView
