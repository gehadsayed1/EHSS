'use client'

import { useState } from 'react'

import Link from 'next/link'

import { useSession } from 'next-auth/react'

import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'
import DashboardPrintButton from '@/components/dashboard/DashboardPrintButton'
import DashboardExcelButton from '@/components/dashboard/DashboardExcelButton'
import TaskSummaryWidget from '@/components/dashboard/TaskSummaryWidget'
import CompanyInfoModal from '@/components/ssmsComponents/CompanyInfoModal'
import { buildBusinessExcelSheets } from './businessExcelData'

interface Props {
  company: CompanyInfo | null
  lang: string
  latestPolicy?: SafetyPolicy | null
  taskSummary?: UnifiedTaskSummary | null
  sessionUserId?: string
}

interface InfoField {
  key?: string
  icon: string
  label: string
  color: string
  bgColor: string
  value: string | number | null | undefined
}

const DecorativeBlob = ({ size, top, right, color, opacity = 0.06, className }: { size: number; top: number; right: number; color: string; opacity?: number; className?: string }) => (
  <Box
    className={className}
    sx={{
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle at 30% 30%, ${color}, transparent 70%)`,
      top,
      right,
      opacity,
      pointerEvents: 'none'
    }}
  />
)

const DecorativeHex = ({ size, top, left, color, opacity = 0.04, className }: { size: number; top: number; left: number; color: string; opacity?: number; className?: string }) => (
  <Box
    className={className}
    sx={{
      position: 'absolute',
      width: size,
      height: size * 0.866,
      top,
      left,
      opacity,
      pointerEvents: 'none',
      transform: 'rotate(30deg)',
      background: `linear-gradient(135deg, ${color}, transparent)`,
      clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'
    }}
  />
)

const InfoTile = ({ icon, label, value, color, bgColor }: InfoField) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      p: 1.75,
      borderRadius: '14px',
      bgcolor: bgColor,
      border: '1px solid',
      borderColor: `${color}18`,
      transition: 'transform 0.15s, box-shadow 0.15s',
      height: '100%',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: `0 6px 20px ${color}20`
      }
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        background: `linear-gradient(135deg, ${color}, ${color}BB)`,
        boxShadow: `0 4px 10px ${color}30`,
        '& i': { fontSize: 20, color: '#fff' }
      }}
    >
      <i className={icon} />
    </Box>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={500} sx={{ display: 'block', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant='body2' fontWeight={700} noWrap sx={{ lineHeight: 1.2 }}>
        {value ?? '-'}
      </Typography>
    </Box>
  </Box>
)

export default function BusinessDashboardView({ company, lang, latestPolicy, taskSummary, sessionUserId }: Props) {
  const [openCompanyModal, setOpenCompanyModal] = useState(false)
  const dictionary = useDictionary()
  const locale = lang === 'ar' ? 'ar' : 'en'
  const t = dictionary?.businessDashboard ?? {}
  const { data: session } = useSession()
  const { hasPermission } = useAppPermission()

  const effectiveUserId = sessionUserId || session?.user?.id || ''
  const companyName = locale === 'ar' ? company?.nameAr || company?.name || '-' : company?.name || company?.nameAr || '-'
  const activityName = locale === 'ar' ? company?.activityNameAr || company?.activityName || '-' : company?.activityName || company?.activityNameAr || '-'
  const address = locale === 'ar' ? company?.addressAr || company?.address : company?.address || company?.addressAr
  const logoUrl = company?.logoUrl ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${company.logoUrl}` : null
  const { base64: logoBase64, isLoading: logoLoading } = useBase64Img(logoUrl ?? undefined)

  const policyHref = latestPolicy?.id
    ? `/${locale}/master-data-compliance-management/safety-policy/${latestPolicy.id}`
    : `/${locale}/master-data-compliance-management/safety-policy`

  const infoFields: InfoField[] = [
    { key: 'cr', icon: 'ri-file-list-3-line', label: locale === 'ar' ? 'السجل التجاري' : 'Commercial Register', color: '#1E88E5', bgColor: '#1E88E508', value: company?.commercialRegister },
    { key: 'tax', icon: 'ri-receipt-line', label: locale === 'ar' ? 'الرقم الضريبي' : 'Tax Number', color: '#8C57FF', bgColor: '#8C57FF08', value: company?.taxNumber },
    { key: 'license', icon: 'ri-file-shield-2-line', label: locale === 'ar' ? 'الرخصة الصناعية' : 'Industrial License', color: '#00BFA6', bgColor: '#00BFA608', value: company?.industrialLicense },
    { key: 'activity', icon: 'ri-bar-chart-2-line', label: locale === 'ar' ? 'النشاط' : 'Activity', color: '#FF8C00', bgColor: '#FF8C0008', value: activityName },
    { key: 'phone', icon: 'ri-phone-line', label: locale === 'ar' ? 'الهاتف' : 'Phone', color: '#00E396', bgColor: '#00E39608', value: company?.phoneNumber || company?.phone },
    { key: 'email', icon: 'ri-mail-line', label: 'Email', color: '#FF4560', bgColor: '#FF456008', value: company?.email },
    { key: 'website', icon: 'ri-global-line', label: 'Website', color: '#FEB019', bgColor: '#FEB01908', value: company?.website },
    { key: 'city', icon: 'ri-map-pin-line', label: locale === 'ar' ? 'المدينة' : 'City', color: '#1E88E5', bgColor: '#1E88E508', value: locale === 'ar' ? company?.cityNameAr || company?.cityName : company?.cityName || company?.cityNameAr },
    { key: 'region', icon: 'ri-earth-line', label: locale === 'ar' ? 'المنطقة' : 'Region', color: '#8C57FF', bgColor: '#8C57FF08', value: locale === 'ar' ? company?.regionNameAr || company?.regionName : company?.regionName || company?.regionNameAr },
    { key: 'address', icon: 'ri-building-4-line', label: locale === 'ar' ? 'العنوان' : 'Address', color: '#00BFA6', bgColor: '#00BFA608', value: address },
    { key: 'postal', icon: 'ri-mail-open-line', label: locale === 'ar' ? 'الرمز البريدي' : 'Postal Code', color: '#FF8C00', bgColor: '#FF8C0008', value: company?.postalCode },
    { key: 'employees', icon: 'ri-group-line', label: locale === 'ar' ? 'الموظفين' : 'Employees', color: '#FEB019', bgColor: '#FEB01908', value: company?.employeeCount ?? company?.totalEmployees }
  ]

  const excelSheets = buildBusinessExcelSheets(company, locale, taskSummary, {
    userName: locale === 'ar' ? session?.user?.fullNameAr || session?.user?.fullName : session?.user?.fullName || session?.user?.fullNameAr,
    employeeId: session?.user?.employeeId ?? undefined
  })

  return (
    <DashboardPrintButton headerless>
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 96px)', '@media print': { minHeight: 'auto' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #1E88E5, #005CB8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px #1E88E540'
          }}
        >
          <i className='ri-bar-chart-grouped-line' style={{ fontSize: 24, color: '#fff' }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='h4' fontWeight={800} sx={{ color: '#1E88E5', lineHeight: 1.2 }}>
            {t.title}
          </Typography>
          <Typography variant='body2' color='text.secondary' fontWeight={500}>
            {t.subtitle}
          </Typography>
        </Box>
        <Box className='no-print' sx={{ display: 'flex', gap: 1.5, flexShrink: 0, ml: 'auto', alignItems: 'center' }}>
          <DashboardExcelButton
            sheets={excelSheets}
            filename={`business-dashboard-${locale}`}
            logoBase64={logoBase64}
            loading={logoLoading}
            primaryColor='#1E88E5'
            userInfo={{ userName: locale === 'ar' ? session?.user?.fullNameAr || session?.user?.fullName : session?.user?.fullName || session?.user?.fullNameAr, employeeId: session?.user?.employeeId ?? undefined }}
            locale={locale}
            companyName={companyName}
          />
          <Button
            variant='contained'
            size='small'
            onClick={() => setOpenCompanyModal(true)}
            startIcon={<i className='ri-building-4-line' />}
            sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5 }}
          >
            {dictionary?.module_1?.companyInfo?.companyInformation ?? 'Company Info'}
          </Button>
          <Button
            variant='contained'
            size='small'
            component={Link}
            href={policyHref}
            startIcon={<i className='ri-shield-check-line' />}
            disabled={!latestPolicy?.id}
            sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5 }}
          >
            {dictionary?.module_1?.safetyPolicy?.title ?? 'Safety Policy'}
          </Button>
          {hasPermission(PERMISSIONS.OBSERVATIONS.VIEW) && (
            <Button
              variant='contained'
              size='small'
              component={Link}
              href={`/${locale}/observation`}
              startIcon={<i className='ri-eye-line' />}
              sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5 }}
            >
              {t.myObservations ?? 'My Observations'}
            </Button>
          )}
          {hasPermission(PERMISSIONS.DOCUMENT_LIBRARY.VIEW) && (
            <Button
              variant='contained'
              size='small'
              component={Link}
              href={`/${locale}/document-library`}
              startIcon={<i className='ri-book-open-line' />}
              sx={{ borderRadius: '10px', fontWeight: 600, px: 2.5 }}
            >
              {t.documentLibrary ?? 'Document Library'}
            </Button>
          )}
        </Box>
      </Box>

      {/* Company Profile Card */}
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '20px',
          overflow: 'hidden',
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          '@media print': { flex: 'none' },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: 'linear-gradient(90deg, #1E88E5, #8C57FF, #00E396)'
          }
        }}
      >
        <DecorativeBlob size={500} top={-120} right={-80} color='#1E88E5' opacity={0.07} className='no-print' />
        <DecorativeBlob size={300} top={200} right={100} color='#8C57FF' opacity={0.05} className='no-print' />
        <DecorativeHex size={160} top={60} left={-30} color='#00E396' opacity={0.06} className='no-print' />

        <CardContent sx={{ p: { xs: 3, sm: 4, md: 5 }, '&:last-child': { pb: { xs: 3, sm: 4, md: 5 } }, pt: '34px!important' }}>
          {/* Logo + Identity Row */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'center', sm: 'flex-start' },
              gap: { xs: 2, sm: 3.5 },
              mb: 4,
              pb: 3.5,
              borderBottom: '2px solid',
              borderColor: 'divider'
            }}
          >
            <Avatar
              src={logoUrl ?? undefined}
              alt={companyName}
              sx={{
                width: { xs: 100, sm: 130 },
                height: { xs: 100, sm: 130 },
                bgcolor: 'action.hover',
                fontSize: { xs: 34, sm: 44 },
                fontWeight: 700,
                color: 'primary.main',
                borderRadius: '20px',
                boxShadow: '0 12px 40px rgba(0,0,0,0.1)',
                border: '3px solid',
                borderColor: '#1E88E515',
                flexShrink: 0,
                '& img': { objectFit: 'contain', p: 0.5 }
              }}
            >
              {companyName.charAt(0)}
            </Avatar>
            <Box sx={{ textAlign: { xs: 'center', sm: 'left' }, flex: 1 }}>
              <Typography variant='h3' fontWeight={800} sx={{ lineHeight: 1.15, fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.1rem' } }}>
                {companyName}
              </Typography>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  mt: 0.75,
                  px: 2,
                  py: 0.5,
                  borderRadius: '100px',
                  bgcolor: '#1E88E508',
                  border: '1px solid',
                  borderColor: '#1E88E520'
                }}
              >
                <i className='ri-bar-chart-2-line' style={{ fontSize: 14, color: '#1E88E5' }} />
                <Typography variant='body2' fontWeight={600} color='#1E88E5'>
                  {activityName}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Info Fields Grid */}
          <Grid container spacing={2}>
            {infoFields.map(({ key, ...tileProps }) => (
              <Grid key={key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <InfoTile {...tileProps} />
              </Grid>
            ))}
          </Grid>

          {/* Task Summary Widget inside Company Card */}
          {taskSummary && effectiveUserId && (
            <Box sx={{ mt: 4 }}>
              <TaskSummaryWidget
                taskSummary={taskSummary}
                title={t.quickStats ?? 'Quick Overview'}
                subtitle={t.tasks ?? 'My Tasks'}
                labels={{
                  total: t.totalTasks,
                  open: t.openTasks,
                  inProgress: t.inProgressTasks,
                  completed: t.completedTasks,
                  overdue: t.overdueTasks
                }}
              />
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
      <CompanyInfoModal open={openCompanyModal} setOpen={setOpenCompanyModal} data={company} lang={lang} />
    </DashboardPrintButton>
  )
}