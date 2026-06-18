'use client'

import { useEffect, useState, useRef, useMemo } from 'react'

import { useRouter, useParams } from 'next/navigation'

import { createPortal } from 'react-dom'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'
import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { ShowAttachmentDialog } from '../ShowAttachmentsDialog'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface SafetyPolicyViewPageProps {
  policyId: string
}

const SafetyPolicyViewPage = ({ policyId }: SafetyPolicyViewPageProps) => {
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const isRtl = locale === 'ar'

  const dictionary = useDictionary()
  const dict = dictionary?.module_1?.safetyPolicy?.safetyPolicyView ?? {}
  const shared = dictionary?.shared ?? {}
  const { base64: base64Logo } = useBase64Img()

  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [policy, setPolicy] = useState<SafetyPolicy | null>(null)
  const [sections, setSections] = useState<any[]>([])
  const [approvals, setApprovals] = useState<any[]>([])
  const [distributions, setDistributions] = useState<any[]>([])
  const printRef = useRef<HTMLDivElement | null>(null)

  const distributedDepartments = distributions.filter(d => d.departmentId && d.departmentName)
  const distributedEmployees = distributions.filter(d => d.employeeId && d.employeeName)
  const distributedEntities = distributions.filter(d => d.externalEntityId)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchFullPolicyData = async (id: string) => {
      setLoading(true)

      try {
        const results = await Promise.allSettled([
          safetyPolicyService.getPolicyById(id),
          safetyPolicyService.getPolicySections(id, { PageSize: 1000 }),
          safetyPolicyService.getPolicyApprovals(id, { PageSize: 1000 }),
          safetyPolicyService.getPolicyDistributions(id, { PageSize: 1000 })
        ])

        const [policyResult, sectionsResult, approvalsResult, distributionsResult] = results

        if (policyResult.status === 'fulfilled' && policyResult.value?.data) setPolicy(policyResult.value.data)
        else console.error('getPolicyById failed:', (policyResult as PromiseRejectedResult).reason)

        if (sectionsResult.status === 'fulfilled') setSections(sectionsResult.value?.data?.items || [])
        else console.error('getPolicySections failed:', (sectionsResult as PromiseRejectedResult).reason)

        if (approvalsResult.status === 'fulfilled') setApprovals(approvalsResult.value?.data?.items || [])
        else console.error('getPolicyApprovals failed:', (approvalsResult as PromiseRejectedResult).reason)

        if (distributionsResult.status === 'fulfilled') setDistributions(distributionsResult.value?.data?.items || [])
        else console.error('getPolicyDistributions failed:', (distributionsResult as PromiseRejectedResult).reason)
      } catch (error) {
        console.error('Failed to fetch full policy data for view', error)
      } finally {
        setLoading(false)
      }
    }

    if (policyId) {
      fetchFullPolicyData(policyId)
    }
  }, [policyId])

  useEffect(() => {
    if (policy) {
      document.title = policy.policyNumber || dict.title
    }

    return () => {
      document.title = 'SSMS'
    }
  }, [policy, dict.title])

  const handlePrint = async () => {
    const fileName = `${(policy?.policyNumber || dict.title || 'safety-policy')
      .replace(/\s+/g, '-')
      .toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`

    await exportToPdfWithFileName(printRef.current, fileName)
  }

  const lightPrintTheme = useMemo(
    () =>
      createTheme({
        palette: { mode: 'light' },
        typography: { fontSize: 13.125 },
        spacing: (factor: number) => `${0.25 * factor}rem`
      }),
    []
  )

  const renderPrintableContent = (printMode = false) => (
    <Box
      component='div'
      ref={printMode ? printRef : null}
      id={printMode ? 'pdf-root' : undefined}
      data-pdf-root={printMode ? true : undefined}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      sx={
        printMode
          ? {
              position: 'fixed',
              left: '-10000px',
              top: 0,
              width: '210mm',
              minHeight: '297mm',
              bgcolor: '#ffffff',
              color: '#000000',
              pt: 10,
              pb: 8,
              pl: 8,
              pr: 8,
              zIndex: -1,
              overflow: 'visible',
              '& *': {
                borderRadius: '0 !important',
                letterSpacing: '0 !important',
                wordSpacing: 'normal !important',
                textRendering: 'optimizeLegibility !important',
                fontFamily: "'Cairo', sans-serif !important"
              }
            }
          : { width: '100%', bgcolor: 'background.paper', color: 'text.primary', p: 0 }
      }
    >
      <style>
        {`
        #pdf-root * {
            border-radius: 0 !important;
            letter-spacing: 0 !important;
            text-rendering: optimizeLegibility !important;
            font-variant-ligatures: common-ligatures !important;
        }
        #pdf-root .MuiTypography-colorTextSecondary {
          color: #666666 !important;
        }
        #pdf-root .MuiTypography-colorPrimary {
          color: #1a73e8 !important;
        }
        @media print {
          body { background: #fff; }
        }
      `}
      </style>

      <Box data-pdf-header>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 3,
            px: 6,
            pt: 4,
            gap: 4
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {base64Logo && <img src={base64Logo} alt='Logo' style={{ height: 45, width: 'auto' }} />}
            <Box
              sx={{
                height: 40,
                borderRight: isRtl ? 'none' : '2px solid #e0e0e0',
                borderLeft: isRtl ? '2px solid #e0e0e0' : 'none',
                mx: 1
              }}
            />
            <Box sx={{ textAlign: isRtl ? 'right' : 'left' }}>
              <Typography
                variant='subtitle1'
                sx={{
                  fontWeight: 800,
                  color: 'primary.main',
                  fontFamily: "'Cairo', sans-serif",
                  fontSize: '14px',
                  wordBreak: 'break-word',
                  lineHeight: 1.2
                }}
              >
                {dict.title}
              </Typography>
              <Typography variant='caption' sx={{ display: 'block', color: '#666', mt: 0.5, fontSize: '11px' }}>
                {new Date().toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: isRtl ? 'row' : 'row-reverse' }}>
            <Box sx={{ textAlign: isRtl ? 'left' : 'right' }}>
              <Typography variant='h6' sx={{ fontWeight: 900, color: '#32475c', fontSize: '16px', lineHeight: 1 }}>
                EHSS
              </Typography>
              <Typography variant='caption' sx={{ color: '#666', fontWeight: 600, fontSize: '11px' }}>
                {isRtl ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
              </Typography>
            </Box>
            <Box
              sx={{
                height: 40,
                borderRight: isRtl ? 'none' : '2px solid #e0e0e0',
                borderLeft: isRtl ? '2px solid #e0e0e0' : 'none',
                mx: 1
              }}
            />
            <img
              src='/images/logos/SSMS_Logo.png'
              alt='System Main Logo'
              style={{ height: 45, width: 'auto', objectFit: 'contain' }}
            />
          </Box>
        </Box>
        <Divider sx={{ mb: 3, borderBottomWidth: 2 }} />
      </Box>

      <Box
        data-pdf-content
        sx={{
          px: 4,
          ...(printMode
            ? {
                // ensure content is clearly visible when printed
                pt: 10,
                pb: 6,
                bgcolor: '#ffffff !important',
                color: '#000000 !important'
              }
            : {})
        }}
      >
        <Stack spacing={2}>
          <Card
            elevation={0}
            sx={{
              border: 'none',
              boxShadow: 'none',
              borderInlineStart: '4px solid #1976d2'
            }}
          >
            <CardContent sx={{ p: '14px !important' }}>
              <Typography variant='h6' sx={{ fontSize: '14px', fontWeight: 700, mb: 2 }}>
                {dict.basicInfo}
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 3 }}>
                  <Typography variant='caption' color='textSecondary' sx={{ fontSize: '11px', display: 'block' }}>
                    {dict.policyNumber}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>{policy?.policyNumber || '-'}</Typography>
                </Grid>
                <Grid size={{ xs: 3 }}>
                  <Typography variant='caption' color='textSecondary' sx={{ fontSize: '11px', display: 'block' }}>
                    {dict.version}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>{policy?.version || '-'}</Typography>
                </Grid>
                <Grid size={{ xs: 3 }}>
                  <Typography variant='caption' color='textSecondary' sx={{ fontSize: '11px', display: 'block' }}>
                    {dict.status}
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    {policy?.status && (
                      <Chip
                        label={policy.status.toLowerCase() === 'active' ? dict.active : dict.inactive}
                        size='small'
                        sx={{ fontSize: '11px', height: '20px' }}
                      />
                    )}
                  </Box>
                </Grid>
                <Grid size={{ xs: 3 }}>
                  <Typography variant='caption' color='textSecondary' sx={{ fontSize: '11px', display: 'block' }}>
                    {dict.department}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', fontWeight: 500 }}>
                    {policy?.ownerDepartmentName || '-'}
                  </Typography>
                </Grid>

                {policy?.pdfUrl && !printMode && (
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ mt: 1 }}>
                      <Typography variant='caption' color='textSecondary' display='block' sx={{ mb: 1 }}>
                        ملف السياسة (PDF)
                      </Typography>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          variant: 'outlined',
                          color: 'secondary',
                          size: 'small',
                          fullWidth: false,
                          sx: { minWidth: 180 },
                          children: dictionary.module_1.safetyPolicy.viewPdf,
                          startIcon: <i className='ri-file-pdf-line' />
                        }}
                        dialog={ShowAttachmentDialog}
                        dialogProps={{
                          attachments: [
                            {
                              id: policy.id || 'pdf-main',
                              url: policy.pdfUrl,
                              fileName: String(policy.pdfUrl).split('/').pop() || 'policy_document.pdf'
                            }
                          ]
                        }}
                      />
                    </Box>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          <Stack spacing={1.5}>
            <Typography variant='h6' sx={{ fontSize: '14px', fontWeight: 700 }}>
              {dict.content}
            </Typography>

            {sections.map((section, index) => (
              <Card
                key={section.id || index}
                elevation={0}
                sx={{
                  border: 'none',
                  boxShadow: 'none',
                  borderBottom: '1px solid #1976d2',

                  /* borderInlineStart: '4px solid #1976d2', */
                  breakInside: 'avoid',
                  pageBreakInside: 'avoid',
                  mb: 2
                }}
              >
                <CardContent sx={{ p: '12px !important' }}>
                  <Typography variant='subtitle1' color='primary' sx={{ fontSize: '13px', fontWeight: 700, mb: 1.5 }}>
                    {section.sectionNumber || index + 1}.{' '}
                    {locale === 'ar' ? section.titleAr || section.title : section.title}
                  </Typography>
                  <Grid container spacing={3} sx={{ flexDirection: isRtl ? 'row' : 'row' }}>
                    <Grid size={{ xs: 6 }} sx={{ px: 1 }}>
                      <Typography
                        variant='caption'
                        color='textSecondary'
                        sx={{ fontSize: '10px', display: 'block', mb: 0.5, fontWeight: 600 }}
                      >
                        {dict.arabic}
                      </Typography>
                      <Typography
                        sx={{ whiteSpace: 'pre-line', fontSize: '12px', lineHeight: 1.6, color: '#222' }}
                        dir='rtl'
                      >
                        {section.contentAr || '-'}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6 }} sx={{ px: 1 }}>
                      <Typography
                        variant='caption'
                        color='textSecondary'
                        sx={{ fontSize: '10px', display: 'block', mb: 0.5, fontWeight: 600 }}
                      >
                        {dict.english}
                      </Typography>
                      <Typography sx={{ whiteSpace: 'pre-line', fontSize: '12px', lineHeight: 1.6, color: '#222' }}>
                        {section.content || '-'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Card
            elevation={0}
            sx={{
              border: 'none',
              boxShadow: 'none',
              borderBottom: '1px solid #1976d2',

              /* borderInlineStart: '4px solid #1976d2', */
              pageBreakInside: 'avoid'
            }}
          >
            <CardContent sx={{ p: '14px !important' }}>
              <Typography variant='h6' sx={{ fontSize: '14px', fontWeight: 700, mb: 2 }}>
                {dict.approvals}
              </Typography>
              <Grid container spacing={2}>
                {approvals.map((item, idx) => {
                  const signatureSrc =
                    item.biometricData && item.biometricData.startsWith('data:image')
                      ? item.biometricData
                      : item.biometricData
                        ? `data:image/png;base64,${item.biometricData}`
                        : item.signatureImageUrl

                  return (
                    <Grid size={{ xs: 6 }} key={item.id || idx}>
                      <Card
                        elevation={0}
                        sx={{
                          border: 'none',
                          boxShadow: 'none',
                          height: '100%',
                          bgcolor: '#ffffff'
                        }}
                      >
                        <CardContent sx={{ p: '12px !important' }}>
                          <Typography variant='subtitle2' sx={{ fontSize: '12px', fontWeight: 700, color: '#333' }}>
                            {locale === 'ar' ? item.approverRoleAr || item.approverRole : item.approverRole}
                          </Typography>
                          <Typography variant='body2' sx={{ fontSize: '12px', mt: 0.5, color: '#666' }}>
                            {item.approverName || '-'}
                          </Typography>

                          {signatureSrc && (
                            <Box
                              component='img'
                              src={signatureSrc}
                              alt='signature'
                              sx={{
                                height: 45,
                                mt: 1,
                                display: 'block',
                                objectFit: 'contain',
                                backgroundColor: 'transparent'
                              }}
                            />
                          )}
                          <Box mt={1}>
                            <Chip
                              label={item.isSigned || item.biometricData ? dict.signed : dict.notSigned}
                              size='small'
                              color={item.isSigned || item.biometricData ? 'success' : 'default'}
                              variant='outlined'
                              sx={{ fontSize: '10px', height: '18px' }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  )
                })}
              </Grid>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              border: 'none',
              boxShadow: 'none',
              borderBottom: '1px solid #1976d2',

              /* borderInlineStart: '4px solid #1976d2', */
              pageBreakInside: 'avoid'
            }}
          >
            <CardContent sx={{ p: '14px !important' }}>
              <Typography variant='h6' sx={{ fontSize: '14px', fontWeight: 700, mb: 2 }}>
                {dict.distribution}
              </Typography>

              <Stack spacing={2}>
                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0', boxShadow: 'none' }}>
                  <Table size='small'>
                    <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: '700', fontSize: '11px', py: 1 }}>
                          {dict.departmentsCount} ({distributedDepartments.length})
                        </TableCell>
                        <TableCell sx={{ fontWeight: '700', fontSize: '11px', py: 1 }}>
                          {dict.employeesCount} ({distributedEmployees.length})
                        </TableCell>
                        <TableCell sx={{ fontWeight: '700', fontSize: '11px', py: 1 }}>
                          {dict.externalEntities} ({distributedEntities.length})
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {Array.from({
                        length: Math.max(
                          distributedDepartments.length,
                          distributedEmployees.length,
                          distributedEntities.length,
                          1
                        )
                      }).map((_, index) => (
                        <TableRow key={index} hover>
                          <TableCell align='left' sx={{ verticalAlign: 'top', py: 0.8, fontSize: '11px' }}>
                            {distributedDepartments[index] ? (
                              <Typography sx={{ fontSize: '11px' }}>
                                • {distributedDepartments[index].departmentName}
                              </Typography>
                            ) : index === 0 ? (
                              <Typography sx={{ fontSize: '11px', color: '#999' }}>-</Typography>
                            ) : null}
                          </TableCell>
                          <TableCell align='left' sx={{ verticalAlign: 'top', py: 0.8, fontSize: '11px' }}>
                            {distributedEmployees[index] ? (
                              <Typography sx={{ fontSize: '11px' }}>
                                • {distributedEmployees[index].employeeName}
                              </Typography>
                            ) : index === 0 ? (
                              <Typography sx={{ fontSize: '11px', color: '#999' }}>-</Typography>
                            ) : null}
                          </TableCell>
                          <TableCell align='left' sx={{ verticalAlign: 'top', py: 0.8, fontSize: '11px' }}>
                            {distributedEntities[index] ? (
                              <Typography sx={{ fontSize: '11px' }}>
                                • {distributedEntities[index].externalEntityName}
                              </Typography>
                            ) : index === 0 ? (
                              <Typography sx={{ fontSize: '11px', color: '#999' }}>-</Typography>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {distributions[0]?.notes && (
                  <Box sx={{ mt: 0.5, p: 1.5, bgcolor: '#f9f9f9' }}>
                    <Typography sx={{ fontSize: '11px', lineHeight: 1.4 }}>
                      <strong>{dict.notes}:</strong> {distributions[0].notes}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  )

  return (
    <>
      <Box className='flex bs-full justify-center'>
        <Box
          className='flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]'
          sx={{
            minHeight: '100vh'
          }}
        >
          <Box className='flex flex-col w-full'>
            <Box className='px-8 py-4 bg-[var(--mui-palette-primary-lighterOpacity)]'>
              <Box className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
                <Box className='flex items-center gap-4'>
                  <Button
                    variant='outlined'
                    color='secondary'
                    startIcon={<i className='ri-arrow-left-line' />}
                    onClick={() => router.back()}
                  >
                    {dictionary.shared?.back || 'Back'}
                  </Button>
                  <Typography className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>
                    {policy?.policyNumber || dict.title}
                  </Typography>
                </Box>
                <Box className='flex gap-4'>
                  <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.VIEW}>
                    <Button
                      onClick={handlePrint}
                      variant='contained'
                      color='secondary'
                      startIcon={<i className='ri-printer-line' />}
                    >
                      {dictionary.shared?.Print || 'Print'}
                    </Button>
                  </PermissionGate>
                </Box>
              </Box>
            </Box>

            <Box className='p-6 flex-1 w-full'>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      border: '3px solid',
                      borderColor: 'primary.main',
                      borderTopColor: 'transparent',
                      animation: 'spin 0.8s linear infinite',
                      '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                    }}
                  />
                  <Typography variant='body2' color='text.secondary' sx={{ ml: 2 }}>
                    {dictionary.shared?.Loading}
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={3}>
                  {/* Basic Info */}
                  <Card>
                    <CardContent>
                      <Typography variant='h6' gutterBottom>
                        {dict.basicInfo}
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='caption' color='textSecondary'>
                            {dict.policyNumber}
                          </Typography>
                          <Typography>{policy?.policyNumber || '-'}</Typography>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='caption' color='textSecondary'>
                            {dict.version}
                          </Typography>
                          <Typography>{policy?.version || '-'}</Typography>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='caption' color='textSecondary'>
                            {dict.status}
                          </Typography>
                          <Box>
                            {policy?.status && (
                              <Chip
                                label={policy.status.toLowerCase() === 'active' ? dict.active : dict.inactive}
                                color={policy.status.toLowerCase() === 'active' ? 'success' : 'default'}
                                size='small'
                              />
                            )}
                          </Box>
                        </Grid>

                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='caption' color='textSecondary'>
                            {dict.department}
                          </Typography>
                          <Typography>{policy?.ownerDepartmentName || '-'}</Typography>
                        </Grid>

                        {policy?.pdfUrl && (
                          <Grid size={{ xs: 12 }}>
                            <Box sx={{ mt: 1 }}>
                              <Typography variant='caption' color='textSecondary' display='block' sx={{ mb: 1 }}>
                                ملف السياسة (PDF)
                              </Typography>
                              <OpenDialogOnElementClick
                                element={Button}
                                elementProps={{
                                  variant: 'outlined',
                                  color: 'secondary',
                                  size: 'small',
                                  fullWidth: false,
                                  sx: { minWidth: 180 },
                                  children: dictionary.module_1.safetyPolicy.viewPdf,
                                  startIcon: <i className='ri-file-pdf-line' />
                                }}
                                dialog={ShowAttachmentDialog}
                                dialogProps={{
                                  attachments: [
                                    {
                                      id: policy.id || 'pdf-main',
                                      url: policy.pdfUrl,
                                      fileName: String(policy.pdfUrl).split('/').pop() || 'policy_document.pdf'
                                    }
                                  ]
                                }}
                              />
                            </Box>
                          </Grid>
                        )}
                      </Grid>
                    </CardContent>
                  </Card>

                  {/* Sections */}
                  <Stack spacing={2}>
                    <Typography variant='h6'>{dict.content}</Typography>
                    {sections.map((section, index) => (
                      <Card key={section.id || index} variant='outlined' sx={{ bgcolor: 'background.paper' }}>
                        <CardContent>
                          <Typography variant='subtitle1' color='primary' gutterBottom>
                            {section.sectionNumber || index + 1}.{' '}
                            {locale === 'ar' ? section.titleAr || section.title : section.title}
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 6 }}>
                              <Typography variant='caption' color='textSecondary'>
                                {dict.arabic}
                              </Typography>
                              <Typography style={{ whiteSpace: 'pre-line' }}>{section.contentAr || '-'}</Typography>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                              <Typography variant='caption' color='textSecondary'>
                                {dict.english}
                              </Typography>
                              <Typography style={{ whiteSpace: 'pre-line' }}>{section.content || '-'}</Typography>
                            </Grid>
                          </Grid>

                          {/* Attachments */}
                          {section.attachments && (
                            <>
                              <Divider sx={{ my: 2 }} />
                              <Typography variant='body2' gutterBottom sx={{ mb: 1.5 }}>
                                {dict.attachments}
                              </Typography>

                              <OpenDialogOnElementClick
                                element={Button}
                                elementProps={{
                                  variant: 'outlined',
                                  color: 'primary',
                                  size: 'small',
                                  fullWidth: false,
                                  sx: { minWidth: 150 },
                                  children: shared.ViewAttachment || 'عرض المرفقات',
                                  startIcon: <i className='ri-eye-line' />
                                }}
                                dialog={ShowAttachmentDialog}
                                dialogProps={{
                                  attachments: Array.isArray(section.attachments)
                                    ? section.attachments
                                    : [
                                        {
                                          id: section.id,
                                          url: section.attachments,
                                          fileName:
                                            String(section.attachments).split('/').pop() || shared.FieldAttachments
                                        }
                                      ]
                                }}
                              />
                            </>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>

                  {/* Approvals */}
                  <Card>
                    <CardContent>
                      <Typography variant='h6' gutterBottom>
                        {dict.approvals}
                      </Typography>
                      <Grid container spacing={2}>
                        {approvals.map((item, idx) => {
                          const signatureSrc =
                            item.biometricData && item.biometricData.startsWith('data:image')
                              ? item.biometricData
                              : item.biometricData
                                ? `data:image/png;base64,${item.biometricData}`
                                : item.signatureImageUrl

                          return (
                            <Grid size={{ xs: 12, md: 6 }} key={item.id || idx}>
                              <Card variant='outlined' sx={{ height: '100%', bgcolor: 'background.paper' }}>
                                <CardContent>
                                  <Typography variant='subtitle2' gutterBottom>
                                    {locale === 'ar' ? item.approverRoleAr || item.approverRole : item.approverRole}
                                  </Typography>
                                  <Typography variant='body2'>{item.approverName || '-'}</Typography>

                                  {signatureSrc && (
                                    <Box
                                      component='img'
                                      src={signatureSrc}
                                      alt='signature'
                                      sx={{
                                        height: 60,
                                        mt: 1,
                                        display: 'block',
                                        objectFit: 'contain',
                                        backgroundColor: 'transparent'
                                      }}
                                    />
                                  )}
                                  <Box mt={1}>
                                    <Chip
                                      label={item.isSigned || item.biometricData ? dict.signed : dict.notSigned}
                                      color={item.isSigned || item.biometricData ? 'success' : 'default'}
                                      size='small'
                                    />
                                  </Box>
                                </CardContent>
                              </Card>
                            </Grid>
                          )
                        })}
                      </Grid>
                    </CardContent>
                  </Card>

                  {/* Distribution */}
                  <Card>
                    <CardContent>
                      <Typography variant='h6' gutterBottom>
                        {dict.distribution}
                      </Typography>

                      <Stack spacing={3}>
                        <TableContainer component={Paper} variant='outlined' sx={{ bgcolor: 'background.paper' }}>
                          <Table size='small'>
                            <TableHead sx={{ backgroundColor: 'action.hover' }}>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  {dict.departmentsCount} ({distributedDepartments.length})
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  {dict.employeesCount} ({distributedEmployees.length})
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>
                                  {dict.externalEntities} ({distributedEntities.length})
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {Array.from({
                                length: Math.max(
                                  distributedDepartments.length,
                                  distributedEmployees.length,
                                  distributedEntities.length,
                                  1
                                )
                              }).map((_, index) => (
                                <TableRow key={index}>
                                  <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                                    {distributedDepartments[index] ? (
                                      <Typography variant='body2'>
                                        • {distributedDepartments[index].departmentName}
                                      </Typography>
                                    ) : index === 0 ? (
                                      <Typography variant='caption' color='textSecondary'>
                                        -
                                      </Typography>
                                    ) : null}
                                  </TableCell>

                                  <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                                    {distributedEmployees[index] ? (
                                      <Typography variant='body2'>
                                        • {distributedEmployees[index].employeeName}
                                      </Typography>
                                    ) : index === 0 ? (
                                      <Typography variant='caption' color='textSecondary'>
                                        -
                                      </Typography>
                                    ) : null}
                                  </TableCell>

                                  <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                                    {distributedEntities[index] ? (
                                      <Typography variant='body2'>
                                        • {distributedEntities[index].externalEntityName}
                                      </Typography>
                                    ) : index === 0 ? (
                                      <Typography variant='caption' color='textSecondary'>
                                        -
                                      </Typography>
                                    ) : null}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>

                        {distributions[0]?.notes && (
                          <Box sx={{ mt: 1, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                            <Typography variant='body2'>
                              <strong>{dict.notes}:</strong> {distributions[0].notes}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Stack>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {mounted &&
        createPortal(
          <ThemeProvider theme={lightPrintTheme}>{renderPrintableContent(true)}</ThemeProvider>,
          document.body
        )}
    </>
  )
}

export default SafetyPolicyViewPage
