import { Card, CardContent, Grid, Typography, Box } from '@mui/material'
import type { JSAResponse } from '@/services/jsaService'

type Props = {
  jsa: JSAResponse
}

type MetaItem = {
  label: string
  value: string
  icon: string
}

const JSAMetaGrid = ({ jsa }: Props) => {
  const items: MetaItem[] = [
    {
      label: 'Location',
      value: jsa.locationName ?? '—',
      icon: 'ri-map-pin-line'
    },
    {
      label: 'Department',
      value: jsa.departmentName ?? '—',
      icon: 'ri-building-line'
    },
    {
      label: 'Created By',
      value: jsa.createdByName,
      icon: 'ri-user-line'
    },
    {
      label: 'Expiry Date',
      value: jsa.expiryDate ? new Date(jsa.expiryDate).toLocaleDateString() : 'No expiry',
      icon: 'ri-calendar-event-line'
    }
  ]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent sx={{ py: '20px !important' }}>
        <Grid container spacing={3}>
          {items.map(item => (
            <Grid size={{ xs: 6, sm: 3 }} key={item.label}>
              <Typography variant='caption' color='text.secondary' display='block' sx={{ mb: 0.5 }}>
                {item.label}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <i className={item.icon} style={{ fontSize: 14, opacity: 0.55 }} />
                <Typography variant='body2' fontWeight={600}>
                  {item.value}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}

export default JSAMetaGrid
