'use client'

import React from 'react'

import { useParams } from 'next/navigation'

import { Box, Typography, Card, CardContent, Grid, Stack, alpha, useTheme } from '@mui/material'
import {
  ShieldCheck,
  ClipboardCheck,
  Building2,
  User,
  Calendar,
  FileText,
  Clock,
  MapPin,
  Info
} from 'lucide-react'

import { useAuditDetail } from '../AuditDetailContext'
import { isAuditStatus } from '../utils/auditStatus'

const InfoItem = ({
  icon: Icon,
  label,
  value,
  color = 'primary'
}: {
  icon: any
  label: string
  value: string | React.ReactNode
  color?: string
}) => {
  const theme = useTheme()
  const accentMain = (theme.palette as any)[color]?.main || theme.palette.primary.main

  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        p: 3,
        borderRadius: '16px',
        bgcolor: alpha(accentMain, 0.04),
        border: `1px solid ${alpha(accentMain, 0.1)}`,
        transition: 'all 0.2s ease',
        '&:hover': {
          bgcolor: alpha(accentMain, 0.08),
          transform: 'translateY(-2px)'
        }
      }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 48,
          height: 48,
          borderRadius: '12px',
          bgcolor: alpha(accentMain, 0.1),
          color: accentMain
        }}>
          <Icon size={24} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {label}
          </Typography>
          <Typography variant='body1' color='text.primary' fontWeight={700}>
            {value}
          </Typography>
        </Box>
      </Box>
    </Grid>
  )
}

const AuditOverview = () => {
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { audit } = useAuditDetail()

  if (!audit) return null

  return (
    <Stack spacing={6}>
      <Box>
        <Typography variant='h5' fontWeight={800} mb={4} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <FileText size={24} className='text-primary' />
          {isAr ? 'تفاصيل المراجعة' : 'Audit Details'}
        </Typography>

        <Grid container spacing={3}>
          <InfoItem
            icon={ClipboardCheck}
            label={isAr ? 'نوع المراجعة' : 'Audit Type'}
            value={isAr ? audit.auditTypeNameAr : audit.auditTypeName}
          />
          <InfoItem
            icon={Building2}
            label={isAr ? 'القسم' : 'Department'}
            value={isAr ? audit.departmentNameAr : audit.departmentName}
          />
          <InfoItem
            icon={Calendar}
            label={isAr ? 'التاريخ' : 'Date'}
            value={new Date(audit.auditDate).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          />
          <InfoItem
            icon={User}
            label={isAr ? 'المراجعين' : 'Auditors'}
            value={audit.auditors?.length > 0
              ? audit.auditors.map(a => isAr ? a.nameAr : a.name).join(', ')
              : (isAr ? 'غير محدد' : 'Not specified')}
          />
          <InfoItem
            icon={ShieldCheck}
            label={isAr ? 'الحالة' : 'Status'}
            value={isAr ? audit.statusNameAr : audit.statusName}
            color={
              isAuditStatus(audit.status, audit.statusName, 'completed', 'closed', 'signed')
                ? 'success'
                : 'warning'
            }
          />
          <InfoItem
            icon={Clock}
            label={isAr ? 'تاريخ الإنشاء' : 'Created At'}
            value={new Date(audit.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          />
        </Grid>
      </Box>

      {audit.description && (
        <Box>
          <Typography variant='h6' fontWeight={700} mb={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Info size={20} className='text-primary' />
            {isAr ? 'الوصف' : 'Description'}
          </Typography>
          <Card variant='outlined' sx={{ borderRadius: '12px', bgcolor: 'action.hover', border: 'none' }}>
            <CardContent>
              <Typography variant='body1' color='text.secondary' sx={{ lineHeight: 1.7 }}>
                {isAr ? audit.descriptionAr || audit.description : audit.description}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      )}
    </Stack>
  )
}

export default AuditOverview
