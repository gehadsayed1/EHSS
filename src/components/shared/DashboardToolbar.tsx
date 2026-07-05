'use client'

import { Box, Button, Typography } from '@mui/material'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

import DashboardExcelButton from '@/components/dashboard/DashboardExcelButton'
import type { ExcelSheet } from '@/components/dashboard/DashboardExcelButton'
import type { DashboardPrintButtonHandle } from '@/components/dashboard/DashboardPrintButton'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

interface DashboardToolbarProps {
  title: string
  subtitle?: string
  printRef: React.RefObject<DashboardPrintButtonHandle | null>
  excelSheets: ExcelSheet[]
  filename: string
  loading?: boolean
  primaryColor?: string
  printLabel?: string
}

export default function DashboardToolbar({
  title,
  subtitle,
  printRef,
  excelSheets,
  filename,
  loading,
  primaryColor = '#008FFB',
  printLabel = 'Print'
}: DashboardToolbarProps) {
  const params = useParams()
  const locale = (params?.lang as string) ?? 'en'
  const { data: session } = useSession()
  const { base64: logoBase64, isLoading: logoLoading } = useBase64Img()

  const userName =
    locale === 'ar'
      ? session?.user?.fullNameAr || session?.user?.fullName
      : session?.user?.fullName || session?.user?.fullNameAr

  return (
    <Box className='no-print' sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 2 }}>
      <Box sx={{ flex: 1 }}>
        <Typography variant='h4' fontWeight={700}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant='body2' color='text.secondary'>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5, flexShrink: 0, alignItems: 'center' }}>
        <DashboardExcelButton
          sheets={excelSheets}
          filename={filename}
          logoBase64={logoBase64}
          loading={loading || logoLoading}
          primaryColor={primaryColor}
          userInfo={{ userName: userName ?? undefined, employeeId: session?.user?.employeeId ?? undefined }}
          locale={locale}
        />
        <Button
          variant='outlined'
          startIcon={<i className='ri-printer-line' />}
          onClick={() => printRef.current?.print()}
          sx={{ borderRadius: 1, fontWeight: 600, textTransform: 'none' }}
        >
          {printLabel}
        </Button>
      </Box>
    </Box>
  )
}
