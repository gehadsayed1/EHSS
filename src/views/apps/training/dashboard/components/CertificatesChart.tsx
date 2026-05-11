'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import LinearProgress from '@mui/material/LinearProgress'

import type { TrainingStatisticsUI } from '@/services/trainingService'

interface Props {
  statistics: TrainingStatisticsUI
  dictionary: any
}

const color = '#FEB019'
const gradient = 'linear-gradient(135deg,#FEB019,#FFD166)'

const CertificatesChart = ({ statistics, dictionary }: Props) => {
  const d = dictionary.training?.charts ?? {}
  const total = statistics.totalCertificates || 1
  const maxCount = Math.max(...statistics.certificatesByProgram.map(i => i.count), 1)

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s',
        '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 16px 40px ${color}1A` }
      }}
    >
      <Box sx={{ height: 4, background: gradient }} />
      <Box sx={{ position: 'absolute', top: -8, right: -8, opacity: 0.05, pointerEvents: 'none' }}>
        <i className='ri-award-line' style={{ fontSize: 110, color }} />
      </Box>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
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
            <i className='ri-award-line' style={{ fontSize: 24, color: '#fff' }} />
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant='subtitle1' fontWeight={700} lineHeight={1.2}>
              {d.certificatesByProgram ?? 'Certificates by Program'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {d.certificatesDistribution ?? 'Distribution of certificates by program'}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg,${color}0D,${color}05)`,
            border: '1px solid',
            borderColor: `${color}20`,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Typography variant='h3' fontWeight={900} color={color} lineHeight={1}>
            {statistics.totalCertificates}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {d.certificatesByProgram ?? 'Total Certificates'}
          </Typography>
        </Box>

        <Box>
          {statistics.certificatesByProgram.map(item => {
            const p = Math.round((item.count / maxCount) * 100)
            return (
              <Box key={item.programName} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                  <Typography variant='caption' color='text.secondary' noWrap sx={{ maxWidth: '70%' }}>
                    {item.programName}
                  </Typography>
                  <Typography variant='caption' fontWeight={700} color={color}>
                    {item.count}{' '}
                    <Typography component='span' variant='caption' color='text.disabled'>
                      ({Math.round((item.count / total) * 100)}%)
                    </Typography>
                  </Typography>
                </Box>
                <LinearProgress
                  variant='determinate'
                  value={p}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: 'action.hover',
                    '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 }
                  }}
                />
              </Box>
            )
          })}
          {statistics.certificatesByProgram.length === 0 && (
            <Typography variant='caption' color='text.disabled'>
              {d.noData ?? 'No data available'}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

export default CertificatesChart
