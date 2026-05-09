import React from 'react'
import { useRouter } from 'next/navigation'
import {
  Card,
  CardContent,
  Stack,
  IconButton,
  Typography,
  Box,
  Grid
} from '@mui/material'
import {
  ArrowLeft,
  ArrowRight,
  Form,
  InspectionPanel
} from 'lucide-react'

interface InspectionHeaderProps {
  data: any
  langValue: string
  resolveTemplateName: (templateId: string, templateName: string) => string
}

const InspectionHeader: React.FC<InspectionHeaderProps> = ({
  data,
  langValue,
  resolveTemplateName
}) => {
  const router = useRouter()

  return (
    <Grid container spacing={0}>
      <Grid size={{ xs: 12 }}>
        <Card sx={{ border: '1px solid var(--mui-palette-divider)' }}>
        <CardContent>
          <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={4}>
            <Stack direction='row' alignItems='center' spacing={4}>
              <IconButton
                onClick={() => router.back()}
                sx={{
                  backgroundColor: 'rgba(var(--mui-palette-customColors-mainChannel), 0.04)',
                  '&:hover': { backgroundColor: 'rgba(var(--mui-palette-customColors-mainChannel), 0.08)' },
                  '& svg': {
                    width: '32px',
                    height: '32px'
                  }
                }}
              >
                {langValue === 'ar' ? <ArrowRight /> : <ArrowLeft />}
              </IconButton>

              <div className='flex items-center justify-center w-14 h-14 bg-(--mui-palette-primary-main) rounded-full shadow-md text-white'>
                <InspectionPanel className='w-8 h-8 text-(--mui-palette-primary-contrastText)' />
              </div>

              <Box>
                <Typography variant='h4' className='font-bold mb-1'>
                  {data.inspectionNumber}
                </Typography>
                <Typography variant='body1' color='text.secondary' className='flex items-center gap-1'>
                  <Form size={16} /> {resolveTemplateName(data.templateId, data.templateName)}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Grid>
    </Grid>
  )
}

export default InspectionHeader
