'use client'

import Link from 'next/link'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import TaskStatusBadge from '@/views/smss/task/list/TaskStatusBadge'
import type { TaskListItemDTO } from '@/server/queries/taskQueries'

interface MyTasksWidgetProps {
  lang: string
  tasks: TaskListItemDTO[]
}

const MyTasksWidget = ({ lang, tasks }: MyTasksWidgetProps) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const isAr = lang === 'ar'
  const d = useDictionary()
  const color = '#008FFB'

  const myTasks = tasks

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: isDark ? `${color}20` : `${color}16`,
        borderRadius: '14px',
        height: '100%',
        overflow: 'hidden',
        background: isDark
          ? `linear-gradient(160deg, ${color}08 0%, transparent 50%)`
          : `linear-gradient(160deg, ${color}04 0%, transparent 50%)`
      }}
    >
      {/* top accent bar */}
      <Box sx={{ height: 3, background: `linear-gradient(90deg, ${color}, #4DB8FF)` }} />

      {/* header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          pt: 2,
          pb: 1.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${color}, #4DB8FF)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 6px 20px ${color}35, 0 3px 8px ${color}22, inset 0 -3px 6px rgba(0,0,0,0.12)`
            }}
          >
            <i className='ri-task-line' style={{ fontSize: 16, color: '#fff', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.35))' }} />
          </Box>
          <Typography fontWeight={isAr ? 900 : 800} sx={{ color, fontSize: isAr ? '1.1rem' : '1rem' }}>
            {'My Tasks'}
          </Typography>
        </Box>
        <Button
          component={Link}
          href={`/${lang}/task`}
          size='small'
          variant='outlined'
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: isAr ? 800 : 700,
            fontSize: isAr ? '0.9rem' : '0.82rem',
            borderColor: `${color}40`,
            color,
            height: isAr ? 32 : 30,
            '&:hover': { borderColor: color, bgcolor: `${color}08` }
          }}
        >
          {d?.taskModule?.common?.viewAll ?? 'View All'}
        </Button>
      </Box>

      <CardContent sx={{ px: 2, pt: 0, pb: '14px !important' }}>
        {myTasks.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 4,
              borderRadius: '10px',
              border: '1px dashed',
              borderColor: 'divider'
            }}
          >
            <i className='ri-task-line' style={{ fontSize: 32, opacity: 0.2 }} />
            <Typography variant='body2' color='text.disabled' sx={{ mt: 0.75, fontSize: '0.9rem' }}>
              {'No tasks assigned to you'}
            </Typography>
          </Box>
        ) : (
          myTasks.slice(0, 5).map(task => (
            <Box
              key={task.id}
              component={Link}
              href={`/${lang}/task/${task.id}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                py: 1.25,
                px: 1.5,
                borderRadius: '10px',
                textDecoration: 'none',
                mb: 0.5,
                border: '1px solid transparent',
                transition: 'background 0.15s, border-color 0.15s',
                '&:hover': {
                  bgcolor: isDark ? `${color}0C` : `${color}06`,
                  borderColor: isDark ? `${color}20` : `${color}14`
                }
              }}
            >
              {/* task number badge */}
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  flexShrink: 0,
                  bgcolor: isDark ? `${color}18` : `${color}10`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <i className='ri-file-list-3-line' style={{ fontSize: 14, color }} />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant='body2' fontWeight={isAr ? 700 : 600} color='text.primary' noWrap sx={{ fontSize: isAr ? '1rem' : '0.92rem' }}>
                  {task.title}
                </Typography>
                <Typography variant='caption' color='text.disabled' sx={{ fontSize: isAr ? '0.82rem' : '0.75rem' }}>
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
