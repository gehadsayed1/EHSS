'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { useDictionary } from '@/contexts/DictionaryContext'
import GaugeChart from '@/views/executive/components/GaugeChart'

type Props = {
  completedFields: number
  totalFields: number
}

const CompanyProfileCompletionChart = ({ completedFields, totalFields }: Props) => {
  const dictionary = useDictionary()
  const d = dictionary['navigation']?.dashboardComps ?? {}
  const color = '#008FFB'
  const gradient = 'linear-gradient(135deg,#008FFB,#4DB8FF)'

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />

      <Box sx={{ position: 'absolute', top: -6, right: -6, opacity: 0.04, pointerEvents: 'none' }}>
        <i className='ri-profile-line' style={{ fontSize: 80, color }} />
      </Box>

      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              flexShrink: 0,
              background: gradient,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `inset 0 -2px 4px rgba(0,0,0,0.06)`
            }}
          >
            <i className='ri-profile-line' style={{ fontSize: 18, color: '#fff' }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.2 }}>
              {d.company_profile_completion}
            </Typography>
          </Box>
        </Box>

        <GaugeChart
          value={completedFields}
          total={totalFields}
          label={d.profile_completion}
          color={color}
          height={140}
        />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Box
            sx={{
              flex: 1,
              p: '6px 10px',
              borderRadius: '10px',
              border: '1px solid',
              borderColor: `${color}1C`,
              background: `${color}07`
            }}
          >
            <Typography sx={{ display: 'block', fontWeight: 800, lineHeight: 1.1, color, fontSize: '0.88rem' }}>
              {completedFields}
            </Typography>
            <Typography color='text.disabled' sx={{ fontSize: '0.7rem', lineHeight: 1.2, fontWeight: 400 }}>
              {d.complete_company_profile}
            </Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              p: '6px 10px',
              borderRadius: '10px',
              border: '1px solid',
              borderColor: `${color}1C`,
              background: `${color}07`
            }}
          >
            <Typography sx={{ display: 'block', fontWeight: 800, lineHeight: 1.1, color, fontSize: '0.88rem' }}>
              {totalFields - completedFields}
            </Typography>
            <Typography color='text.disabled' sx={{ fontSize: '0.7rem', lineHeight: 1.2, fontWeight: 400 }}>
              {d.remaining ?? 'Remaining'}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default CompanyProfileCompletionChart
