'use client'
import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Link,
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

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { ShowAttachmentDialog } from '../ShowAttachmentsDialog'

export interface PolicySection {
  id: string
  sectionNumber: string
  title: string
  titleAr?: string
  content: string
  contentAr?: string
  attachments?: { id: string; fileName: string; url: string }[]
}

export interface PolicyApproval {
  id: string
  approverRole: string
  approverRoleAr?: string
  approverName: string
  signatureImageUrl?: string
  isSigned: boolean
}

export interface PolicyDistribution {
  departmentIds: string[]
  employeeIds: string[]
  externalEntityIds: string[]
  notes?: string
}

export interface SafetyPolicyExtended extends SafetyPolicy {
  sections?: PolicySection[]
  approvals?: PolicyApproval[]
  distribution?: PolicyDistribution
}

type SafetyPolicyViewDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  policyId: string
}

const SafetyPolicyViewDialog = ({ open, setOpen, policyId }: SafetyPolicyViewDialogProps) => {
  const {
    module_1: {
      safetyPolicy: { safetyPolicyView: dict }
    },
    shared
  } = useDictionary()

  const dictionary = useDictionary()
  const params = useParams()
  const { lang: locale } = params

  const handleClose = () => setOpen(false)

  const [loading, setLoading] = useState(false)
  const [policy, setPolicy] = useState<any>(null)
  const [sections, setSections] = useState<any[]>([])
  const [approvals, setApprovals] = useState<any[]>([])
  const [distributions, setDistributions] = useState<any[]>([])

  useEffect(() => {
    const fetchFullPolicyData = async (id: string) => {
      setLoading(true)

      try {
        const [policyRes, sectionsRes, approvalsRes, distributionsRes] = await Promise.all([
          safetyPolicyService.getPolicyById(id),
          safetyPolicyService.getPolicySections(id, { PageSize: 1000 }),
          safetyPolicyService.getPolicyApprovals(id, { PageSize: 1000 }),
          safetyPolicyService.getPolicyDistributions(id, { PageSize: 1000 })
        ])

        if (policyRes?.data) setPolicy(policyRes.data)
        setSections(sectionsRes?.data?.items || [])
        setApprovals(approvalsRes?.data?.items || [])
        setDistributions(distributionsRes?.data?.items || [])
      } catch (error) {
        console.error('Failed to fetch full policy data for view', error)
      } finally {
        setLoading(false)
      }
    }

    if (policyId && open) {
      fetchFullPolicyData(policyId)
    }
  }, [open, policyId])

  const handlePrint = () => {
    window.print()
  }

  const distributedDepartments = distributions.filter(d => d.departmentId && d.departmentName)
  const distributedEmployees = distributions.filter(d => d.employeeId && d.employeeName)
  const distributedEntities = distributions.filter(d => d.externalEntityId)

  if (loading) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
        <DialogContent sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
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
            <Typography variant='body2' color='text.secondary'>
              {dictionary['shared'].Loading}
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth scroll='body'>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
        <span>{dict.title}</span>
      </DialogTitle>

      <DialogContent dividers className='print-area'>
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

                              fileName: policy.pdfUrl.split('/').pop() || 'policy_document.pdf'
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
              <Card key={section.id || index} variant='outlined'>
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

                                  fileName: section.attachments.split('/').pop() || shared.FieldAttachments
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
                      <Card variant='outlined' sx={{ height: '100%' }}>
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
                <TableContainer component={Paper} variant='outlined'>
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
                        <TableRow key={index} hover>
                          <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                            {distributedDepartments[index] ? (
                              <Typography variant='body2'>• {distributedDepartments[index].departmentName}</Typography>
                            ) : index === 0 ? (
                              <Typography variant='caption' color='textSecondary'>
                                -
                              </Typography>
                            ) : null}
                          </TableCell>

                          {/* عمود الموظفين */}
                          <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                            {distributedEmployees[index] ? (
                              <Typography variant='body2'>• {distributedEmployees[index].employeeName}</Typography>
                            ) : index === 0 ? (
                              <Typography variant='caption' color='textSecondary'>
                                -
                              </Typography>
                            ) : null}
                          </TableCell>

                          <TableCell align='left' sx={{ verticalAlign: 'top' }}>
                            {distributedEntities[index] ? (
                              <Typography variant='body2'>• {distributedEntities[index].externalEntityName}</Typography>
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
      </DialogContent>

      <DialogActions sx={{ px: 3, mt: '16px' }}>
        {/* <Button
          onClick={handlePrint}
          variant='contained'
          color='secondary'
          startIcon={<i className='ri-printer-line' />}
        >
          طباعة السياسة
        </Button> */}

        <Button onClick={handleClose} variant='outlined'>
          {dict.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SafetyPolicyViewDialog
