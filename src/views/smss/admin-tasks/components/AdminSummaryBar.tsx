'use client'

import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'

import ModuleStatCard from '@/views/smss/shared/ModuleStatCard'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import { useDictionary } from '@/contexts/DictionaryContext'

interface Props {
  data: UnifiedTaskSummary | null
  loading: boolean
}

const AdminSummaryBar = ({ data, loading }: Props) => {
  const dict = useDictionary()
  const t = (dict as any)?.adminTasks?.summary ?? {}

  const cards = [
    { label: t.total ?? 'Total', value: data?.total ?? 0, icon: 'ri-task-line', color: '#008FFB' },
    { label: t.open ?? 'Open', value: data?.open ?? 0, icon: 'ri-folder-open-line', color: '#775DD0' },
    { label: t.inProgress ?? 'In Progress', value: data?.inProgress ?? 0, icon: 'ri-time-line', color: '#FEB019' },
    { label: t.completed ?? 'Completed', value: data?.completed ?? 0, icon: 'ri-check-double-line', color: '#00E396' },
    { label: t.overdue ?? 'Overdue', value: data?.overdue ?? 0, icon: 'ri-alarm-warning-line', color: '#FF4560' }
  ]

  return (
    <Grid container spacing={3}>
      {cards.map(card => (
        <Grid key={card.label} size={{ xs: 12, sm: 6, md: 2.4 }}>
          {loading ? (
            <Skeleton variant='rounded' height={100} />
          ) : (
            <ModuleStatCard {...card} loading={false} />
          )}
        </Grid>
      ))}
    </Grid>
  )
}

export default AdminSummaryBar
