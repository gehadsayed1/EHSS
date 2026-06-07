'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import { useDictionary } from '@/contexts/DictionaryContext'
import TaskStatusBadge from '@/views/smss/task/list/TaskStatusBadge'
import { fetchMyTasksClient } from '@/services/taskService'
import type { MyTaskListItem } from '@/services/taskService'

interface MyTasksWidgetProps {
  lang: string
}

const MyTasksWidget = ({ lang }: MyTasksWidgetProps) => {
  const d = useDictionary()
  const [myTasks, setMyTasks] = useState<MyTaskListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyTasksClient()
      .then(setMyTasks)
      .catch(() => setMyTasks([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
      <CardHeader
        title={d?.taskModule?.dashboard?.myTasks ?? 'My Tasks'}
        action={
          <Button component={Link} href={`/${lang}/task`} size='small' variant='outlined'
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}>
            {d?.taskModule?.common?.viewAll ?? 'View All'}
          </Button>
        }
      />
      <CardContent>
        {loading ? (
          [1, 2, 3].map(i => <Skeleton key={i} height={40} sx={{ mb: 1 }} />)
        ) : myTasks.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <i className='ri-task-line' style={{ fontSize: 32, opacity: 0.2 }} />
            <Typography variant='body2' color='text.secondary' sx={{ mt: 1 }}>
              {d?.taskModule?.dashboard?.myTasksEmpty ?? 'No tasks assigned to you'}
            </Typography>
          </Box>
        ) : (
          myTasks.slice(0, 5).map(task => (
            <Box key={task.id} component={Link} href={`/${lang}/task/${task.id}`}
              sx={{
                display: 'flex', alignItems: 'center', gap: 1.5, py: 1.5, px: 1.5,
                borderRadius: '10px', textDecoration: 'none', mb: 0.5,
                '&:hover': { bgcolor: 'action.hover' }
              }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant='body2' fontWeight={600} color='text.primary' noWrap>
                  {task.title}
                </Typography>
                <Typography variant='caption' color='text.disabled'>
                  {task.taskNumber}
                </Typography>
              </Box>
              <TaskStatusBadge status={task.status} statusName={task.statusName} size='small' />
            </Box>
          ))
        )}
      </CardContent>
    </Card>
  )
}

export default MyTasksWidget
