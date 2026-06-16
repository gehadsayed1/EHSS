import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Link from 'next/link'

import type { UnifiedTaskSummary } from '@/types/unified-task.types'

interface Props {
  summary: UnifiedTaskSummary
  lang: string
  locale: 'ar' | 'en'
}

const STAT_ITEMS = [
  { key: 'total', color: '#1E88E5', icon: 'ri-list-check', bg: '#1E88E512' },
  { key: 'open', color: '#FEB019', icon: 'ri-folder-open-line', bg: '#FEB01912' },
  { key: 'inProgress', color: '#008FFB', icon: 'ri-loader-4-line', bg: '#008FFB12' },
  { key: 'completed', color: '#00E396', icon: 'ri-check-double-line', bg: '#00E39612' },
  { key: 'overdue', color: '#FF4560', icon: 'ri-alarm-warning-line', bg: '#FF456012' }
] as const

const LABELS: Record<'ar' | 'en', Record<string, string>> = {
  en: {
    title: 'Task Radar',
    total: 'Total',
    open: 'Open',
    inProgress: 'In Progress',
    completed: 'Completed',
    overdue: 'Overdue',
    viewAll: 'View All'
  },
  ar: {
    title: 'تتبع المهام بالنظام',
    total: 'المجموع',
    open: 'مفتوحة',
    inProgress: 'قيد التنفيذ',
    completed: 'مكتملة',
    overdue: 'متأخرة',
    viewAll: 'عرض الكل'
  }
}

export function TaskSummaryCard({ summary, lang, locale }: Props) {
  const t = LABELS[locale] ?? LABELS.en
  const isRtl = locale === 'ar'

  const values: Record<string, number> = {
    total: summary.total,
    open: summary.open,
    inProgress: summary.inProgress,
    completed: summary.completed,
    overdue: summary.overdue
  }

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 24px #1E88E520' }
      }}
    >
      <Box sx={{ height: 4, background: 'linear-gradient(135deg,#1E88E5,#1E88E5BB)' }} />
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                flexShrink: 0,
                background: '#1E88E516',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.06)'
              }}
            >
              <i className='ri-radar-line' style={{ fontSize: 18, color: '#1E88E5' }} />
            </Box>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.2 }}>
              {t.title}
            </Typography>
          </Box>
          <Link
            href={`/${lang}/admin-tasks`}
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#1E88E5',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            {t.viewAll}
            <i className={isRtl ? 'ri-arrow-left-s-line' : 'ri-arrow-right-s-line'} style={{ fontSize: 14 }} />
          </Link>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(5, 1fr)', sm: 'repeat(5, 1fr)' },
            gap: { xs: 0.75, sm: 1.5 }
          }}
        >
          {STAT_ITEMS.map(item => (
            <Box
              key={item.key}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
                p: { xs: 1, sm: 1.25 },
                borderRadius: '12px',
                bgcolor: item.bg,
                border: `1px solid ${item.color}18`,
                transition: 'transform 0.15s',
                '&:hover': { transform: 'translateY(-2px)' }
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: `${item.color}18`
                }}
              >
                <i className={item.icon} style={{ fontSize: 16, color: item.color }} />
              </Box>
              <Typography sx={{ fontWeight: 900, fontSize: { xs: '0.85rem', sm: '1.1rem' }, lineHeight: 1, color: item.color }}>
                {values[item.key].toLocaleString()}
              </Typography>
              <Typography
                variant='caption'
                sx={{ fontWeight: 600, color: 'text.secondary', fontSize: { xs: '0.55rem', sm: '0.65rem' }, textAlign: 'center' }}
              >
                {t[item.key]}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  )
}
