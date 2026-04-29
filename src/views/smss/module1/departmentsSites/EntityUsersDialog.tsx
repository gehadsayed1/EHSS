'use client'

import { useEffect, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  CircularProgress,
  IconButton,
  Divider
} from '@mui/material'
import { Users, X } from 'lucide-react'

import { useDictionary } from '@/contexts/DictionaryContext'
import { departmentsService, sitesService } from '@/services/(companyDataModule)/departmentsSitesService'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  entityId: string
  entityType: 'department' | 'site'
  entityName: string
}

export default function EntityUsersDialog({ open, setOpen, entityId, entityType, entityName }: Props) {
  const dictionary = useDictionary()
  const t = dictionary.module_1.departments_sites
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchUsers = async () => {
      if (!open || !entityId) return

      setLoading(true)

      try {
        let response

        if (entityType === 'department') {
          response = await departmentsService.getDepartmentUsers(entityId)
        } else {
          response = await sitesService.getSiteUsers(entityId)
        }

        setUsers(response || [])
      } catch (error) {
        console.error('Error fetching users:', error)
      } finally {
        setLoading(true)
        setLoading(false)
      }
    }

    fetchUsers()
  }, [open, entityId, entityType])

  return (
    <Dialog fullWidth open={open} onClose={() => setOpen(false)} maxWidth='sm'>
      <DialogTitle className='flex justify-between items-center bg-light'>
        <div className='flex items-center gap-2'>
          <Users className='text-primary' />
          <Typography variant='h6'>
            {t.users_in} {entityName}
          </Typography>
        </div>
        <IconButton onClick={() => setOpen(false)}>
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <div className='flex justify-center p-10'>
            <CircularProgress />
          </div>
        ) : users.length > 0 ? (
          <List>
            {users.map((user, index) => (
              <div key={user.id}>
                <ListItem>
                  <ListItemAvatar>
                    <Avatar src={user.avatar}>{user.fullName?.charAt(0) || 'U'}</Avatar>
                  </ListItemAvatar>
                  <ListItemText primary={user.fullName} secondary={user.email} />
                  <Typography variant='caption' color='text.secondary'>
                    {user.position}
                  </Typography>
                </ListItem>
                {index < users.length - 1 && <Divider variant='inset' component='li' />}
              </div>
            ))}
          </List>
        ) : (
          <div className='text-center p-10 opacity-50'>
            <Typography>{t.no_users_found}</Typography>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
