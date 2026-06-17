'use client'

import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { TaskSummaryCard } from '@/components/dashboard/TaskSummaryCard'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { CompanyInfo } from '@/server/queries/companyQueries'
import type { UnifiedTaskSummary } from '@/types/unified-task.types'

interface Props {
  company: CompanyInfo | null
  taskSummary: UnifiedTaskSummary | null
  lang: string
}

const CompanyInfoRow = ({ label, value }: { label: string; value?: string | number | null }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant='body2' fontWeight={600} color='text.secondary'>
      {label}
    </Typography>
    <Typography variant='body2' fontWeight={500} textAlign='right' sx={{ maxWidth: '60%', wordBreak: 'break-word' }}>
      {value ?? '-'}
    </Typography>
  </Box>
)

const SectionHeader = ({ icon, title, color }: { icon: string; title: string; color: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '10px',
        background: `linear-gradient(135deg, ${color}, ${color}BB)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 4px 12px ${color}30`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: '#fff' }} />
    </Box>
    <Typography variant='h6' fontWeight={700} color={color}>
      {title}
    </Typography>
  </Box>
)

export default function BusinessDashboardView({ company, taskSummary, lang }: Props) {
  const dictionary = useDictionary()
  const locale = lang === 'ar' ? 'ar' : 'en'
  const t = dictionary?.businessDashboard ?? {}
  const companyName = locale === 'ar' ? company?.nameAr || company?.name || '-' : company?.name || company?.nameAr || '-'
  const activityName = locale === 'ar' ? company?.activityNameAr || company?.activityName || '-' : company?.activityName || company?.activityNameAr || '-'
  const cityName = locale === 'ar' ? company?.cityNameAr || company?.cityName || '-' : company?.cityName || company?.cityNameAr || '-'
  const regionName = locale === 'ar' ? company?.regionNameAr || company?.regionName || '-' : company?.regionName || company?.regionNameAr || '-'
  const logoUrl = company?.logoUrl ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${company.logoUrl}` : null

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Box
          sx={{
            width: 46,
            height: 46,
            borderRadius: 2,
            background: 'linear-gradient(135deg, #1E88E5, #1E88E5BB)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 18px #1E88E535'
          }}
        >
          <i className='ri-bar-chart-grouped-line' style={{ fontSize: 22, color: '#fff' }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='h5' fontWeight={800} color='#1E88E5'>
            {t.title}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {t.subtitle}
          </Typography>
        </Box>
        <Divider sx={{ flex: 1, borderColor: '#1E88E520' }} />
      </Box>

      {/* Company Info Split Card */}
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          mb: 3,
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: 'linear-gradient(90deg, #1E88E5, #00E396)'
          }
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } }, pt: '28px!important' }}>
          <Grid container spacing={3}>
            {/* Left column — Logo + Identity */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 2,
                  py: 2
                }}
              >
                <Avatar
                  src={logoUrl ?? undefined}
                  alt={companyName}
                  sx={{
                    width: 120,
                    height: 120,
                    bgcolor: 'action.hover',
                    fontSize: 40,
                    fontWeight: 700,
                    color: 'primary.main',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    '& img': { objectFit: 'contain' }
                  }}
                >
                  {companyName.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant='h6' fontWeight={700}>
                    {companyName}
                  </Typography>
                  <Typography variant='caption' color='text.secondary'>
                    {activityName}
                  </Typography>
                </Box>
                <Box sx={{ width: '100%', maxWidth: 260, mt: 1 }}>
                  <CompanyInfoRow label='Email' value={company?.email} />
                  <CompanyInfoRow
                    label={locale === 'ar' ? 'هاتف' : 'Phone'}
                    value={company?.phoneNumber || company?.phone}
                  />
                  <CompanyInfoRow label='Website' value={company?.website} />
                </Box>
              </Box>
            </Grid>

            {/* Right column — Company Details */}
            <Grid size={{ xs: 12, md: 8 }}>
              <SectionHeader icon='ri-building-2-line' title={t.companyInfo} color='#1E88E5' />
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                <Box>
                  <CompanyInfoRow label={locale === 'ar' ? 'السجل التجاري' : 'Commercial Register'} value={company?.commercialRegister} />
                  <CompanyInfoRow label={locale === 'ar' ? 'الرقم الضريبي' : 'Tax Number'} value={company?.taxNumber} />
                  <CompanyInfoRow label={locale === 'ar' ? 'الرخصة الصناعية' : 'Industrial License'} value={company?.industrialLicense} />
                  <CompanyInfoRow label={locale === 'ar' ? 'النشاط' : 'Activity'} value={activityName} />
                </Box>
                <Box>
                  <CompanyInfoRow label={locale === 'ar' ? 'المدينة' : 'City'} value={cityName} />
                  <CompanyInfoRow label={locale === 'ar' ? 'المنطقة' : 'Region'} value={regionName} />
                  <CompanyInfoRow label={locale === 'ar' ? 'العنوان' : 'Address'} value={locale === 'ar' ? company?.addressAr || company?.address : company?.address || company?.addressAr} />
                  <CompanyInfoRow label={locale === 'ar' ? 'الموظفين' : 'Employees'} value={company?.employeeCount ?? company?.totalEmployees} />
                </Box>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Task Summary */}
      {taskSummary && (
        <TaskSummaryCard summary={taskSummary} lang={lang} locale={locale} />
      )}
    </Box>
  )
}
