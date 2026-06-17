import { Card, CardContent, Grid, Typography, Box } from '@mui/material'

import type { JSARiskSummary } from '@/types/jsa/index'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = { stepsCount: number; summary: JSARiskSummary }

const JSARiskSummaryBar = ({ stepsCount, summary }: Props) => {
  const t = useRiskTranslations()
  const s = t?.statistics?.cards
  const j = t?.jsa?.columns

  const stats = [
    { label: j?.steps, value: stepsCount, icon: 'ri-list-check-2', color: 'primary.main' },
    { label: s?.totalHazards, value: summary.totalHazards, icon: 'ri-alert-line', color: 'error.main' },
    { label: s?.totalControls, value: summary.totalControls, icon: 'ri-shield-check-line', color: 'success.main' },
    {
      label: t?.statistics?.cards?.totalJSAs?.replace('JSAs', 'PPE') ?? 'PPE Types',
      value: summary.totalRequiredPPE.length,
      icon: 'ri-hard-hat-line',
      color: 'warning.main'
    },
    {
      label: s?.highRiskHazards ?? 'High-Risk Hazards',
      value: summary.highRiskHazardCount,
      icon: 'ri-error-warning-line',
      color: 'error.dark'
    }
  ]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent sx={{ py: '16px !important' }}>
        <Grid container>
          {stats.map((stat, index) => (
            <Grid size={{ xs: 6, sm: 3, md: 2.4 }} key={stat.label}>
              <Box
                sx={{
                  textAlign: 'center',
                  py: 1,
                  px: 2,
                  borderRight: index < stats.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider'
                }}
              >
                <Box sx={{ color: stat.color, mb: 0.75 }}>
                  <i className={stat.icon} style={{ fontSize: 22 }} />
                </Box>
                <Typography variant='h5' fontWeight={700} lineHeight={1}>
                  {stat.value}
                </Typography>
                <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5 }}>
                  {stat.label}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}

export default JSARiskSummaryBar
