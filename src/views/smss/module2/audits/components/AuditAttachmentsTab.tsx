'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import { Box, Typography, Button, Grid, Card, CardContent, alpha, useTheme } from '@mui/material'
import { FileText, Download, Eye, Paperclip } from 'lucide-react'
import { useAuditDetail } from '../AuditDetailContext'

const AuditAttachmentsTab = () => {
  const { audit } = useAuditDetail()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()

  // Placeholder for attachments as DTO doesn't explicitly have them yet
  const attachments: any[] = []

  if (attachments.length === 0) {
    return (
      <Box sx={{ 
        py: 12, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        <Box sx={{ 
          width: 80, 
          height: 80, 
          borderRadius: '50%', 
          bgcolor: alpha(theme.palette.text.secondary, 0.05),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 3
        }}>
          <Paperclip size={40} opacity={0.3} />
        </Box>
        <Typography variant='h6' color='text.secondary' fontWeight={600}>
          {isAr ? 'لا توجد مرفقات حالياً' : 'No attachments found'}
        </Typography>
        <Typography variant='body2' color='text.disabled' sx={{ mt: 1, maxWidth: 300 }}>
          {isAr 
            ? 'لم يتم تحميل أي ملفات لهذا التدقيق بعد.' 
            : 'No files have been uploaded for this audit yet.'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant='subtitle1' fontWeight={700}>
          {isAr ? 'الملفات المرفقة' : 'Attached Files'} ({attachments.length})
        </Typography>
        <Button 
          variant='contained' 
          startIcon={<Paperclip size={18} />}
          sx={{ borderRadius: '8px' }}
        >
          {isAr ? 'إضافة مرفق' : 'Add Attachment'}
        </Button>
      </Box>

      <Grid container spacing={4}>
        {attachments.map((file: any) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={file.id}>
            <Card variant='outlined' sx={{ borderRadius: '12px', '&:hover': { borderColor: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.02) } }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
                  <Box sx={{ 
                    p: 2, 
                    borderRadius: '10px', 
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main'
                  }}>
                    <FileText size={24} />
                  </Box>
                  <Box sx={{ flex: 1, overflow: 'hidden' }}>
                    <Typography variant='subtitle2' noWrap fontWeight={700}>
                      {file.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {file.size} • {file.date}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                  <Button fullWidth size='small' variant='outlined' startIcon={<Eye size={14} />}>
                    {isAr ? 'عرض' : 'View'}
                  </Button>
                  <Button fullWidth size='small' variant='outlined' startIcon={<Download size={14} />}>
                    {isAr ? 'تحميل' : 'Download'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

export default AuditAttachmentsTab
