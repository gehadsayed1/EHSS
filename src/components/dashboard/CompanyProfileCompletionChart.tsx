'use client'

import { useParams } from 'next/navigation'

import Link from 'next/link'

import { Card, CardContent, Box, Typography, Button, LinearProgress, Avatar } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  completedFields: number
  totalFields: number
}

const CompanyProfileCompletionChart = ({ completedFields, totalFields }: Props) => {
  const percentage = totalFields ? Math.round((completedFields / totalFields) * 100) : 0
  const dictionary = useDictionary()
  const { lang: locale } = useParams()

  const color = percentage >= 80 ? '#00E396' : percentage >= 50 ? '#FEB019' : '#FF4560'
  const gradient =
    percentage >= 80
      ? 'linear-gradient(135deg,#00E396,#34D399)'
      : percentage >= 50
        ? 'linear-gradient(135deg,#FEB019,#FFD166)'
        : 'linear-gradient(135deg,#FF4560,#FF7B8A)'

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
      }}
    >
      {/* gradient top bar */}
      <Box sx={{ height: 4, background: gradient }} />

      {/* watermark icon */}
      <Box sx={{ position: 'absolute', bottom: -10, right: -10, opacity: 0.05, pointerEvents: 'none' }}>
        <i className='ri-profile-line' style={{ fontSize: 96, color }} />
      </Box>

      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        {/* header row */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
          <Avatar
            sx={{
              width: 50,
              height: 50,
              borderRadius: '14px',
              background: gradient,
              boxShadow: `0 8px 20px ${color}35`,
              flexShrink: 0
            }}
          >
            <i className='ri-profile-line' style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {dictionary['navigation'].dashboardComps.company_profile_completion}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {dictionary['navigation'].dashboardComps.complete_company_profile}
            </Typography>
          </Box>
        </Box>

        {/* big percentage */}
        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${color}0D, ${color}05)`,
            border: '1px solid',
            borderColor: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>
            {percentage}%
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {dictionary['navigation'].dashboardComps.profile_completion}
          </Typography>
        </Box>

        {/* fields stat row */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 0.5,
            mb: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant='caption' color='text.secondary'>
            {dictionary['navigation'].dashboardComps.company_profile_completion}
          </Typography>
          <Typography variant='caption' fontWeight={700} color='text.primary'>
            {completedFields} / {totalFields}
          </Typography>
        </Box>

        {/* progress bar */}
        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
            <Typography variant='caption' color='text.secondary'>
              {dictionary['navigation'].dashboardComps.profile_completion}
            </Typography>
            <Typography variant='caption' fontWeight={700} color={color}>
              {percentage}%
            </Typography>
          </Box>
          <LinearProgress
            variant='determinate'
            value={percentage}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: 'action.hover',
              '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
            }}
          />
        </Box>

        {/* CTA button */}
        <Button
          fullWidth
          variant='outlined'
          size='small'
          component={Link}
          href={`/${locale}/master-data-compliance-management/company-info`}
          endIcon={<i className='ri-arrow-right-line' style={{ fontSize: 13 }} />}
          sx={{
            borderColor: `${color}35`,
            color,
            fontWeight: 700,
            borderRadius: 2,
            fontSize: '0.78rem',
            '&:hover': { borderColor: color, bgcolor: `${color}08` }
          }}
        >
          {dictionary['navigation'].dashboardComps.Complete}
        </Button>
      </CardContent>
    </Card>
  )
}

export default CompanyProfileCompletionChart
