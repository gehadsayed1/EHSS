import React from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar
} from '@mui/material'
import {
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  Clock
} from 'lucide-react'
import { useTheme } from '@mui/material/styles'
import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

interface InspectionTimelineProps {
  data: InspectionDataType
  isAr: boolean
  t: any
}

const InspectionTimeline: React.FC<InspectionTimelineProps> = ({
  data,
  isAr,
  t
}) => {
  const theme = useTheme()

  return (
    <Box>
      <Typography variant='h6' fontWeight={600} mb={3}>
        {t?.detail?.timeline?.title || 'Inspection Timeline'}
      </Typography>
      
      <Typography color='text.secondary' mb={4}>
        {t?.detail?.timeline?.description || 'Track all actions performed on this inspection with dates and signatures.'}
      </Typography>
      
      {/* Timeline Component */}
      <Box sx={{ position: 'relative' }}>
        {/* Timeline Line */}
        <Box sx={{
          position: 'absolute',
          left: { xs: 20, sm: 24 },
          top: 0,
          bottom: 0,
          width: 2,
          bgcolor: 'divider'
        }} />
        
        {/* Creation Event */}
        <Box sx={{ position: 'relative', mb: 4 }}>
          <Box sx={{
            position: 'absolute',
            left: { xs: 16, sm: 20 },
            top: 24,
            width: 12,
            height: 12,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            border: '3px solid',
            borderColor: 'background.paper'
          }} />
          <Card sx={{ ml: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant='h6' fontWeight={600}>
                  {t?.detail?.timeline?.created || 'Inspection Created'}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {data?.createdAt ? new Date(data.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : 'N/A'}
                </Typography>
              </Box>
              <Typography variant='body2' color='text.secondary' mb={2}>
                {isAr 
                  ? `تم إنشاء التفتيش ${data?.inspectionNumber || 'N/A'} بواسطة ${data?.inspectorName || 'N/A'}`
                  : `Inspection ${data?.inspectionNumber || 'N/A'} created by ${data?.inspectorName || 'N/A'}`
                }
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
                  {data?.inspectorName?.charAt(0) || 'I'}
                </Avatar>
                <Box>
                  <Typography variant='body2' fontWeight={500}>
                    {data?.inspectorName || 'Inspector'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {t?.detail?.timeline?.inspector || 'Inspector'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
        
        {/* Execution Started Event */}
        {data?.startTime && (
          <Box sx={{ position: 'relative', mb: 4 }}>
            <Box sx={{
              position: 'absolute',
              left: { xs: 16, sm: 20 },
              top: 24,
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: 'success.main',
              border: '3px solid',
              borderColor: 'background.paper'
            }} />
            <Card sx={{ ml: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant='h6' fontWeight={600}>
                    {t?.detail?.timeline?.executionStarted || 'Execution Started'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {new Date(data.startTime).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary' mb={2}>
                  {isAr 
                    ? 'تم بدء تنفيذ التفتيش وجمع البيانات'
                    : 'Inspection execution started and data collection began'
                  }
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <PlayCircle size={20} style={{ color: theme.palette.success.main }} />
                  <Typography variant='body2'>
                    {data?.results?.length || 0} {t?.detail?.execution?.itemsInspected || 'items inspected'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}
        
        {/* Completion Event */}
        {data?.endTime && (
          <Box sx={{ position: 'relative', mb: 4 }}>
            <Box sx={{
              position: 'absolute',
              left: { xs: 16, sm: 20 },
              top: 24,
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: 'info.main',
              border: '3px solid',
              borderColor: 'background.paper'
            }} />
            <Card sx={{ ml: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant='h6' fontWeight={600}>
                    {t?.detail?.timeline?.executionCompleted || 'Execution Completed'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {new Date(data.endTime).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary' mb={2}>
                  {isAr 
                    ? 'تم اكتمال تنفيذ التفتيش بنجاح'
                    : 'Inspection execution completed successfully'
                  }
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CheckCircle2 size={20} style={{ color: theme.palette.info.main }} />
                  <Typography variant='body2'>
                    {data?.results?.filter(r => r.isCompliant === true).length || 0} {t?.detail?.execution?.compliant || 'Compliant'} / {data?.results?.filter(r => r.isCompliant === false).length || 0} {t?.detail?.execution?.nonCompliant || 'Non-Compliant'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}
        
        {/* Findings Event */}
        {data?.findings && data.findings.length > 0 && (
          <Box sx={{ position: 'relative', mb: 4 }}>
            <Box sx={{
              position: 'absolute',
              left: { xs: 16, sm: 20 },
              top: 24,
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: 'warning.main',
              border: '3px solid',
              borderColor: 'background.paper'
            }} />
            <Card sx={{ ml: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant='h6' fontWeight={600}>
                    {t?.detail?.timeline?.findingsIdentified || 'Findings Identified'}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {data.findings[0]?.createdAt ? new Date(data.findings[0].createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'}
                  </Typography>
                </Box>
                <Typography variant='body2' color='text.secondary' mb={2}>
                  {isAr 
                    ? `تم اكتشاف ${data.findings.length} مخالفة تتطلب إجراءات تصحيحية`
                    : `${data.findings.length} findings identified requiring corrective actions`
                  }
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AlertTriangle size={20} style={{ color: theme.palette.warning.main }} />
                  <Typography variant='body2'>
                    {data.findings.filter(f => f.correctiveStatusName === 'Open').length || 0} {t?.detail?.timeline?.open || 'Open'} / {data.findings.filter(f => f.correctiveStatusName === 'Closed').length || 0} {t?.detail?.timeline?.closed || 'Closed'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )}
        
        {/* No Events Message */}
        {!data?.startTime && !data?.endTime && (!data?.findings || data.findings.length === 0) && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Clock size={48} style={{ color: theme.palette.text.disabled, marginBottom: 16 }} />
            <Typography variant='h6' color='text.secondary' gutterBottom>
              {t?.detail?.timeline?.noActivity || 'No activity yet'}
            </Typography>
            <Typography color='text.secondary' variant='body2' sx={{ mt: 1 }}>
              {t?.detail?.timeline?.noActivityDescription || 'Inspection activity timeline will appear here'}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default InspectionTimeline
